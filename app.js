/* =========================================================
   GG TECH CRM v2 — Firebase (Auth + Firestore)
   ========================================================= */

let CURRENT_USER = null;   // { uid, email }
let PROFILE = null;        // { nome, email, role: 'admin'|'usuario', ativo }
let CACHE = { clientes: [], contratos: [], cobrancas: [], chamados: [], usuarios: [] };
let UNSUBS = [];
let SORT_STATE = {};        // { viewKey: { field, dir } }
let FILTER_STATE = {};      // { viewKey: { status: '' } }

/* =========================================================
   ÍCONES (SVG inline, sem dependências externas)
   ========================================================= */
const ICO = {
  dashboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>`,
  clientes: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  contratos: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="16" y2="17"/><line x1="8" y1="9" x2="10" y2="9"/></svg>`,
  cobrancas: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><line x1="6" y1="12" x2="6.01" y2="12"/><line x1="18" y1="12" x2="18.01" y2="12"/></svg>`,
  infra: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"/></svg>`,
  chamados: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z"/><path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3Z"/></svg>`,
  usuarios: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5Z"/><path d="M9 12l2 2 4-4"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
  logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`,
  chevron: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.11 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z"/></svg>`,
  paperclip: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>`,
  swap: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
  power: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg>`,
};

function uid(){ return db.collection('_').doc().id; }

function toast(msg, type='success'){
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.textContent = msg;
  document.getElementById('toastStack').appendChild(el);
  setTimeout(()=> el.remove(), 3200);
}
function escapeHtml(s){
  if(s===undefined||s===null) return '';
  return String(s).replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}
function fmtDate(d){
  if(!d) return '—';
  const dt = new Date(d + 'T00:00:00');
  if(isNaN(dt)) return '—';
  return dt.toLocaleDateString('pt-BR');
}
function fmtMoney(v){ return (parseFloat(v)||0).toLocaleString('pt-BR', {style:'currency', currency:'BRL'}); }
function daysUntil(d){
  if(!d) return null;
  const today = new Date(); today.setHours(0,0,0,0);
  const target = new Date(d + 'T00:00:00');
  if(isNaN(target)) return null;
  return Math.round((target - today) / 86400000);
}
function clienteNome(id){ const c = CACHE.clientes.find(c=>c.id===id); return c ? c.nome : '—'; }
function initials(s){ return (s||'?').trim().charAt(0).toUpperCase(); }
function addMonths(dateStr, n){
  const d = dateStr ? new Date(dateStr+'T00:00:00') : new Date();
  d.setMonth(d.getMonth()+n);
  return d.toISOString().slice(0,10);
}
function onlyDigits(s){ return (s||'').replace(/\D/g,''); }

/* ---------------- MODAL ---------------- */
const overlay = document.getElementById('modalOverlay');
const modalEl = document.getElementById('modal');
function openModal(html){ modalEl.innerHTML = html; overlay.classList.add('open'); }
function closeModal(){ overlay.classList.remove('open'); modalEl.innerHTML = ''; }
overlay.addEventListener('click', (e)=>{ if(e.target === overlay) closeModal(); });
document.addEventListener('keydown', (e)=>{ if(e.key === 'Escape') closeModal(); });

/* =========================================================
   ELEMENTOS ESTÁTICOS (ícones injetados 1x)
   ========================================================= */
document.getElementById('btnHamburger').innerHTML = ICO.menu;
document.getElementById('btnNotif').innerHTML = ICO.bell + '<span class="notif-count hidden" id="notifCount">0</span>';
document.getElementById('btnLogout').innerHTML = ICO.logout + '<span>Sair</span>';
document.querySelector('.topbar-search').insertAdjacentHTML('afterbegin', ICO.search);

/* =========================================================
   AUTENTICAÇÃO
   ========================================================= */
document.getElementById('loginForm').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const senha = document.getElementById('loginPassword').value;
  const errEl = document.getElementById('loginError');
  errEl.textContent = '';
  try{
    await auth.signInWithEmailAndPassword(email, senha);
  }catch(err){
    errEl.textContent = traduzErroAuth(err.code);
  }
});

function traduzErroAuth(code){
  const map = {
    'auth/invalid-credential':'E-mail ou senha incorretos.',
    'auth/user-not-found':'Usuário não encontrado.',
    'auth/wrong-password':'Senha incorreta.',
    'auth/invalid-email':'E-mail inválido.',
    'auth/too-many-requests':'Muitas tentativas. Aguarde alguns minutos.'
  };
  return map[code] || 'Não foi possível entrar. Tente novamente.';
}

document.getElementById('btnLogout').addEventListener('click', ()=> auth.signOut());

auth.onAuthStateChanged(async (user)=>{
  UNSUBS.forEach(u=>u()); UNSUBS = [];
  if(!user){
    CURRENT_USER = null; PROFILE = null;
    document.getElementById('loginScreen').classList.remove('hidden');
    document.getElementById('appRoot').classList.add('hidden');
    return;
  }
  CURRENT_USER = { uid: user.uid, email: user.email };

  const profSnap = await db.collection('usuarios').doc(user.uid).get();
  if(!profSnap.exists || profSnap.data().ativo === false){
    document.getElementById('loginError').textContent = 'Sua conta ainda não tem acesso liberado. Fale com um administrador.';
    await auth.signOut();
    return;
  }
  PROFILE = { id: profSnap.id, ...profSnap.data() };

  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('appRoot').classList.remove('hidden');
  document.getElementById('userNome').textContent = PROFILE.nome || PROFILE.email;
  document.getElementById('userRole').textContent = PROFILE.role === 'admin' ? 'Administrador' : 'Usuário';
  document.getElementById('userAvatar').textContent = initials(PROFILE.nome||PROFILE.email);

  buildNav();
  attachListeners();
  const firstView = PROFILE.role === 'admin' ? 'dashboard' : 'chamados';
  switchView(firstView);
});

/* =========================================================
   NAVEGAÇÃO / PAPÉIS
   ========================================================= */
const ALL_VIEWS = [
  {key:'dashboard', label:'Dashboard', adminOnly:true},
  {key:'clientes', label:'Clientes', adminOnly:true},
  {key:'contratos', label:'Contratos', adminOnly:true},
  {key:'cobrancas', label:'Cobranças', adminOnly:true},
  {key:'infra', label:'Domínios & Hospedagem', adminOnly:true},
  {key:'chamados', label:'Chamados', adminOnly:false},
  {key:'usuarios', label:'Usuários', adminOnly:true},
];

function buildNav(){
  const isAdmin = PROFILE.role === 'admin';
  const nav = document.getElementById('navMenu');
  nav.innerHTML = ALL_VIEWS.filter(v=> isAdmin || !v.adminOnly).map(v=>
    `<button class="nav-item" data-view="${v.key}">${ICO[v.key]||''}<span>${v.label}</span></button>`
  ).join('');
  nav.querySelectorAll('.nav-item').forEach(btn=>{
    btn.addEventListener('click', ()=> switchView(btn.dataset.view));
  });
}

function switchView(view){
  document.querySelectorAll('.nav-item').forEach(b=> b.classList.toggle('active', b.dataset.view===view));
  ALL_VIEWS.forEach(v=> document.getElementById('view-'+v.key)?.classList.toggle('hidden', v.key!==view));
  const v = ALL_VIEWS.find(x=>x.key===view);
  document.getElementById('viewTitle').textContent = v ? v.label : '';
  closeSidebarMobile();
  render(view);
}

/* Hamburger / mobile sidebar */
document.getElementById('btnHamburger').addEventListener('click', ()=>{
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('sidebarOverlay').classList.add('open');
});
document.getElementById('sidebarOverlay').addEventListener('click', closeSidebarMobile);
function closeSidebarMobile(){
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').classList.remove('open');
}

/* ---------------- BUSCA GLOBAL ---------------- */
document.getElementById('globalSearch').addEventListener('input', (e)=>{
  const activeView = document.querySelector('.nav-item.active')?.dataset.view;
  if(activeView) render(activeView, e.target.value.trim().toLowerCase());
});

/* =========================================================
   FIRESTORE LISTENERS (tempo real)
   ========================================================= */
function attachListeners(){
  const isAdmin = PROFILE.role === 'admin';

  if(isAdmin){
    UNSUBS.push(db.collection('clientes').onSnapshot(snap=>{
      CACHE.clientes = snap.docs.map(d=>({id:d.id, ...d.data()}));
      rerenderIfActive(['dashboard','clientes','infra','contratos','cobrancas','chamados']);
    }, err=> toast('Erro ao carregar clientes: '+err.message,'error')));

    UNSUBS.push(db.collection('contratos').onSnapshot(snap=>{
      CACHE.contratos = snap.docs.map(d=>({id:d.id, ...d.data()}));
      rerenderIfActive(['dashboard','contratos']);
    }));

    UNSUBS.push(db.collection('cobrancas').onSnapshot(snap=>{
      CACHE.cobrancas = snap.docs.map(d=>({id:d.id, ...d.data()}));
      rerenderIfActive(['dashboard','cobrancas']);
    }));

    UNSUBS.push(db.collection('usuarios').onSnapshot(snap=>{
      CACHE.usuarios = snap.docs.map(d=>({id:d.id, ...d.data()}));
      rerenderIfActive(['usuarios']);
    }));

    UNSUBS.push(db.collection('chamados').onSnapshot(snap=>{
      CACHE.chamados = snap.docs.map(d=>({id:d.id, ...d.data()}));
      rerenderIfActive(['dashboard','chamados']);
    }));
  } else {
    // usuario comum: só enxerga os próprios chamados
    UNSUBS.push(db.collection('chamados').where('criadoPorUid','==', CURRENT_USER.uid).onSnapshot(snap=>{
      CACHE.chamados = snap.docs.map(d=>({id:d.id, ...d.data()}));
      rerenderIfActive(['chamados']);
    }));
  }
}

function rerenderIfActive(keys){
  const activeView = document.querySelector('.nav-item.active')?.dataset.view;
  if(activeView && keys.includes(activeView)) render(activeView, document.getElementById('globalSearch').value.trim().toLowerCase());
}

/* =========================================================
   RENDER ROUTER
   ========================================================= */
function render(view, q=''){
  if(view==='dashboard') renderDashboard();
  if(view==='clientes') renderClientes(q);
  if(view==='contratos') renderContratos(q);
  if(view==='cobrancas') renderCobrancas(q);
  if(view==='infra') renderInfra(q);
  if(view==='chamados') renderChamados(q);
  if(view==='usuarios') renderUsuarios(q);
  renderNotifications();
}

/* =========================================================
   SORT / FILTER HELPERS
   ========================================================= */
function applySort(list, viewKey, defaultField, defaultDir='asc'){
  const s = SORT_STATE[viewKey] || {field: defaultField, dir: defaultDir};
  return list.slice().sort((a,b)=>{
    let va = a[s.field] ?? ''; let vb = b[s.field] ?? '';
    if(s.field==='valor'){ va = parseFloat(va)||0; vb = parseFloat(vb)||0; }
    if(va < vb) return s.dir==='asc' ? -1 : 1;
    if(va > vb) return s.dir==='asc' ? 1 : -1;
    return 0;
  });
}
function sortArrow(viewKey, field){
  const s = SORT_STATE[viewKey];
  if(!s || s.field!==field) return '';
  return `<span class="arrow">${s.dir==='asc'?'▲':'▼'}</span>`;
}
function toggleSort(viewKey, field){
  const s = SORT_STATE[viewKey] || {field, dir:'asc'};
  if(s.field===field) s.dir = s.dir==='asc' ? 'desc' : 'asc';
  else { s.field = field; s.dir = 'asc'; }
  SORT_STATE[viewKey] = s;
  render(viewKey);
}

/* =========================================================
   DASHBOARD
   ========================================================= */
function renderDashboard(){
  const el = document.getElementById('view-dashboard');
  const totalClientes = CACHE.clientes.length;
  const clientesAtivos = CACHE.clientes.filter(c=>c.status==='Ativo').length;
  const pendentes = CACHE.cobrancas.filter(c=>c.status!=='Pago');
  const totalPendente = pendentes.reduce((s,c)=> s + (parseFloat(c.valor)||0), 0);
  const vencendo = CACHE.clientes.filter(c=>{ const d = daysUntil(c.vencimento); return d !== null && d <= 30; })
    .sort((a,b)=> daysUntil(a.vencimento) - daysUntil(b.vencimento));
  const chamadosAbertos = CACHE.chamados.filter(c=> c.status==='Aberto' || c.status==='Em andamento');

  el.innerHTML = `
    <div class="grid-cards">
      <div class="card"><div class="card-icon cyan">${ICO.clientes}</div><div class="card-label">Clientes ativos</div><div class="card-value cyan">${clientesAtivos}</div><div class="card-sub">${totalClientes} cadastrados no total</div></div>
      <div class="card"><div class="card-icon amber">${ICO.cobrancas}</div><div class="card-label">Cobranças pendentes</div><div class="card-value amber">${fmtMoney(totalPendente)}</div><div class="card-sub">${pendentes.length} cobrança(s) em aberto</div></div>
      <div class="card"><div class="card-icon ${vencendo.length? 'red':'green'}">${ICO.infra}</div><div class="card-label">Vencendo em 30 dias</div><div class="card-value ${vencendo.length? 'red':'green'}">${vencendo.length}</div><div class="card-sub">domínio / hospedagem</div></div>
      <div class="card"><div class="card-icon ${chamadosAbertos.length? 'amber':'green'}">${ICO.chamados}</div><div class="card-label">Chamados abertos</div><div class="card-value ${chamadosAbertos.length? 'amber':'green'}">${chamadosAbertos.length}</div><div class="card-sub">aguardando atendimento</div></div>
    </div>

    <div class="section-block">
      <div class="section-head"><h3>Faturamento recebido — últimos 6 meses</h3></div>
      ${renderRevenueChart()}
    </div>

    <div class="section-block">
      <div class="section-head"><h3>Domínios &amp; hospedagens próximos do vencimento</h3></div>
      <div class="table-wrap"><table>
        <thead><tr><th>Cliente</th><th>Domínio</th><th>Hospedagem</th><th>Vencimento</th><th>Status</th><th>WhatsApp</th></tr></thead>
        <tbody>
          ${vencendo.length ? vencendo.map(c=>{
            const d = daysUntil(c.vencimento);
            const badge = d < 0 ? `<span class="badge red">Vencido há ${Math.abs(d)}d</span>` : d <= 7 ? `<span class="badge red">${d}d restantes</span>` : `<span class="badge amber">${d}d restantes</span>`;
            return `<tr>
              <td onclick="openClienteDetail('${c.id}')">${escapeHtml(c.nome)}</td>
              <td onclick="openClienteDetail('${c.id}')">${escapeHtml(c.dominio||'—')}</td>
              <td onclick="openClienteDetail('${c.id}')">${escapeHtml(c.hospedagem||'—')}</td>
              <td onclick="openClienteDetail('${c.id}')">${fmtDate(c.vencimento)}</td>
              <td onclick="openClienteDetail('${c.id}')">${badge}</td>
              <td>${waButton(c)}</td>
            </tr>`;
          }).join('') : `<tr class="empty-row"><td colspan="6">Nenhum vencimento próximo. Tudo em dia ✓</td></tr>`}
        </tbody>
      </table></div>
    </div>

    <div class="section-block">
      <div class="section-head"><h3>Chamados em aberto</h3></div>
      <div class="table-wrap"><table>
        <thead><tr><th>Cliente/Solicitante</th><th>Título</th><th>Prioridade</th><th>Status</th><th>Abertura</th></tr></thead>
        <tbody>
          ${chamadosAbertos.length ? chamadosAbertos.slice(0,8).map(t=> `
            <tr onclick="openChamadoForm('${t.id}')">
              <td>${escapeHtml(t.solicitanteNome || clienteNome(t.clienteId))}</td><td>${escapeHtml(t.titulo)}</td>
              <td>${prioridadeBadge(t.prioridade)}</td><td>${statusBadgeGeneric(t.status)}</td><td>${fmtDate(t.dataAbertura)}</td>
            </tr>`).join('') : `<tr class="empty-row"><td colspan="5">Nenhum chamado em aberto ✓</td></tr>`}
        </tbody>
      </table></div>
    </div>
  `;
}

function waButton(c){
  const numero = onlyDigits(c.whatsapp || c.telefone);
  if(!numero) return '—';
  const msg = encodeURIComponent(`Olá ${c.nome}! Passando para lembrar que o vencimento do seu domínio/hospedagem (${c.dominio||c.hospedagem||''}) está próximo (${fmtDate(c.vencimento)}). Podemos providenciar a renovação?`);
  return `<a class="icon-btn wa-btn" title="Enviar WhatsApp" target="_blank" href="https://wa.me/55${numero}?text=${msg}">${ICO.phone}</a>`;
}

function renderRevenueChart(){
  const months = [];
  for(let i=5;i>=0;i--){
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth()-i);
    months.push({ key: d.toISOString().slice(0,7), label: d.toLocaleDateString('pt-BR',{month:'short'}).replace('.','') });
  }
  const totals = months.map(m=>{
    return CACHE.cobrancas.filter(c=> c.status==='Pago' && (c.dataPagamento||'').startsWith(m.key))
      .reduce((s,c)=> s + (parseFloat(c.valor)||0), 0);
  });
  const max = Math.max(...totals, 1);
  return `<div class="chart-wrap">
    ${months.map((m,i)=>`
      <div class="chart-bar-col">
        <div class="chart-value">${totals[i] ? fmtMoney(totals[i]).replace('R$','') : ''}</div>
        <div class="chart-bar" style="height:${Math.max(4, (totals[i]/max)*140)}px"></div>
        <div class="chart-label">${m.label}</div>
      </div>`).join('')}
  </div>`;
}

/* ---------------- NOTIFICAÇÕES (sino) ---------------- */
function buildNotifications(){
  if(PROFILE.role !== 'admin') return [];
  const notifs = [];
  CACHE.clientes.forEach(c=>{
    const d = daysUntil(c.vencimento);
    if(d !== null && d <= 30) notifs.push({ tipo: d<0?'Vencido':'Vencendo', texto: `${c.nome} — domínio/hospedagem ${d<0? 'venceu há '+Math.abs(d)+'d' : 'vence em '+d+'d'}` });
  });
  CACHE.cobrancas.filter(c=>c.status==='Atrasado').forEach(c=>{
    notifs.push({ tipo:'Cobrança atrasada', texto: `${clienteNome(c.clienteId)} — ${c.descricao} (${fmtMoney(c.valor)})` });
  });
  CACHE.chamados.filter(c=>c.status==='Aberto').forEach(c=>{
    notifs.push({ tipo:'Chamado aberto', texto: `${c.titulo} — ${escapeHtml(c.solicitanteNome||clienteNome(c.clienteId))}` });
  });
  return notifs;
}
function renderNotifications(){
  if(!PROFILE) return;
  const notifs = buildNotifications();
  const countEl = document.getElementById('notifCount');
  countEl.textContent = notifs.length;
  countEl.classList.toggle('hidden', notifs.length===0);
  document.getElementById('notifPanel').innerHTML = notifs.length ? notifs.map(n=>`
    <div class="notif-item"><span class="nt">${n.tipo}</span>${escapeHtml(n.texto)}</div>
  `).join('') : `<div class="notif-empty">Nenhuma pendência no momento ✓</div>`;
}
document.getElementById('btnNotif').addEventListener('click', (e)=>{
  e.stopPropagation();
  document.getElementById('notifPanel').classList.toggle('hidden');
});
document.addEventListener('click', ()=> document.getElementById('notifPanel').classList.add('hidden'));

/* =========================================================
   BADGES
   ========================================================= */
function statusClienteBadge(s){ const map={'Ativo':'green','Lead':'cyan','Em negociação':'amber','Inativo':'gray','Cancelado':'red'}; return `<span class="badge ${map[s]||'gray'}">${escapeHtml(s||'—')}</span>`; }
function pagamentoBadge(s){ const map={'Em dia':'green','Pendente':'amber','Atrasado':'red'}; return `<span class="badge ${map[s]||'gray'}">${escapeHtml(s||'—')}</span>`; }
function contratoBadge(s){ const map={'Assinado':'green','Não assinado':'gray','Renovação pendente':'amber','Encerrado':'red'}; return `<span class="badge ${map[s]||'gray'}">${escapeHtml(s||'—')}</span>`; }
function propostaBadge(s){ const map={'Aceita':'green','Enviada':'cyan','Não enviada':'gray','Recusada':'red'}; return `<span class="badge ${map[s]||'gray'}">${escapeHtml(s||'—')}</span>`; }
function cobrancaBadge(s){ const map={'Pago':'green','Pendente':'amber','Atrasado':'red'}; return `<span class="badge ${map[s]||'gray'}">${escapeHtml(s||'—')}</span>`; }
function prioridadeBadge(s){ const map={'Baixa':'gray','Média':'cyan','Alta':'amber','Urgente':'red'}; return `<span class="badge ${map[s]||'gray'}">${escapeHtml(s||'—')}</span>`; }
function statusBadgeGeneric(s){ const map={'Aberto':'red','Em andamento':'amber','Resolvido':'green','Fechado':'gray','Ativo':'green','Encerrado':'gray'}; return `<span class="badge ${map[s]||'gray'}">${escapeHtml(s||'—')}</span>`; }

/* =========================================================
   CLIENTES
   ========================================================= */
const STATUS_CLIENTE = ['Lead','Em negociação','Ativo','Inativo','Cancelado'];
const STATUS_PROPOSTA = ['Não enviada','Enviada','Aceita','Recusada'];
const STATUS_CONTRATO = ['Não assinado','Assinado','Renovação pendente','Encerrado'];
const STATUS_PAGAMENTO = ['Em dia','Pendente','Atrasado'];
const RENOVACAO_OPTS = ['Automática','Manual'];

function renderClientes(q=''){
  const el = document.getElementById('view-clientes');
  const filt = FILTER_STATE.clientes || {};
  let list = CACHE.clientes.slice();
  if(q) list = list.filter(c => Object.values(c).join(' ').toLowerCase().includes(q));
  if(filt.status) list = list.filter(c=>c.status===filt.status);
  list = applySort(list, 'clientes', 'nome');

  el.innerHTML = `
    <div class="section-block">
      <div class="section-head">
        <h3>Clientes <span class="count">${list.length} registro(s)</span></h3>
        <div class="section-head-actions">
          <div class="filter-bar">
            <select onchange="setFilter('clientes','status',this.value)">
              <option value="">Todos os status</option>
              ${STATUS_CLIENTE.map(s=>`<option value="${s}" ${filt.status===s?'selected':''}>${s}</option>`).join('')}
            </select>
          </div>
          <button class="btn" onclick="openClienteForm()">${ICO.plus} Novo cliente</button>
        </div>
      </div>
      <div class="table-wrap"><table>
        <thead><tr>
          <th onclick="toggleSort('clientes','nome')">Nome ${sortArrow('clientes','nome')}</th>
          <th onclick="toggleSort('clientes','empresa')">Empresa ${sortArrow('clientes','empresa')}</th>
          <th>Contato</th>
          <th onclick="toggleSort('clientes','status')">Status ${sortArrow('clientes','status')}</th>
          <th>Proposta</th><th>Contrato</th><th>Pagamento</th>
          <th onclick="toggleSort('clientes','vencimento')">Vencimento ${sortArrow('clientes','vencimento')}</th><th></th>
        </tr></thead>
        <tbody>
          ${list.length ? list.map(c=>`
            <tr onclick="openClienteDetail('${c.id}')">
              <td><strong>${escapeHtml(c.nome)}</strong></td>
              <td>${escapeHtml(c.empresa||'—')}</td>
              <td>${escapeHtml(c.whatsapp||c.telefone||'—')}</td>
              <td>${statusClienteBadge(c.status)}</td>
              <td>${propostaBadge(c.proposta)}</td>
              <td>${contratoBadge(c.contrato)}</td>
              <td>${pagamentoBadge(c.pagamento)}</td>
              <td>${fmtDate(c.vencimento)}</td>
              <td onclick="event.stopPropagation()">
                <div class="row-actions">
                  <button class="icon-btn" title="Editar" onclick="openClienteForm('${c.id}')">${ICO.edit}</button>
                  <button class="icon-btn del" title="Excluir" onclick="deleteCliente('${c.id}')">${ICO.trash}</button>
                </div>
              </td>
            </tr>`).join('') : `<tr class="empty-row"><td colspan="9">Nenhum cliente encontrado.<br><button class="btn small empty-cta" onclick="openClienteForm()">${ICO.plus} Cadastrar o primeiro cliente</button></td></tr>`}
        </tbody>
      </table></div>
    </div>
  `;
}
function setFilter(viewKey, field, value){
  FILTER_STATE[viewKey] = FILTER_STATE[viewKey] || {};
  FILTER_STATE[viewKey][field] = value;
  render(viewKey);
}

function openClienteForm(id){
  const c = id ? CACHE.clientes.find(x=>x.id===id) : {};
  const isEdit = !!id;
  openModal(`
    <h3>${isEdit?'Editar cliente':'Novo cliente'} <span class="close" onclick="closeModal()">${ICO.close}</span></h3>
    <form id="clienteForm">
      <div class="form-grid">
        <div class="field full"><label>Nome *</label><input required name="nome" value="${escapeHtml(c.nome)}" placeholder="Nome do cliente" autofocus></div>
        <div class="field"><label>Empresa</label><input name="empresa" value="${escapeHtml(c.empresa)}"></div>
        <div class="field"><label>WhatsApp</label><input name="whatsapp" value="${escapeHtml(c.whatsapp)}" placeholder="11900000000"></div>
        <div class="field"><label>Status</label><select name="status">${STATUS_CLIENTE.map(s=>`<option ${c.status===s?'selected':''}>${s}</option>`).join('')}</select></div>
      </div>

      <details class="more-details" ${isEdit?'open':''}>
        <summary>${ICO.chevron} Mais detalhes (opcional)</summary>
        <div class="form-grid">
          <div class="field"><label>Telefone</label><input name="telefone" value="${escapeHtml(c.telefone)}" placeholder="(11) 90000-0000"></div>
          <div class="field"><label>Instagram</label><input name="instagram" value="${escapeHtml(c.instagram)}" placeholder="@usuario"></div>
          <div class="field"><label>Site</label><input name="site" value="${escapeHtml(c.site)}" placeholder="https://"></div>
          <div class="field"><label>Proposta</label><select name="proposta">${STATUS_PROPOSTA.map(s=>`<option ${c.proposta===s?'selected':''}>${s}</option>`).join('')}</select></div>
          <div class="field"><label>Contrato</label><select name="contrato">${STATUS_CONTRATO.map(s=>`<option ${c.contrato===s?'selected':''}>${s}</option>`).join('')}</select></div>
          <div class="field"><label>Pagamento</label><select name="pagamento">${STATUS_PAGAMENTO.map(s=>`<option ${c.pagamento===s?'selected':''}>${s}</option>`).join('')}</select></div>
          <div class="field"><label>Domínio</label><input name="dominio" value="${escapeHtml(c.dominio)}" placeholder="exemplo.com.br"></div>
          <div class="field"><label>Hospedagem</label><input name="hospedagem" value="${escapeHtml(c.hospedagem)}"></div>
          <div class="field"><label>Vencimento</label><input type="date" name="vencimento" value="${c.vencimento||''}"></div>
          <div class="field"><label>Renovação</label><select name="renovacao">${RENOVACAO_OPTS.map(s=>`<option ${c.renovacao===s?'selected':''}>${s}</option>`).join('')}</select></div>
          <div class="field"><label>Último contato</label><input type="date" name="ultimoContato" value="${c.ultimoContato||''}"></div>
          <div class="field full"><label>Observações</label><textarea name="observacoes">${escapeHtml(c.observacoes)}</textarea></div>
        </div>

        ${isEdit ? `
        <div class="field full" style="margin-top:14px;">
          <label>Anexos (link do Google Drive, contrato, proposta, comprovante...)</label>
          <div class="attach-list" id="attachList">${renderAttachList(c)}</div>
          <div class="attach-add-row">
            <input type="text" id="attachNome" placeholder="Nome do anexo">
            <input type="url" id="attachUrl" placeholder="https://drive.google.com/...">
          </div>
          <button type="button" class="btn small ghost" style="margin-top:8px;" onclick="addAnexoLink('${c.id}')">${ICO.plus} Adicionar link</button>
        </div>` : ''}
      </details>

      <div class="modal-actions">
        <button type="button" class="btn ghost" onclick="closeModal()">Cancelar</button>
        <button type="submit" class="btn">${isEdit?'Salvar alterações':'Cadastrar cliente'}</button>
      </div>
    </form>
  `);

  document.getElementById('clienteForm').addEventListener('submit', async (e)=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    try{
      if(isEdit){
        await db.collection('clientes').doc(id).update(data);
        toast('Cliente atualizado.');
      } else {
        await db.collection('clientes').add({...data, anexos:[], criadoEm: new Date().toISOString()});
        toast('Cliente cadastrado.');
      }
      closeModal();
    }catch(err){ toast('Erro: '+err.message, 'error'); }
  });
}

function renderAttachList(c){
  const anexos = c.anexos || [];
  if(!anexos.length) return `<div style="color:var(--text-tertiary);font-size:12px;">Nenhum anexo.</div>`;
  return anexos.map((a,i)=>`
    <div class="attach-item">
      <a class="link-tag attach-name" href="${a.url}" target="_blank">${ICO.paperclip}<span>${escapeHtml(a.nome)}</span></a>
      <button type="button" class="icon-btn del" onclick="removeAnexo('${c.id}', ${i})">${ICO.close}</button>
    </div>`).join('');
}

async function addAnexoLink(clienteId){
  const nome = document.getElementById('attachNome').value.trim();
  const url = document.getElementById('attachUrl').value.trim();
  if(!nome || !url){ toast('Preencha nome e link do anexo.', 'error'); return; }
  if(!/^https?:\/\//i.test(url)){ toast('O link precisa começar com http:// ou https://', 'error'); return; }
  try{
    const c = CACHE.clientes.find(x=>x.id===clienteId);
    const anexos = [...(c.anexos||[]), { nome, url }];
    await db.collection('clientes').doc(clienteId).update({ anexos });
    toast('Anexo adicionado.');
    document.getElementById('attachList').innerHTML = renderAttachList({anexos});
    document.getElementById('attachNome').value = '';
    document.getElementById('attachUrl').value = '';
  }catch(err){ toast('Erro: '+err.message, 'error'); }
}
async function removeAnexo(clienteId, index){
  const c = CACHE.clientes.find(x=>x.id===clienteId);
  const anexos = [...(c.anexos||[])];
  anexos.splice(index,1);
  try{
    await db.collection('clientes').doc(clienteId).update({ anexos });
    toast('Anexo removido.');
    document.getElementById('attachList').innerHTML = renderAttachList({anexos});
  }catch(err){ toast('Erro: '+err.message, 'error'); }
}

async function deleteCliente(id){
  if(!confirm('Excluir este cliente? Contratos, cobranças e chamados vinculados vão continuar existindo, mas órfãos.')) return;
  try{ await db.collection('clientes').doc(id).delete(); toast('Cliente removido.', 'error'); }
  catch(err){ toast('Erro: '+err.message, 'error'); }
}

function openClienteDetail(id){
  const c = CACHE.clientes.find(x=>x.id===id);
  if(!c) return;
  const contratosCli = CACHE.contratos.filter(x=>x.clienteId===id);
  const cobrancasCli = CACHE.cobrancas.filter(x=>x.clienteId===id);
  const chamadosCli = CACHE.chamados.filter(x=>x.clienteId===id);

  openModal(`
    <h3><span></span><span class="close" onclick="closeModal()">${ICO.close}</span></h3>
    <div class="detail-panel">
      <div class="detail-head">
        <div class="detail-avatar">${initials(c.nome)}</div>
        <div class="detail-head-meta">
          <strong>${escapeHtml(c.nome)}</strong>
          <span>${escapeHtml(c.empresa||'Sem empresa vinculada')}</span>
        </div>
        <div style="margin-left:auto;">${statusClienteBadge(c.status)}</div>
      </div>

      <div class="detail-grid">
        <div><div class="dt">Telefone</div><div class="dd">${escapeHtml(c.telefone||'—')}</div></div>
        <div><div class="dt">WhatsApp</div><div class="dd">${escapeHtml(c.whatsapp||'—')} ${waButton(c)}</div></div>
        <div><div class="dt">Instagram</div><div class="dd">${escapeHtml(c.instagram||'—')}</div></div>
        <div><div class="dt">Site</div><div class="dd">${c.site? `<a class="link-tag" href="${escapeHtml(c.site)}" target="_blank">${escapeHtml(c.site)}</a>`:'—'}</div></div>
        <div><div class="dt">Proposta</div><div class="dd">${propostaBadge(c.proposta)}</div></div>
        <div><div class="dt">Contrato</div><div class="dd">${contratoBadge(c.contrato)}</div></div>
        <div><div class="dt">Pagamento</div><div class="dd">${pagamentoBadge(c.pagamento)}</div></div>
        <div><div class="dt">Domínio</div><div class="dd">${escapeHtml(c.dominio||'—')}</div></div>
        <div><div class="dt">Hospedagem</div><div class="dd">${escapeHtml(c.hospedagem||'—')}</div></div>
        <div><div class="dt">Vencimento</div><div class="dd">${fmtDate(c.vencimento)}</div></div>
        <div><div class="dt">Renovação</div><div class="dd">${escapeHtml(c.renovacao||'—')}</div></div>
        <div><div class="dt">Último contato</div><div class="dd">${fmtDate(c.ultimoContato)}</div></div>
      </div>
      ${c.observacoes ? `<div><div class="dt">Observações</div><div class="dd">${escapeHtml(c.observacoes)}</div></div>` : ''}

      <div class="rel-section">
        <div class="rel-head"><h4>Anexos</h4></div>
        <div class="attach-list">${renderAttachList(c)}</div>
      </div>

      <div class="rel-section">
        <div class="rel-head"><h4>Contratos (${contratosCli.length})</h4><button type="button" class="btn small ghost" onclick="closeModal(); openContratoForm(null, '${c.id}')">${ICO.plus} Novo</button></div>
        <div class="rel-list">${contratosCli.length ? contratosCli.map(x=>`
          <div class="rel-item" onclick="closeModal(); openContratoForm('${x.id}')">
            <div class="ri-main"><strong>${escapeHtml(x.servico)}</strong><span>${fmtMoney(x.valor)}</span></div>
            ${statusBadgeGeneric(x.status)}
          </div>`).join('') : `<div class="rel-empty">Nenhum contrato vinculado.</div>`}</div>
      </div>

      <div class="rel-section">
        <div class="rel-head"><h4>Cobranças (${cobrancasCli.length})</h4><button type="button" class="btn small ghost" onclick="closeModal(); openCobrancaForm(null, '${c.id}')">${ICO.plus} Nova</button></div>
        <div class="rel-list">${cobrancasCli.length ? cobrancasCli.map(x=>`
          <div class="rel-item" onclick="closeModal(); openCobrancaForm('${x.id}')">
            <div class="ri-main"><strong>${escapeHtml(x.descricao)}</strong><span>${fmtMoney(x.valor)} · vence ${fmtDate(x.vencimento)}</span></div>
            ${cobrancaBadge(x.status)}
          </div>`).join('') : `<div class="rel-empty">Nenhuma cobrança vinculada.</div>`}</div>
      </div>

      <div class="rel-section">
        <div class="rel-head"><h4>Chamados (${chamadosCli.length})</h4><button type="button" class="btn small ghost" onclick="closeModal(); openChamadoForm(null, '${c.id}')">${ICO.plus} Novo</button></div>
        <div class="rel-list">${chamadosCli.length ? chamadosCli.map(x=>`
          <div class="rel-item" onclick="closeModal(); openChamadoForm('${x.id}')">
            <div class="ri-main"><strong>${escapeHtml(x.titulo)}</strong><span>${prioridadeBadge(x.prioridade)}</span></div>
            ${statusBadgeGeneric(x.status)}
          </div>`).join('') : `<div class="rel-empty">Nenhum chamado vinculado.</div>`}</div>
      </div>

      <div class="modal-actions">
        <button class="btn ghost" onclick="closeModal()">Fechar</button>
        <button class="btn" onclick="closeModal(); openClienteForm('${c.id}')">${ICO.edit} Editar cliente</button>
      </div>
    </div>
  `);
}

/* =========================================================
   CONTRATOS
   ========================================================= */
const STATUS_CONTRATO_MOD = ['Ativo','Renovação pendente','Encerrado'];

function renderContratos(q=''){
  const el = document.getElementById('view-contratos');
  const filt = FILTER_STATE.contratos || {};
  let list = CACHE.contratos.slice();
  if(q) list = list.filter(c => (clienteNome(c.clienteId)+' '+Object.values(c).join(' ')).toLowerCase().includes(q));
  if(filt.status) list = list.filter(c=>c.status===filt.status);
  list = applySort(list, 'contratos', 'dataInicio', 'desc');

  el.innerHTML = `
    <div class="section-block">
      <div class="section-head">
        <h3>Contratos <span class="count">${list.length} registro(s)</span></h3>
        <div class="section-head-actions">
          <div class="filter-bar">
            <select onchange="setFilter('contratos','status',this.value)">
              <option value="">Todos os status</option>
              ${STATUS_CONTRATO_MOD.map(s=>`<option value="${s}" ${filt.status===s?'selected':''}>${s}</option>`).join('')}
            </select>
          </div>
          <button class="btn" onclick="openContratoForm()">${ICO.plus} Novo contrato</button>
        </div>
      </div>
      <div class="table-wrap"><table>
        <thead><tr>
          <th>Cliente</th><th>Serviço</th>
          <th onclick="toggleSort('contratos','valor')">Valor ${sortArrow('contratos','valor')}</th>
          <th onclick="toggleSort('contratos','dataInicio')">Início ${sortArrow('contratos','dataInicio')}</th>
          <th onclick="toggleSort('contratos','dataFim')">Fim ${sortArrow('contratos','dataFim')}</th>
          <th>Status</th><th></th>
        </tr></thead>
        <tbody>
          ${list.length ? list.map(x=>`
            <tr onclick="openContratoForm('${x.id}')">
              <td><strong>${escapeHtml(clienteNome(x.clienteId))}</strong></td>
              <td>${escapeHtml(x.servico)}</td>
              <td>${fmtMoney(x.valor)}</td>
              <td>${fmtDate(x.dataInicio)}</td>
              <td>${fmtDate(x.dataFim)}</td>
              <td>${statusBadgeGeneric(x.status)}</td>
              <td onclick="event.stopPropagation()"><div class="row-actions"><button class="icon-btn del" onclick="deleteRecord('contratos','${x.id}')">${ICO.trash}</button></div></td>
            </tr>`).join('') : `<tr class="empty-row"><td colspan="7">Nenhum contrato cadastrado.<br><button class="btn small empty-cta" onclick="openContratoForm()">${ICO.plus} Novo contrato</button></td></tr>`}
        </tbody>
      </table></div>
    </div>
  `;
}

function openContratoForm(id, presetClienteId){
  const c = id ? CACHE.contratos.find(x=>x.id===id) : { clienteId: presetClienteId || '' };
  const isEdit = !!id;
  if(!CACHE.clientes.length){ toast('Cadastre um cliente antes de criar um contrato.', 'error'); return; }
  openModal(`
    <h3>${isEdit?'Editar contrato':'Novo contrato'} <span class="close" onclick="closeModal()">${ICO.close}</span></h3>
    <form id="contratoForm">
      <div class="form-grid">
        <div class="field full"><label>Cliente *</label>
          <select required name="clienteId">${CACHE.clientes.map(cl=>`<option value="${cl.id}" ${c.clienteId===cl.id?'selected':''}>${escapeHtml(cl.nome)}</option>`).join('')}</select>
        </div>
        <div class="field full"><label>Serviço *</label><input required name="servico" value="${escapeHtml(c.servico)}" autofocus></div>
        <div class="field"><label>Valor (R$)</label><input type="number" step="0.01" name="valor" value="${c.valor||''}"></div>
        <div class="field"><label>Status</label><select name="status">${STATUS_CONTRATO_MOD.map(s=>`<option ${c.status===s?'selected':''}>${s}</option>`).join('')}</select></div>
        <div class="field"><label>Início</label><input type="date" name="dataInicio" value="${c.dataInicio||''}"></div>
        <div class="field"><label>Fim</label><input type="date" name="dataFim" value="${c.dataFim||''}"></div>
        <div class="field full"><label>Observações</label><textarea name="observacoes">${escapeHtml(c.observacoes)}</textarea></div>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn ghost" onclick="closeModal()">Cancelar</button>
        ${isEdit? `<button type="button" class="btn danger" onclick="deleteRecord('contratos','${id}'); closeModal();">Excluir</button>`:''}
        <button type="submit" class="btn">${isEdit?'Salvar':'Cadastrar'}</button>
      </div>
    </form>
  `);
  document.getElementById('contratoForm').addEventListener('submit', async (e)=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    try{
      if(isEdit) await db.collection('contratos').doc(id).update(data);
      else await db.collection('contratos').add(data);
      closeModal(); toast(isEdit?'Contrato atualizado.':'Contrato cadastrado.');
    }catch(err){ toast('Erro: '+err.message,'error'); }
  });
}

/* =========================================================
   COBRANÇAS (com recorrência)
   ========================================================= */
const STATUS_COBRANCA = ['Pendente','Pago','Atrasado'];

function renderCobrancas(q=''){
  const el = document.getElementById('view-cobrancas');
  const filt = FILTER_STATE.cobrancas || {};
  let list = CACHE.cobrancas.slice();
  if(q) list = list.filter(c => (clienteNome(c.clienteId)+' '+Object.values(c).join(' ')).toLowerCase().includes(q));
  if(filt.status) list = list.filter(c=>c.status===filt.status);
  list = applySort(list, 'cobrancas', 'vencimento');
  const totalPendente = CACHE.cobrancas.filter(c=>c.status!=='Pago').reduce((s,c)=>s+(parseFloat(c.valor)||0),0);

  el.innerHTML = `
    <div class="grid-cards">
      <div class="card"><div class="card-icon amber">${ICO.cobrancas}</div><div class="card-label">Total pendente</div><div class="card-value amber">${fmtMoney(totalPendente)}</div></div>
    </div>
    <div class="section-block">
      <div class="section-head">
        <h3>Cobranças <span class="count">${list.length} registro(s)</span></h3>
        <div class="section-head-actions">
          <div class="filter-bar">
            <select onchange="setFilter('cobrancas','status',this.value)">
              <option value="">Todos os status</option>
              ${STATUS_COBRANCA.map(s=>`<option value="${s}" ${filt.status===s?'selected':''}>${s}</option>`).join('')}
            </select>
          </div>
          <button class="btn" onclick="openCobrancaForm()">${ICO.plus} Nova cobrança</button>
        </div>
      </div>
      <div class="table-wrap"><table>
        <thead><tr>
          <th>Cliente</th><th>Descrição</th>
          <th onclick="toggleSort('cobrancas','valor')">Valor ${sortArrow('cobrancas','valor')}</th>
          <th onclick="toggleSort('cobrancas','vencimento')">Vencimento ${sortArrow('cobrancas','vencimento')}</th>
          <th>Status</th><th>Recorrente</th><th></th>
        </tr></thead>
        <tbody>
          ${list.length ? list.map(x=>{
            const d = daysUntil(x.vencimento);
            const overdue = x.status!=='Pago' && d!==null && d<0;
            const whatsAvisado = x.whatsappNotificadoEm ? `<span class="badge purple" title="Aviso automático via WhatsApp enviado em ${fmtDate(x.whatsappNotificadoEm.slice(0,10))}">WhatsApp ✓</span>` : '';
            return `<tr onclick="openCobrancaForm('${x.id}')">
              <td><strong>${escapeHtml(clienteNome(x.clienteId))}</strong></td>
              <td>${escapeHtml(x.descricao)}</td>
              <td>${fmtMoney(x.valor)}</td>
              <td>${fmtDate(x.vencimento)} ${overdue? '<span class="badge red">atrasada</span>':''} ${whatsAvisado}</td>
              <td>${cobrancaBadge(x.status)}</td>
              <td>${x.recorrente? '<span class="badge purple">mensal</span>':'—'}</td>
              <td onclick="event.stopPropagation()"><div class="row-actions"><button class="icon-btn del" onclick="deleteRecord('cobrancas','${x.id}')">${ICO.trash}</button></div></td>
            </tr>`;
          }).join('') : `<tr class="empty-row"><td colspan="7">Nenhuma cobrança cadastrada.<br><button class="btn small empty-cta" onclick="openCobrancaForm()">${ICO.plus} Nova cobrança</button></td></tr>`}
        </tbody>
      </table></div>
    </div>
  `;
}

function openCobrancaForm(id, presetClienteId){
  const c = id ? CACHE.cobrancas.find(x=>x.id===id) : { clienteId: presetClienteId || '' };
  const isEdit = !!id;
  if(!CACHE.clientes.length){ toast('Cadastre um cliente antes de lançar uma cobrança.', 'error'); return; }
  openModal(`
    <h3>${isEdit?'Editar cobrança':'Nova cobrança'} <span class="close" onclick="closeModal()">${ICO.close}</span></h3>
    <form id="cobrancaForm">
      <div class="form-grid">
        <div class="field full"><label>Cliente *</label>
          <select required name="clienteId">${CACHE.clientes.map(cl=>`<option value="${cl.id}" ${c.clienteId===cl.id?'selected':''}>${escapeHtml(cl.nome)}</option>`).join('')}</select>
        </div>
        <div class="field full"><label>Descrição *</label><input required name="descricao" value="${escapeHtml(c.descricao)}" placeholder="ex: Mensalidade hospedagem" autofocus></div>
        <div class="field"><label>Valor (R$)</label><input type="number" step="0.01" name="valor" value="${c.valor||''}"></div>
        <div class="field"><label>Status</label><select name="status">${STATUS_COBRANCA.map(s=>`<option ${c.status===s?'selected':''}>${s}</option>`).join('')}</select></div>
        <div class="field"><label>Vencimento</label><input type="date" name="vencimento" value="${c.vencimento||''}"></div>
        <div class="field"><label>Data de pagamento</label><input type="date" name="dataPagamento" value="${c.dataPagamento||''}"></div>
        <div class="field checkbox full"><input type="checkbox" name="recorrente" id="recorrenteChk" ${c.recorrente?'checked':''}><label for="recorrenteChk">Cobrança recorrente (gera a próxima automaticamente ao marcar como Paga)</label></div>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn ghost" onclick="closeModal()">Cancelar</button>
        ${isEdit? `<button type="button" class="btn danger" onclick="deleteRecord('cobrancas','${id}'); closeModal();">Excluir</button>`:''}
        <button type="submit" class="btn">${isEdit?'Salvar':'Lançar cobrança'}</button>
      </div>
    </form>
  `);
  document.getElementById('cobrancaForm').addEventListener('submit', async (e)=>{
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = Object.fromEntries(fd.entries());
    data.recorrente = fd.get('recorrente') === 'on';
    try{
      const eraPago = c.status === 'Pago';
      if(isEdit) await db.collection('cobrancas').doc(id).update(data);
      else await db.collection('cobrancas').add(data);

      // recorrência: se virou "Pago" agora e é recorrente, gera a próxima
      if(data.recorrente && data.status === 'Pago' && !eraPago){
        await db.collection('cobrancas').add({
          clienteId: data.clienteId, descricao: data.descricao, valor: data.valor,
          vencimento: addMonths(data.vencimento, 1), status: 'Pendente', dataPagamento: '', recorrente: true
        });
        toast('Cobrança paga — próxima mensalidade gerada automaticamente.');
      } else {
        toast(isEdit?'Cobrança atualizada.':'Cobrança lançada.');
      }
      closeModal();
    }catch(err){ toast('Erro: '+err.message, 'error'); }
  });
}

/* =========================================================
   DOMÍNIOS & HOSPEDAGEM (derivado de Clientes)
   ========================================================= */
function renderInfra(q=''){
  const el = document.getElementById('view-infra');
  let list = CACHE.clientes.filter(c=> c.dominio || c.hospedagem).slice()
    .sort((a,b)=> (a.vencimento||'9999').localeCompare(b.vencimento||'9999'));
  if(q) list = list.filter(c => Object.values(c).join(' ').toLowerCase().includes(q));

  el.innerHTML = `
    <div class="section-block">
      <div class="section-head">
        <h3>Domínios &amp; Hospedagem <span class="count">${list.length} registro(s)</span></h3>
        <span class="section-hint">gerenciado direto no cadastro do cliente</span>
      </div>
      <div class="table-wrap"><table>
        <thead><tr><th>Cliente</th><th>Domínio</th><th>Hospedagem</th><th>Vencimento</th><th>Renovação</th><th>Situação</th><th>WhatsApp</th></tr></thead>
        <tbody>
          ${list.length ? list.map(c=>{
            const d = daysUntil(c.vencimento);
            let sit = `<span class="badge green">Em dia</span>`;
            if(d===null) sit = `<span class="badge gray">Sem data</span>`;
            else if(d<0) sit = `<span class="badge red">Vencido há ${Math.abs(d)}d</span>`;
            else if(d<=30) sit = `<span class="badge amber">${d}d restantes</span>`;
            return `<tr>
              <td onclick="openClienteForm('${c.id}')"><strong>${escapeHtml(c.nome)}</strong></td>
              <td onclick="openClienteForm('${c.id}')">${escapeHtml(c.dominio||'—')}</td>
              <td onclick="openClienteForm('${c.id}')">${escapeHtml(c.hospedagem||'—')}</td>
              <td onclick="openClienteForm('${c.id}')">${fmtDate(c.vencimento)}</td>
              <td onclick="openClienteForm('${c.id}')">${escapeHtml(c.renovacao||'—')}</td>
              <td onclick="openClienteForm('${c.id}')">${sit}</td>
              <td>${waButton(c)}</td>
            </tr>`;
          }).join('') : `<tr class="empty-row"><td colspan="7">Nenhum domínio ou hospedagem cadastrado ainda.</td></tr>`}
        </tbody>
      </table></div>
    </div>
  `;
}

/* =========================================================
   CHAMADOS (aberto por admin ou por usuário comum)
   ========================================================= */
const STATUS_CHAMADO = ['Aberto','Em andamento','Resolvido','Fechado'];
const PRIORIDADE_CHAMADO = ['Baixa','Média','Alta','Urgente'];

function renderChamados(q=''){
  const el = document.getElementById('view-chamados');
  const isAdmin = PROFILE.role === 'admin';
  const filt = FILTER_STATE.chamados || {};
  let list = CACHE.chamados.slice();
  if(q) list = list.filter(c => ((c.solicitanteNome||clienteNome(c.clienteId))+' '+Object.values(c).join(' ')).toLowerCase().includes(q));
  if(filt.status) list = list.filter(c=>c.status===filt.status);
  list = applySort(list, 'chamados', 'dataAbertura', 'desc');

  el.innerHTML = `
    <div class="section-block">
      <div class="section-head">
        <h3>Chamados <span class="count">${list.length} registro(s)</span></h3>
        <div class="section-head-actions">
          <div class="filter-bar">
            <select onchange="setFilter('chamados','status',this.value)">
              <option value="">Todos os status</option>
              ${STATUS_CHAMADO.map(s=>`<option value="${s}" ${filt.status===s?'selected':''}>${s}</option>`).join('')}
            </select>
          </div>
          <button class="btn" onclick="openChamadoForm()">${ICO.plus} Novo chamado</button>
        </div>
      </div>
      <div class="table-wrap"><table>
        <thead><tr>
          <th>${isAdmin?'Cliente / Solicitante':'Assunto vinculado'}</th><th>Título</th><th>Prioridade</th><th>Status</th>
          <th onclick="toggleSort('chamados','dataAbertura')">Abertura ${sortArrow('chamados','dataAbertura')}</th><th></th>
        </tr></thead>
        <tbody>
          ${list.length ? list.map(x=>`
            <tr onclick="openChamadoForm('${x.id}')">
              <td><strong>${escapeHtml(x.solicitanteNome || clienteNome(x.clienteId))}</strong></td>
              <td>${escapeHtml(x.titulo)}</td>
              <td>${prioridadeBadge(x.prioridade)}</td>
              <td>${statusBadgeGeneric(x.status)}</td>
              <td>${fmtDate(x.dataAbertura)}</td>
              <td onclick="event.stopPropagation()"><div class="row-actions">${(isAdmin || x.criadoPorUid===CURRENT_USER.uid) ? `<button class="icon-btn del" onclick="deleteRecord('chamados','${x.id}')">${ICO.trash}</button>` : ''}</div></td>
            </tr>`).join('') : `<tr class="empty-row"><td colspan="6">Nenhum chamado registrado.<br><button class="btn small empty-cta" onclick="openChamadoForm()">${ICO.plus} Abrir chamado</button></td></tr>`}
        </tbody>
      </table></div>
    </div>
  `;
}

function openChamadoForm(id, presetClienteId){
  const c = id ? CACHE.chamados.find(x=>x.id===id) : { dataAbertura: new Date().toISOString().slice(0,10), clienteId: presetClienteId || '' };
  const isEdit = !!id;
  const isAdmin = PROFILE.role === 'admin';
  // usuário comum só pode editar/ver os próprios chamados
  if(isEdit && !isAdmin && c.criadoPorUid !== CURRENT_USER.uid){ toast('Você só pode ver seus próprios chamados.', 'error'); return; }

  openModal(`
    <h3>${isEdit?'Chamado':'Novo chamado'} <span class="close" onclick="closeModal()">${ICO.close}</span></h3>
    <form id="chamadoForm">
      <div class="form-grid">
        ${isAdmin ? `
        <div class="field full"><label>Vincular a cliente (opcional)</label>
          <select name="clienteId">
            <option value="">— nenhum —</option>
            ${CACHE.clientes.map(cl=>`<option value="${cl.id}" ${c.clienteId===cl.id?'selected':''}>${escapeHtml(cl.nome)}</option>`).join('')}
          </select>
        </div>` : ''}
        <div class="field full"><label>Título *</label><input required name="titulo" value="${escapeHtml(c.titulo)}" placeholder="ex: Site fora do ar" autofocus></div>
        <div class="field full"><label>Descrição</label><textarea name="descricao">${escapeHtml(c.descricao)}</textarea></div>
        <div class="field"><label>Prioridade</label><select name="prioridade">${PRIORIDADE_CHAMADO.map(s=>`<option ${c.prioridade===s?'selected':''}>${s}</option>`).join('')}</select></div>
        <div class="field"><label>Status</label>
          <select name="status" ${!isAdmin?'disabled':''}>${STATUS_CHAMADO.map(s=>`<option ${c.status===s?'selected':''}>${s}</option>`).join('')}</select>
        </div>
        <div class="field"><label>Abertura</label><input type="date" name="dataAbertura" value="${c.dataAbertura||''}" ${!isAdmin?'readonly':''}></div>
        ${isAdmin? `<div class="field"><label>Fechamento</label><input type="date" name="dataFechamento" value="${c.dataFechamento||''}"></div>` : ''}
      </div>
      <div class="modal-actions">
        <button type="button" class="btn ghost" onclick="closeModal()">Cancelar</button>
        ${isEdit && (isAdmin || c.criadoPorUid===CURRENT_USER.uid) ? `<button type="button" class="btn danger" onclick="deleteRecord('chamados','${id}'); closeModal();">Excluir</button>`:''}
        <button type="submit" class="btn">${isEdit?'Salvar':'Abrir chamado'}</button>
      </div>
    </form>
  `);
  document.getElementById('chamadoForm').addEventListener('submit', async (e)=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    if(!isAdmin){ data.status = c.status || 'Aberto'; }
    try{
      if(isEdit){
        await db.collection('chamados').doc(id).update(data);
      } else {
        await db.collection('chamados').add({
          ...data,
          criadoPorUid: CURRENT_USER.uid,
          solicitanteNome: PROFILE.nome || PROFILE.email,
          status: data.status || 'Aberto'
        });
      }
      closeModal(); toast(isEdit?'Chamado atualizado.':'Chamado aberto.'); render('chamados');
    }catch(err){ toast('Erro: '+err.message, 'error'); }
  });
}

/* =========================================================
   USUÁRIOS (somente admin)
   ========================================================= */
function renderUsuarios(q=''){
  const el = document.getElementById('view-usuarios');
  let list = CACHE.usuarios.slice();
  if(q) list = list.filter(u => Object.values(u).join(' ').toLowerCase().includes(q));

  el.innerHTML = `
    <div class="section-block">
      <div class="section-head">
        <h3>Usuários <span class="count">${list.length} conta(s)</span></h3>
        <button class="btn" onclick="openUsuarioForm()">${ICO.plus} Novo usuário</button>
      </div>
      <div class="table-wrap"><table>
        <thead><tr><th>Nome</th><th>E-mail</th><th>Papel</th><th>Status</th><th></th></tr></thead>
        <tbody>
          ${list.length ? list.map(u=>`
            <tr>
              <td><strong>${escapeHtml(u.nome||'—')}</strong></td>
              <td>${escapeHtml(u.email)}</td>
              <td><span class="badge ${u.role==='admin'?'purple':'cyan'}">${u.role==='admin'?'Administrador':'Usuário'}</span></td>
              <td>${u.ativo!==false? '<span class="badge green">Ativo</span>' : '<span class="badge gray">Inativo</span>'}</td>
              <td>
                <div class="row-actions">
                  <button class="icon-btn" title="Alternar papel" onclick="toggleRole('${u.id}','${u.role}')">${ICO.swap}</button>
                  <button class="icon-btn" title="${u.ativo!==false?'Desativar':'Reativar'}" onclick="toggleAtivo('${u.id}', ${u.ativo!==false})">${ICO.power}</button>
                  <button class="icon-btn del" title="Excluir cadastro" onclick="deleteUsuario('${u.id}')">${ICO.trash}</button>
                </div>
              </td>
            </tr>`).join('') : `<tr class="empty-row"><td colspan="5">Nenhum usuário cadastrado.</td></tr>`}
        </tbody>
      </table></div>
      <p style="font-size:11.5px;color:var(--text-tertiary);margin-top:14px;line-height:1.5;">
        "Excluir" remove o acesso ao sistema (perfil apagado). A conta de login no Firebase Authentication
        deve ser removida manualmente no console, já que exclusão remota exige um backend (Cloud Function)
        — veja o README.
      </p>
    </div>
  `;
}

function openUsuarioForm(){
  openModal(`
    <h3>Novo usuário <span class="close" onclick="closeModal()">${ICO.close}</span></h3>
    <form id="usuarioForm">
      <div class="form-grid">
        <div class="field full"><label>Nome *</label><input required name="nome" autofocus></div>
        <div class="field full"><label>E-mail *</label><input required type="email" name="email"></div>
        <div class="field full"><label>Senha provisória *</label><input required type="text" name="senha" minlength="6" placeholder="mínimo 6 caracteres"></div>
        <div class="field full"><label>Papel</label>
          <select name="role"><option value="usuario">Usuário (só pode abrir chamados)</option><option value="admin">Administrador (acesso total)</option></select>
        </div>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn ghost" onclick="closeModal()">Cancelar</button>
        <button type="submit" class="btn">Criar usuário</button>
      </div>
    </form>
  `);
  document.getElementById('usuarioForm').addEventListener('submit', async (e)=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    try{
      // cria no Authentication usando a instância secundária, pra não deslogar o admin
      const cred = await secondaryAuth.createUserWithEmailAndPassword(data.email, data.senha);
      await db.collection('usuarios').doc(cred.user.uid).set({
        nome: data.nome, email: data.email, role: data.role, ativo: true, criadoEm: new Date().toISOString()
      });
      await secondaryAuth.signOut();
      closeModal(); toast('Usuário criado. Envie a senha provisória por um canal seguro.');
    }catch(err){ toast('Erro: '+traduzErroAuth(err.code), 'error'); }
  });
}

async function toggleRole(id, currentRole){
  const novo = currentRole === 'admin' ? 'usuario' : 'admin';
  if(!confirm(`Mudar papel para "${novo === 'admin' ? 'Administrador' : 'Usuário'}"?`)) return;
  await db.collection('usuarios').doc(id).update({ role: novo });
  toast('Papel atualizado.');
}
async function toggleAtivo(id, ativoAtual){
  await db.collection('usuarios').doc(id).update({ ativo: !ativoAtual });
  toast(ativoAtual ? 'Usuário desativado.' : 'Usuário reativado.');
}
async function deleteUsuario(id){
  if(!confirm('Excluir o perfil deste usuário? Ele perderá o acesso ao sistema imediatamente.')) return;
  await db.collection('usuarios').doc(id).delete();
  toast('Perfil removido.', 'error');
}

/* =========================================================
   EXCLUSÃO GENÉRICA
   ========================================================= */
async function deleteRecord(collection, id){
  if(!confirm('Confirma a exclusão deste registro?')) return;
  try{
    await db.collection(collection).doc(id).delete();
    toast('Registro removido.', 'error');
  }catch(err){ toast('Erro: '+err.message, 'error'); }
}
