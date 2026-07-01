/* =========================================================
   CONFIGURAÇÃO DO FIREBASE — GG TECH CRM
   =========================================================
   1. Crie um projeto em https://console.firebase.google.com
   2. Ative: Authentication (método Email/Senha), Firestore Database
      e Storage.
   3. Em "Configurações do projeto" > "Seus apps" > Web, copie as
      chaves e cole abaixo.
   4. Suba as regras de segurança (firestore.rules, incluído neste
      pacote) em Firestore > Regras.
   5. Veja o README.md para o passo a passo completo, incluindo
      como criar o primeiro usuário administrador.
   ========================================================= */

const firebaseConfig = {
  apiKey: "AIzaSyBn9k6pP5ZAdwVt4GT771h97vR-ZHaMkOM",
  authDomain: "crm-4716a.firebaseapp.com",
  projectId: "crm-4716a",
  storageBucket: "crm-4716a.firebasestorage.app",
  messagingSenderId: "232967412112",
  appId: "1:232967412112:web:2cfd5464be228822707b15"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
// OBS: Firebase Storage foi removido de propósito — desde out/2024 o Google
// exige o plano Blaze (com cartão cadastrado) pra ativar Storage em projetos
// novos, mesmo que o uso fique dentro do gratuito. Pra manter 100% sem custo
// e sem risco de cobrança, os "anexos" de cliente viraram links (Google
// Drive, etc.) salvos direto no Firestore — Firestore continua gratuito no
// plano Spark, sem cartão de crédito.

// segunda instância do app — usada só para o admin criar novos
// usuários sem perder a própria sessão logada (truque padrão do
// Firebase Auth client-side).
const secondaryApp = firebase.initializeApp(firebaseConfig, "Secondary");
const secondaryAuth = secondaryApp.auth();
