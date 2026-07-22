/* =========================================================
   GG TECH CRM — Robô de cobrança via WhatsApp (grátis, Baileys)
   =========================================================
   O que este arquivo faz:
   1. Conecta no WhatsApp usando o número que você escanear no QR Code
      (biblioteca Baileys — usa o WhatsApp Web "por baixo", de graça,
      sem precisar de conta comercial nem aprovação da Meta).
   2. Conecta no mesmo Firestore do seu CRM (usando a chave de serviço
      admin, que enxerga tudo, ignorando as regras do firestore.rules).
   3. De tempos em tempos (CRON_SCHEDULE), varre a coleção "cobrancas":
        - pega as que estão com status != "Pago" e vencimento no passado
          (ou já marcadas manualmente como "Atrasado")
        - busca o cliente dono da cobrança e pega o telefone dele
        - manda uma mensagem de WhatsApp lembrando do débito
        - grava no Firestore a data do último envio, pra não ficar
          mandando a mesma cobrança toda hora (só reenvia depois de
          NOTIFY_INTERVAL_DIAS dias)

   IMPORTANTE: este processo precisa ficar rodando o tempo todo (24h)
   em algum computador/servidor — ele NÃO roda dentro do GitHub Pages,
   porque GitHub Pages só serve arquivos estáticos e não executa
   Node.js. Veja o README.md desta pasta para as opções de onde rodar
   isso de graça.
   ========================================================= */

const path = require('path');
const fs = require('fs');
const cron = require('node-cron');
const admin = require('firebase-admin');
const P = require('pino');
const qrcode = require('qrcode-terminal');
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
} = require('@whiskeysockets/baileys');

// ---------------------------------------------------------
// CONFIGURAÇÕES — ajuste aqui se quiser
// ---------------------------------------------------------
const SERVICE_ACCOUNT_PATH = path.join(__dirname, 'serviceAccountKey.json');
const AUTH_FOLDER = path.join(__dirname, 'auth_info_baileys');

// Roda a checagem às 9h e às 15h todo dia. Formato cron: min hora dia mes diaSemana
const CRON_SCHEDULE = process.env.CRON_SCHEDULE || '0 9,15 * * *';

// Não reenviar a mesma cobrança em menos que esse intervalo (em dias)
const NOTIFY_INTERVAL_DIAS = parseInt(process.env.NOTIFY_INTERVAL_DIAS || '3', 10);

// Espera entre cada mensagem enviada (ms) — evita parecer "robô" enviando em massa
const DELAY_ENTRE_MENSAGENS_MS = 4000;

// Se true, roda uma checagem assim que o robô conectar (além do cron)
const RODAR_AO_CONECTAR = true;

// ---------------------------------------------------------
// Validações de arquivo de configuração
// ---------------------------------------------------------
if (!fs.existsSync(SERVICE_ACCOUNT_PATH)) {
  console.error('\n❌ Não encontrei o arquivo serviceAccountKey.json nesta pasta.');
  console.error('   Veja o README.md: Firebase Console > Configurações do projeto >');
  console.error('   Contas de serviço > Gerar nova chave privada, e salve o arquivo');
  console.error('   baixado como "serviceAccountKey.json" dentro de whatsapp-bot/.\n');
  process.exit(1);
}

// ---------------------------------------------------------
// Firebase Admin (Firestore)
// ---------------------------------------------------------
const serviceAccount = require(SERVICE_ACCOUNT_PATH);
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();

// ---------------------------------------------------------
// Utilitários
// ---------------------------------------------------------
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function hojeISO() {
  return new Date().toISOString().slice(0, 10);
}

function diasDeAtraso(vencimentoISO) {
  if (!vencimentoISO) return null;
  const hoje = new Date(hojeISO() + 'T00:00:00');
  const venc = new Date(vencimentoISO + 'T00:00:00');
  if (isNaN(venc.getTime())) return null;
  return Math.round((hoje - venc) / (1000 * 60 * 60 * 24));
}

function fmtMoney(v) {
  const n = parseFloat(v) || 0;
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function fmtDataBR(iso) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

// Transforma qualquer telefone digitado (com parênteses, traço, espaço,
// com ou sem +55, com ou sem 9º dígito) no JID que o Baileys precisa:
// "55DDDNUMERO@s.whatsapp.net"
function telefoneParaJid(telefoneBruto) {
  if (!telefoneBruto) return null;
  let digitos = String(telefoneBruto).replace(/\D/g, '');
  if (!digitos) return null;

  // remove zero de discagem local, se algum cliente cadastrou "0 (11)..."
  digitos = digitos.replace(/^0+/, '');

  // já vem com código do país?
  if (digitos.startsWith('55') && digitos.length >= 12) {
    // ok, mantém
  } else {
    // assume Brasil se não tiver DDI
    digitos = '55' + digitos;
  }

  // 55 + DDD(2) + numero(8 ou 9) => tamanho válido: 12 ou 13
  if (digitos.length < 12 || digitos.length > 13) {
    return null; // número mal formatado, não arrisca mandar errado
  }

  return `${digitos}@s.whatsapp.net`;
}

function montarMensagem(cliente, cobranca, atrasoDias) {
  const nome = cliente?.nome || 'Cliente';
  const descricao = cobranca?.descricao || 'sua parcela';
  const valor = fmtMoney(cobranca?.valor);
  const vencimento = fmtDataBR(cobranca?.vencimento);
  return (
    `Olá, ${nome}! 👋\n\n` +
    `Passando para lembrar que *${descricao}* no valor de *${valor}*, ` +
    `com vencimento em *${vencimento}*, ainda consta em aberto ` +
    `(${atrasoDias} dia${atrasoDias === 1 ? '' : 's'} de atraso).\n\n` +
    `Se o pagamento já foi feito, pode desconsiderar esta mensagem. ` +
    `Qualquer dúvida, estamos à disposição.\n\n` +
    `— GG Tech`
  );
}

// ---------------------------------------------------------
// Checagem de cobranças atrasadas + envio
// ---------------------------------------------------------
async function checarCobrancasAtrasadasEEnviar(sock) {
  console.log(`\n[${new Date().toLocaleString('pt-BR')}] Checando cobranças atrasadas...`);

  let cobrancasSnap;
  try {
    cobrancasSnap = await db.collection('cobrancas').get();
  } catch (err) {
    console.error('Erro ao ler "cobrancas" no Firestore:', err.message);
    return;
  }

  const clientesCache = new Map();
  async function getCliente(clienteId) {
    if (!clienteId) return null;
    if (clientesCache.has(clienteId)) return clientesCache.get(clienteId);
    const doc = await db.collection('clientes').doc(clienteId).get();
    const cliente = doc.exists ? { id: doc.id, ...doc.data() } : null;
    clientesCache.set(clienteId, cliente);
    return cliente;
  }

  let enviadas = 0;
  let checadas = 0;

  for (const doc of cobrancasSnap.docs) {
    const cobranca = { id: doc.id, ...doc.data() };
    if (cobranca.status === 'Pago') continue;

    const atrasoDias = diasDeAtraso(cobranca.vencimento);
    const estaAtrasada = cobranca.status === 'Atrasado' || (atrasoDias !== null && atrasoDias > 0);
    if (!estaAtrasada) continue;

    checadas++;

    // já notificamos recentemente? não manda de novo antes do intervalo configurado
    if (cobranca.whatsappNotificadoEm) {
      const diasDesdeUltimoAviso = diasDeAtraso(cobranca.whatsappNotificadoEm.slice(0, 10));
      if (diasDesdeUltimoAviso !== null && diasDesdeUltimoAviso < NOTIFY_INTERVAL_DIAS) {
        continue;
      }
    }

    const cliente = await getCliente(cobranca.clienteId);
    if (!cliente) {
      console.log(`  - Cobrança ${cobranca.id}: cliente não encontrado, pulando.`);
      continue;
    }

    const jid = telefoneParaJid(cliente.whatsapp || cliente.telefone);
    if (!jid) {
      console.log(`  - Cobrança ${cobranca.id}: telefone de "${cliente.nome}" inválido ou vazio, pulando.`);
      continue;
    }

    const mensagem = montarMensagem(cliente, cobranca, atrasoDias ?? 0);

    try {
      await sock.sendMessage(jid, { text: mensagem });
      console.log(`  ✔ Mensagem enviada para ${cliente.nome} (${jid.replace('@s.whatsapp.net', '')})`);
      enviadas++;

      await db.collection('cobrancas').doc(cobranca.id).update({
        whatsappNotificadoEm: new Date().toISOString(),
        whatsappNotificacoesEnviadas: admin.firestore.FieldValue.increment(1),
      });
    } catch (err) {
      console.error(`  ✘ Falha ao enviar para ${cliente.nome}:`, err.message);
    }

    // espera um pouco entre mensagens pra não parecer disparo em massa
    await sleep(DELAY_ENTRE_MENSAGENS_MS);
  }

  console.log(`Checagem concluída: ${checadas} cobrança(s) atrasada(s), ${enviadas} mensagem(ns) enviada(s).`);
}

// ---------------------------------------------------------
// Conexão com o WhatsApp (Baileys)
// ---------------------------------------------------------
async function iniciar() {
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_FOLDER);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    auth: state,
    logger: P({ level: 'silent' }),
    printQRInTerminal: false, // controlamos a exibição do QR manualmente abaixo
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      console.log('\n📱 Escaneie o QR Code abaixo no WhatsApp do número que vai enviar os avisos:');
      console.log('   (WhatsApp no celular > Configurações > Aparelhos conectados > Conectar aparelho)\n');
      qrcode.generate(qr, { small: true });
    }

    if (connection === 'close') {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const deveReconectar = statusCode !== DisconnectReason.loggedOut;
      console.log('Conexão encerrada.', statusCode, '— reconectando?', deveReconectar);
      if (deveReconectar) {
        iniciar();
      } else {
        console.log('Sessão desconectada (logout). Apague a pasta auth_info_baileys e rode de novo para gerar um novo QR Code.');
      }
    } else if (connection === 'open') {
      console.log('✅ Conectado ao WhatsApp com sucesso!');

      if (RODAR_AO_CONECTAR) {
        checarCobrancasAtrasadasEEnviar(sock).catch((e) => console.error(e));
      }

      console.log(`⏰ Agendado para checar cobranças automaticamente: "${CRON_SCHEDULE}" (cron)`);
      cron.schedule(CRON_SCHEDULE, () => {
        checarCobrancasAtrasadasEEnviar(sock).catch((e) => console.error(e));
      });
    }
  });
}

iniciar().catch((err) => {
  console.error('Erro fatal ao iniciar o robô:', err);
  process.exit(1);
});
