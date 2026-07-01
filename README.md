# GG TECH CRM v2 — Firebase

Sistema pronto, sem build (HTML/CSS/JS puro). Só precisa configurar o Firebase.

Este pacote usa **só Authentication + Firestore**, no plano gratuito **Spark**
— não precisa cadastrar cartão de crédito e não tem custo algum. (O Firebase
Storage foi removido de propósito: desde out/2024 o Google passou a exigir o
plano pago Blaze pra ativar Storage em projetos novos, mesmo dentro da cota
gratuita — por isso os anexos de cliente viraram links, ex: Google Drive,
em vez de upload de arquivo.)

## 1. Criar o projeto Firebase
1. https://console.firebase.google.com → **Adicionar projeto**.
2. Em **Compilação → Authentication → Sign-in method**, ative **E-mail/senha**.
3. Em **Compilação → Firestore Database**, crie o banco (modo produção).
4. Em **Configurações do projeto → Seus apps → Web (`</>`)**, registre um app e copie as chaves.

## 2. Configurar o projeto
Abra `firebase-config.js` e cole suas chaves no lugar de `"COLE_AQUI"`.

## 3. Subir as regras de segurança
Firestore → Regras → cole o conteúdo de `firestore.rules` → Publicar.

## 4. Criar o primeiro administrador
Como o sistema não tem cadastro público (só admin cria usuário), o primeiro
admin precisa ser criado manualmente uma única vez:

1. Firebase Console → Authentication → **Add user** → informe seu e-mail e senha.
2. Copie o **UID** gerado.
3. Firestore Database → **Start collection** → nome `usuarios` → documento com
   **ID igual ao UID copiado** → adicione os campos:
   - `nome` (string): seu nome
   - `email` (string): o mesmo e-mail do passo 1
   - `role` (string): `admin`
   - `ativo` (boolean): `true`
4. Pronto — abra `index.html` e faça login com esse e-mail/senha.

A partir daí, todo novo usuário (admin ou "usuário comum") é criado direto
pela tela **Usuários** dentro do sistema.

## 5. Publicar/hospedar
Pode simplesmente abrir `index.html` localmente, ou subir os arquivos em
qualquer hospedagem estática (Firebase Hosting, GitHub Pages, Hostinger etc.)
— não tem servidor/backend próprio, só os arquivos estáticos + Firebase.

## Papéis de acesso
- **Administrador**: acesso total — Dashboard, Clientes, Contratos,
  Cobranças, Domínios & Hospedagem, Chamados e gestão de Usuários.
- **Usuário**: enxerga só a aba **Chamados**, pode abrir chamados e ver/editar
  apenas os que ele mesmo criou.

## O que foi implementado
- Login com Firebase Authentication + perfis com papel (admin/usuário) no Firestore.
- Dados em tempo real (Firestore `onSnapshot`) — qualquer alteração aparece
  na hora em todos os dispositivos logados.
- Gestão de usuários pelo admin: criar, alternar papel, ativar/desativar,
  excluir o perfil (revoga o acesso imediatamente).
- Anexos por cliente (contratos, propostas, comprovantes) como **links**
  (ex: Google Drive, Dropbox) salvos no Firestore — sem custo de Storage.
- Cobrança recorrente: ao marcar uma cobrança "recorrente" como **Paga**,
  a próxima mensalidade é criada automaticamente com vencimento +1 mês.
- Botão de WhatsApp com mensagem pronta para clientes com domínio/hospedagem
  vencendo (abre `wa.me` — envio ainda é manual, um clique).
- Sino de notificações com vencimentos próximos, cobranças atrasadas e
  chamados abertos.
- Gráfico de faturamento recebido dos últimos 6 meses no Dashboard.
- Filtros por status e ordenação por coluna (clique no cabeçalho da tabela)
  em Clientes, Contratos, Cobranças e Chamados.
- Menu lateral responsivo (hambúrguer) no celular.

## Limitações importantes (honestidade técnica)
- **Excluir usuário** remove o acesso ao sistema (perfil no Firestore), mas
  **não apaga a conta no Firebase Authentication** — isso só é possível com
  Admin SDK rodando em um backend/Cloud Function, que este pacote (100%
  estático, sem servidor) não inclui. Se quiser isso automatizado, dá pra
  adicionar uma Cloud Function depois.
- **Notificações automáticas por WhatsApp/e-mail** (envio sem clique humano)
  exigem um servidor/cron rodando 24h (ex: Cloud Functions agendada + API
  do WhatsApp Business ou um serviço tipo Twilio/SendGrid). Aqui o sistema
  avisa dentro do CRM (sino + dashboard) e deixa o link do WhatsApp pronto
  para envio manual em 1 clique — é o que dá para fazer sem custo de
  infraestrutura extra.
