// ============================================
// TalentFlow — Main Application
// ============================================

// ===== STATE =====
let state = {
  currentUser: null,
  currentPage: 'home',
  sidebarOpen: false,
  modalOpen: null,
  dropdownOpen: null,
  filterSearch: '',
  filterType: '',
  filterLoc: '',
  activeTab: 0,
  offers: [...MOCK_OFFRES],
  candidatures: [...MOCK_CANDIDATURES],
  notifications: [...MOCK_NOTIFICATIONS],
  candidatsList: [...MOCK_CANDIDATS_LIST],
  rhList: [...MOCK_RH_LIST],
  editingOffre: null,
  editingRH: null,
};

// ===== INIT =====
function init() {
  const stored = localStorage.getItem('tf_user');
  if (stored) {
    try { state.currentUser = JSON.parse(stored); } catch (e) {}
  }
  render();
  document.addEventListener('click', (e) => {
    if (state.dropdownOpen && !e.target.closest('.dropdown-wrap') && !e.target.closest('.navbar-avatar')) {
      state.dropdownOpen = null;
      render();
    }
  });
}

// ===== NAVIGATION =====
function navigate(page, data = {}) {
  state.currentPage = page;
  Object.assign(state, data);
  state.sidebarOpen = false;
  window.scrollTo(0, 0);
  render();
}

// ===== AUTH =====
function login(email, password) {
  const user = MOCK_USERS.find(u => u.email === email && u.password === password);
  if (user) {
    state.currentUser = user;
    localStorage.setItem('tf_user', JSON.stringify(user));
    showToast(`Bienvenue, ${user.name} ! ✨`, 'success');
    const dashMap = { admin: 'admin', rh: 'rh', directeur: 'directeur', candidat: 'candidat' };
    navigate(dashMap[user.role] || 'home');
  } else {
    showToast('Email ou mot de passe incorrect.', 'error');
  }
}

function logout() {
  state.currentUser = null;
  localStorage.removeItem('tf_user');
  showToast('Vous êtes déconnecté.', 'success');
  navigate('home');
}

function register(name, email, password) {
  if (!name || !email || !password) { showToast('Tous les champs sont requis.', 'error'); return; }
  const newUser = { id: Date.now(), name, email, password, role: 'candidat', initials: name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) };
  MOCK_USERS.push(newUser);
  state.currentUser = newUser;
  localStorage.setItem('tf_user', JSON.stringify(newUser));
  showToast(`Compte créé avec succès ! Bienvenue ${name} 🎉`, 'success');
  navigate('candidat');
}

// ===== TOAST =====
function showToast(message, type = 'info') {
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span class="toast-icon">${icons[type] || icons.info}</span><span>${message}</span>`;
  document.getElementById('toast-container').appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 300); }, 3500);
}

// ===== MODAL =====
function openModal(name) { state.modalOpen = name; render(); }
function closeModal() { state.modalOpen = null; state.editingOffre = null; state.editingRH = null; render(); }

// ===== RENDER =====
function render() {
  const app = document.getElementById('app');
  const needsNav = !['login', 'register'].includes(state.currentPage);
  const hasSidebar = ['admin', 'rh', 'directeur', 'candidat'].includes(state.currentPage);
  const u = state.currentUser;

  let html = '';
  if (needsNav) html += renderNavbar(u, hasSidebar);
  if (hasSidebar) html += renderSidebar(u);

  const wrapClass = hasSidebar ? 'layout-with-sidebar' : 'layout-no-sidebar';
  const pageContent = renderPage();
  html += `<div class="${wrapClass}"><div class="main-content">${pageContent}</div></div>`;

  if (state.modalOpen) html += renderModal();

  app.innerHTML = html;
  attachEvents();
}

// ===== NAVBAR =====
function renderNavbar(u, hasSidebar) {
  const isHome = state.currentPage === 'home';
  return `
  <nav class="navbar">
    ${hasSidebar ? `<button class="navbar-burger" onclick="toggleSidebar()">☰</button>` : ''}
    <a href="#" class="navbar-logo" onclick="navigate('home'); return false;">
      <div class="navbar-logo-icon">🎯</div>
      <span class="navbar-logo-text">Talent<span>Flow</span></span>
    </a>
    ${!hasSidebar ? `
    <div class="navbar-nav">
      <a href="#" class="${state.currentPage === 'home' ? 'active' : ''}" onclick="navigate('home'); return false;">Accueil</a>
      <a href="#" class="${state.currentPage === 'offres' ? 'active' : ''}" onclick="navigate('offres'); return false;">Offres d'emploi</a>
    </div>` : ''}
    <div class="navbar-actions">
      ${u ? `
        <button class="navbar-notif" onclick="navigate('notifications')">
          🔔
          ${state.notifications.filter(n => !n.lu).length > 0 ? `<span class="notif-badge">${state.notifications.filter(n => !n.lu).length}</span>` : ''}
        </button>
        <div class="dropdown-wrap" style="position:relative">
          <button class="navbar-avatar" onclick="toggleDropdown(event)">
            ${u.initials}
          </button>
          ${state.dropdownOpen === 'avatar' ? `
          <div class="avatar-dropdown">
            <div class="avatar-dropdown-header">
              <div class="name">${u.name}</div>
              <div class="role-badge">${ROLE_LABELS[u.role]}</div>
            </div>
            <button class="avatar-dropdown-item" onclick="navigate('${u.role}')">
              📊 Mon Dashboard
            </button>
            <button class="avatar-dropdown-item" onclick="navigate('notifications')">
              🔔 Notifications
            </button>
            <button class="avatar-dropdown-item danger" onclick="logout()">
              🚪 Déconnexion
            </button>
          </div>` : ''}
        </div>
      ` : `
        <button class="btn btn-ghost btn-sm" onclick="navigate('login')">Se connecter</button>
        <button class="btn btn-primary btn-sm" onclick="navigate('register')">S'inscrire</button>
      `}
    </div>
  </nav>`;
}

function toggleDropdown(e) {
  e.stopPropagation();
  state.dropdownOpen = state.dropdownOpen === 'avatar' ? null : 'avatar';
  render();
}

function toggleSidebar() {
  state.sidebarOpen = !state.sidebarOpen;
  const sb = document.querySelector('.sidebar');
  if (sb) sb.classList.toggle('open', state.sidebarOpen);
}

// ===== SIDEBAR =====
function renderSidebar(u) {
  const items = getSidebarItems(u);
  return `
  <aside class="sidebar ${state.sidebarOpen ? 'open' : ''}">
    ${items.map(section => `
    <div class="sidebar-section">
      <div class="sidebar-section-title">${section.title}</div>
      ${section.items.map(item => `
      <button class="sidebar-item ${state.currentPage === item.page && (!item.tab || state.activeTab === item.tab) ? 'active' : ''}"
        onclick="${item.action || `navigate('${item.page}')`}">
        <span class="sidebar-item-icon">${item.icon}</span>
        ${item.label}
        ${item.badge ? `<span class="sidebar-item-badge">${item.badge}</span>` : ''}
      </button>`).join('')}
    </div>`).join('')}
  </aside>`;
}

function getSidebarItems(u) {
  if (!u) return [];
  if (u.role === 'candidat') return [
    { title: 'Principal', items: [
      { icon: '📊', label: 'Tableau de bord', page: 'candidat' },
      { icon: '🔍', label: 'Offres d\'emploi', page: 'offres' },
    ]},
    { title: 'Mes activités', items: [
      { icon: '📋', label: 'Mes candidatures', page: 'candidat', tab: 1, action: "setTab(1)" },
      { icon: '📅', label: 'Mes convocations', page: 'candidat', tab: 2, action: "setTab(2)" },
      { icon: '🔔', label: 'Notifications', page: 'notifications', badge: state.notifications.filter(n=>!n.lu).length || '' },
    ]},
  ];
  if (u.role === 'rh') return [
    { title: 'Principal', items: [
      { icon: '📊', label: 'Tableau de bord', page: 'rh' },
    ]},
    { title: 'Gestion', items: [
      { icon: '📋', label: 'Candidatures', page: 'rh', tab: 1, action: "setTab(1)" },
      { icon: '💼', label: 'Offres d\'emploi', page: 'rh', tab: 2, action: "setTab(2)" },
      { icon: '📄', label: 'Rapports', page: 'rh', tab: 3, action: "setTab(3)" },
    ]},
  ];
  if (u.role === 'directeur') return [
    { title: 'Principal', items: [
      { icon: '📊', label: 'Tableau de bord', page: 'directeur' },
    ]},
    { title: 'Activités', items: [
      { icon: '📄', label: 'Rapports RH', page: 'directeur', tab: 1, action: "setTab(1)" },
      { icon: '✅', label: 'Validation', page: 'directeur', tab: 2, action: "setTab(2)" },
      { icon: '📅', label: 'Entretiens', page: 'directeur', tab: 3, action: "setTab(3)" },
    ]},
  ];
  if (u.role === 'admin') return [
    { title: 'Principal', items: [
      { icon: '📊', label: 'Tableau de bord', page: 'admin' },
    ]},
    { title: 'Administration', items: [
      { icon: '👤', label: 'Responsables RH', page: 'admin', tab: 1, action: "setTab(1)" },
      { icon: '👥', label: 'Candidats', page: 'admin', tab: 2, action: "setTab(2)" },
      { icon: '💼', label: 'Offres d\'emploi', page: 'admin', tab: 3, action: "setTab(3)" },
    ]},
  ];
  return [];
}

function setTab(n) { state.activeTab = n; state.currentPage = state.currentUser?.role; render(); }

// ===== PAGE ROUTER =====
function renderPage() {
  switch (state.currentPage) {
    case 'home': return renderHome();
    case 'login': return renderLogin();
    case 'register': return renderRegister();
    case 'offres': return renderOffres();
    case 'offre-detail': return renderOffreDetail();
    case 'postuler': return renderPostuler();
    case 'notifications': return renderNotifications();
    case 'candidat': return renderCandidatDash();
    case 'rh': return renderRHDash();
    case 'directeur': return renderDirecteurDash();
    case 'admin': return renderAdminDash();
    default: return renderHome();
  }
}

// ===== HOME =====
function renderHome() {
  return `
  <div class="page">
    <section class="hero">
      <div class="hero-bg-shapes"><div class="hero-blob"></div></div>
      <div class="hero-content">
        <div class="hero-eyebrow">✦ Plateforme de Recrutement</div>
        <h1 class="hero-title">Recrutez les<br><em>meilleurs talents</em><br>d'Algérie</h1>
        <p class="hero-desc">TalentFlow modernise le processus de recrutement. Connectez-vous avec des candidats qualifiés et gérez chaque étape depuis une seule plateforme.</p>
        <div class="hero-btns">
          <button class="btn btn-primary btn-lg" onclick="navigate('offres')">
            🔍 Voir les offres
          </button>
          <button class="btn btn-lg" style="background:rgba(255,255,255,0.15);color:white;border:1.5px solid rgba(255,255,255,0.3);backdrop-filter:blur(10px)" onclick="navigate('register')">
            Créer un compte
          </button>
        </div>
      </div>
    </section>

    <section class="features-section">
      <div class="section-eyebrow">Fonctionnalités</div>
      <h2 class="section-title">Tout ce dont vous avez besoin</h2>
      <p class="section-sub">Une plateforme complète pour gérer toutes les étapes du recrutement efficacement.</p>
      <div class="features-grid">
        ${[
          { icon: '💼', name: 'Gestion des offres', desc: 'Publiez, modifiez et gérez vos offres d\'emploi facilement. Touchez les meilleurs profils disponibles.' },
          { icon: '📋', name: 'Suivi des candidatures', desc: 'Suivez chaque candidature en temps réel. Ne perdez plus aucune opportunité.' },
          { icon: '📅', name: 'Planification entretiens', desc: 'Organisez et planifiez vos entretiens directement depuis la plateforme.' },
          { icon: '📊', name: 'Rapports & Analytics', desc: 'Analysez vos performances de recrutement grâce à des rapports détaillés.' },
          { icon: '🔔', name: 'Notifications temps réel', desc: 'Restez informé à chaque étape. Notifications automatiques pour candidats et RH.' },
          { icon: '🔐', name: 'Multi-profils sécurisés', desc: 'Chaque utilisateur dispose d\'un accès personnalisé selon son rôle.' },
        ].map(f => `
        <div class="feature-card">
          <div class="feature-icon-wrap">${f.icon}</div>
          <div class="feature-name">${f.name}</div>
          <div class="feature-desc">${f.desc}</div>
        </div>`).join('')}
      </div>
    </section>

    <section class="cta-section">
      <h2>Prêt à transformer votre recrutement ?</h2>
      <p>Rejoignez des centaines d'entreprises qui font confiance à TalentFlow.</p>
      <div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap">
        <button class="btn btn-lg" style="background:white;color:var(--primary);font-weight:700" onclick="navigate('register')">
          Commencer gratuitement
        </button>
        <button class="btn btn-lg" style="background:rgba(255,255,255,0.15);color:white;border:1.5px solid rgba(255,255,255,0.4)" onclick="navigate('login')">
          Se connecter
        </button>
      </div>
    </section>

    <footer class="site-footer">
      <p>© 2025 <strong>TalentFlow</strong> — Plateforme de gestion du recrutement · Algérie</p>
    </footer>
  </div>`;
}

// ===== LOGIN =====
function renderLogin() {
  return `
  <div class="auth-layout page">
    <div class="auth-left">
      <div class="auth-left-content">
        <div class="auth-logo-big">🎯</div>
        <div class="auth-title-big">Bienvenue sur<br>TalentFlow</div>
        <p class="auth-tagline">La plateforme de recrutement nouvelle génération. Simple, efficace et moderne.</p>
        <div class="auth-features">
          ${[['🚀','Processus rapide et simplifié'],['🔒','Accès sécurisé par rôle'],['📊','Tableau de bord personnalisé'],['🔔','Notifications en temps réel']].map(([i,t]) => `
          <div class="auth-feature"><div class="auth-feature-dot">${i}</div>${t}</div>`).join('')}
        </div>
      </div>
    </div>
    <div class="auth-right">
      <div class="auth-form-box">
        <h1 class="auth-form-title">Se connecter</h1>
        <p class="auth-form-sub">Pas encore de compte ? <span class="auth-form-link" onclick="navigate('register')">S'inscrire</span></p>
        <div class="auth-demo-bar">
          <div class="auth-demo-title">🎮 Accès démo rapide</div>
          <div class="auth-demo-btns">
            ${[['admin@talentflow.dz','admin123','👑 Admin'],['rh@talentflow.dz','rh123','👩‍💼 RH'],['directeur@talentflow.dz','dir123','🏢 Directeur'],['candidat@talentflow.dz','cand123','👤 Candidat']].map(([e,p,l]) => `
            <button class="auth-demo-btn" onclick="demoLogin('${e}','${p}')">${l}</button>`).join('')}
          </div>
        </div>
        <form id="loginForm" onsubmit="handleLogin(event)">
          <div class="form-group">
            <label class="form-label">Adresse email <span class="req">*</span></label>
            <div class="input-icon-wrap">
              <span class="icon">✉️</span>
              <input type="email" id="loginEmail" class="form-input" placeholder="votre@email.com" required />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Mot de passe <span class="req">*</span></label>
            <div class="input-icon-wrap">
              <span class="icon">🔒</span>
              <input type="password" id="loginPwd" class="form-input" placeholder="••••••••" required />
            </div>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;margin-top:8px">
            Se connecter →
          </button>
        </form>
        <div style="text-align:center;margin-top:20px">
          <button class="btn btn-ghost btn-sm" onclick="navigate('home')">← Retour à l'accueil</button>
        </div>
      </div>
    </div>
  </div>`;
}

function demoLogin(email, password) {
  const emailInput = document.getElementById('loginEmail');
  const pwdInput = document.getElementById('loginPwd');
  if (emailInput) emailInput.value = email;
  if (pwdInput) pwdInput.value = password;
  login(email, password);
}

function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const pwd = document.getElementById('loginPwd').value;
  login(email, pwd);
}

// ===== REGISTER =====
function renderRegister() {
  return `
  <div class="auth-layout page">
    <div class="auth-left">
      <div class="auth-left-content">
        <div class="auth-logo-big">🎯</div>
        <div class="auth-title-big">Rejoignez<br>TalentFlow</div>
        <p class="auth-tagline">Créez votre compte et accédez à des centaines d'opportunités professionnelles en Algérie.</p>
      </div>
    </div>
    <div class="auth-right">
      <div class="auth-form-box">
        <h1 class="auth-form-title">Créer un compte</h1>
        <p class="auth-form-sub">Vous avez déjà un compte ? <span class="auth-form-link" onclick="navigate('login')">Se connecter</span></p>
        <form id="registerForm" onsubmit="handleRegister(event)">
          <div class="form-group">
            <label class="form-label">Nom complet <span class="req">*</span></label>
            <div class="input-icon-wrap">
              <span class="icon">👤</span>
              <input type="text" id="regName" class="form-input" placeholder="Prénom Nom" required />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Adresse email <span class="req">*</span></label>
            <div class="input-icon-wrap">
              <span class="icon">✉️</span>
              <input type="email" id="regEmail" class="form-input" placeholder="votre@email.com" required />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Mot de passe <span class="req">*</span></label>
              <input type="password" id="regPwd" class="form-input" placeholder="Min. 6 caractères" required minlength="6" />
            </div>
            <div class="form-group">
              <label class="form-label">Confirmer <span class="req">*</span></label>
              <input type="password" id="regPwd2" class="form-input" placeholder="Répéter" required />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Wilaya</label>
            <select id="regWilaya" class="form-select">
              <option value="">Sélectionner...</option>
              ${['Alger','Oran','Constantine','Annaba','Sétif','Blida','Tlemcen','Béjaïa','Tizi Ouzou'].map(w => `<option>${w}</option>`).join('')}
            </select>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;margin-top:8px">
            Créer mon compte 🎉
          </button>
        </form>
        <div style="text-align:center;margin-top:16px">
          <button class="btn btn-ghost btn-sm" onclick="navigate('home')">← Retour à l'accueil</button>
        </div>
      </div>
    </div>
  </div>`;
}

function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('regName').value;
  const email = document.getElementById('regEmail').value;
  const pwd = document.getElementById('regPwd').value;
  const pwd2 = document.getElementById('regPwd2').value;
  if (pwd !== pwd2) { showToast('Les mots de passe ne correspondent pas.', 'error'); return; }
  register(name, email, pwd);
}

// ===== OFFRES =====
function renderOffres() {
  const filtered = state.offers.filter(o => {
    const s = state.filterSearch.toLowerCase();
    return (!s || o.titre.toLowerCase().includes(s) || o.departement.toLowerCase().includes(s))
      && (!state.filterType || o.type === state.filterType)
      && (!state.filterLoc || o.localisation === state.filterLoc);
  });

  const locs = [...new Set(state.offers.map(o => o.localisation))];

  return `
  <div class="page" style="padding-top:32px">
    <div style="max-width:1200px;margin:0 auto;padding:0 24px">
      <div class="page-header">
        <h1 class="page-title">Offres d'emploi</h1>
        <p class="page-subtitle">${filtered.length} offre${filtered.length > 1 ? 's' : ''} disponible${filtered.length > 1 ? 's' : ''}</p>
      </div>
      <div class="filter-bar">
        <div class="search-input-wrap">
          <span class="search-icon">🔍</span>
          <input class="form-input" placeholder="Rechercher un poste, département..." value="${state.filterSearch}"
            oninput="state.filterSearch=this.value;render()" />
        </div>
        <select class="form-select filter-select" onchange="state.filterType=this.value;render()">
          <option value="">Tous les types</option>
          <option ${state.filterType === 'CDI' ? 'selected' : ''}>CDI</option>
          <option ${state.filterType === 'CDD' ? 'selected' : ''}>CDD</option>
        </select>
        <select class="form-select filter-select" onchange="state.filterLoc=this.value;render()">
          <option value="">Toutes les villes</option>
          ${locs.map(l => `<option ${state.filterLoc === l ? 'selected' : ''}>${l}</option>`).join('')}
        </select>
        ${state.filterSearch || state.filterType || state.filterLoc ? `
        <button class="btn btn-ghost btn-sm" onclick="state.filterSearch='';state.filterType='';state.filterLoc='';render()">✕ Réinitialiser</button>` : ''}
      </div>
      ${filtered.length === 0 ? `
      <div class="empty-state">
        <div class="empty-icon">🔍</div>
        <div class="empty-title">Aucune offre trouvée</div>
        <div class="empty-desc">Modifiez vos critères de recherche.</div>
      </div>` : `
      <div class="jobs-grid">
        ${filtered.map(o => renderJobCard(o)).join('')}
      </div>`}
    </div>
  </div>`;
}

function renderJobCard(o) {
  return `
  <div class="job-card" onclick="navigate('offre-detail',{selectedOffre:${o.id}})">
    <div class="job-card-header">
      <div class="job-company-logo">${o.emoji}</div>
      <div class="job-card-info">
        <div class="job-title">${o.titre}</div>
        <div class="job-department">${o.departement}</div>
      </div>
    </div>
    <div class="job-meta">
      <span class="job-tag type">${o.type}</span>
      <span class="job-tag">📍 ${o.localisation}</span>
      <span class="job-tag">🎓 ${o.niveau}</span>
      ${o.urgent ? '<span class="job-tag urgent">⚡ Urgent</span>' : ''}
    </div>
    <div class="job-description">${o.description.slice(0, 100)}…</div>
    <div class="job-card-footer">
      <span class="job-deadline">📅 Clôture: ${o.dateCloture}</span>
      <span class="job-applicants">👥 ${o.candidatures} candidats</span>
    </div>
  </div>`;
}

// ===== OFFRE DETAIL =====
function renderOffreDetail() {
  const o = state.offers.find(x => x.id === state.selectedOffre);
  if (!o) return '<div class="empty-state"><div class="empty-icon">❌</div><div class="empty-title">Offre introuvable</div></div>';

  const u = state.currentUser;
  const canApply = u?.role === 'candidat';
  const alreadyApplied = state.candidatures.some(c => c.offre === o.titre);

  return `
  <div class="page" style="padding-top:32px">
    <div style="max-width:900px;margin:0 auto;padding:0 24px">
      <button class="btn btn-ghost btn-sm" style="margin-bottom:16px" onclick="navigate('offres')">← Retour aux offres</button>
      <div class="job-detail-header">
        <div style="display:flex;align-items:center;gap:16px">
          <div class="job-company-logo" style="width:64px;height:64px;border-radius:16px;font-size:1.8rem">${o.emoji}</div>
          <div>
            <h1 class="job-detail-title">${o.titre}</h1>
            <div style="color:var(--neutral-500);margin-top:4px">${o.departement}</div>
          </div>
        </div>
        <div class="job-detail-meta">
          <span class="job-tag type">${o.type}</span>
          <span class="job-tag">📍 ${o.localisation}</span>
          <span class="job-tag">🎓 ${o.niveau}</span>
          <span class="job-tag">💰 ${o.salaire}</span>
          ${o.urgent ? '<span class="job-tag urgent">⚡ Urgent</span>' : ''}
        </div>
        <div class="job-detail-actions">
          ${canApply ? (alreadyApplied
            ? '<button class="btn btn-secondary" disabled>✓ Déjà postulé</button>'
            : `<button class="btn btn-primary" onclick="navigate('postuler',{selectedOffre:${o.id}})">Postuler maintenant →</button>`)
            : (!u ? `<button class="btn btn-primary" onclick="navigate('register')">S'inscrire pour postuler</button>` : '')}
          <button class="btn btn-outline" onclick="showToast('Offre sauvegardée !','success')">🔖 Sauvegarder</button>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 280px;gap:24px;align-items:start">
        <div>
          <div class="card" style="margin-bottom:20px">
            <div class="card-header"><div class="card-title">Description du poste</div></div>
            <div class="card-body">
              <p style="color:var(--neutral-600);line-height:1.75">${o.description}</p>
              <p style="color:var(--neutral-600);line-height:1.75;margin-top:12px">Dans ce rôle, vous serez amené(e) à travailler en étroite collaboration avec les équipes pluridisciplinaires pour atteindre les objectifs fixés. Vous apporterez votre expertise et contribuerez à l'amélioration continue des processus.</p>
            </div>
          </div>
          <div class="card">
            <div class="card-header"><div class="card-title">Compétences requises</div></div>
            <div class="card-body">
              <div class="chip-group">
                ${o.competences.map(c => `<span class="chip selected">${c}</span>`).join('')}
              </div>
            </div>
          </div>
        </div>
        <div>
          <div class="card" style="margin-bottom:16px">
            <div class="card-body">
              <div style="font-weight:700;margin-bottom:14px;font-size:0.9rem">Résumé du poste</div>
              ${[['📅 Publication','Publié le '+o.datePublication],['⏰ Clôture',o.dateCloture],['💼 Type',o.type],['🎓 Niveau',o.niveau],['📍 Lieu',o.localisation],['👥 Postes',o.postes+' poste(s)']].map(([k,v]) => `
              <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--neutral-100);font-size:0.85rem">
                <span style="color:var(--neutral-500)">${k}</span>
                <span style="font-weight:500">${v}</span>
              </div>`).join('')}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

// ===== POSTULER =====
function renderPostuler() {
  const o = state.offers.find(x => x.id === state.selectedOffre);
  if (!o) return '';
  const u = state.currentUser;

  return `
  <div class="page" style="padding-top:32px">
    <div style="max-width:900px;margin:0 auto;padding:0 24px">
      <button class="btn btn-ghost btn-sm" style="margin-bottom:16px" onclick="navigate('offre-detail',{selectedOffre:${o.id}})">← Retour à l'offre</button>
      <div class="page-header-row">
        <div>
          <h1 class="page-title">Postuler à l'offre</h1>
          <p class="page-subtitle">${o.titre} · ${o.departement}</p>
        </div>
      </div>
      <div class="apply-layout">
        <div>
          <div class="card">
            <div class="card-header"><div class="card-title">📋 Votre candidature</div></div>
            <div class="card-body">
              <form onsubmit="submitCandidature(event,${o.id})">
                <div class="form-row">
                  <div class="form-group">
                    <label class="form-label">Prénom <span class="req">*</span></label>
                    <input class="form-input" value="${u?.name?.split(' ')[0] || ''}" required />
                  </div>
                  <div class="form-group">
                    <label class="form-label">Nom <span class="req">*</span></label>
                    <input class="form-input" value="${u?.name?.split(' ')[1] || ''}" required />
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">Email <span class="req">*</span></label>
                  <input type="email" class="form-input" value="${u?.email || ''}" required />
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label class="form-label">Téléphone <span class="req">*</span></label>
                    <input class="form-input" placeholder="0X XX XX XX XX" required />
                  </div>
                  <div class="form-group">
                    <label class="form-label">Wilaya</label>
                    <select class="form-select">
                      <option>Alger</option><option>Oran</option><option>Constantine</option><option>Sétif</option>
                    </select>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">Niveau d'études</label>
                  <select class="form-select">
                    <option>Licence (Bac+3)</option><option>Master (Bac+5)</option><option>Ingénieur</option><option>Doctorat</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Années d'expérience</label>
                  <select class="form-select">
                    <option>Débutant (0-1 an)</option><option>1-3 ans</option><option>3-5 ans</option><option>5+ ans</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Lettre de motivation <span class="req">*</span></label>
                  <textarea class="form-textarea" rows="5" placeholder="Expliquez pourquoi vous êtes le candidat idéal pour ce poste..." required></textarea>
                </div>
                <div class="form-group">
                  <label class="form-label">CV (simulation)</label>
                  <div style="border:2px dashed var(--neutral-300);border-radius:var(--radius);padding:28px;text-align:center;color:var(--neutral-400);cursor:pointer;transition:all var(--transition)" onclick="showToast('Fichier sélectionné (simulation)','success')">
                    <div style="font-size:2rem;margin-bottom:8px">📎</div>
                    <div style="font-size:0.875rem;font-weight:500">Cliquez pour uploader votre CV</div>
                    <div style="font-size:0.775rem;margin-top:4px">PDF, DOC — Max 5MB</div>
                  </div>
                </div>
                <button type="submit" class="btn btn-primary btn-lg" style="width:100%">
                  Envoyer ma candidature 🚀
                </button>
              </form>
            </div>
          </div>
        </div>
        <div>
          <div class="apply-sidebar-card" style="position:sticky;top:88px">
            <div style="font-weight:700;font-size:1rem;margin-bottom:12px">${o.emoji} ${o.titre}</div>
            <div style="color:var(--neutral-500);font-size:0.85rem;margin-bottom:16px">${o.departement}</div>
            <div style="display:flex;flex-direction:column;gap:10px">
              ${[['Type',o.type],['Lieu',o.localisation],['Niveau',o.niveau],['Salaire',o.salaire],['Clôture',o.dateCloture]].map(([k,v]) => `
              <div style="display:flex;justify-content:space-between;font-size:0.85rem;padding-bottom:8px;border-bottom:1px solid var(--neutral-100)">
                <span style="color:var(--neutral-500)">${k}</span><span style="font-weight:600">${v}</span>
              </div>`).join('')}
            </div>
            <div style="margin-top:16px;background:var(--warning-light);border-radius:var(--radius);padding:12px;font-size:0.8rem;color:#92400E">
              ⏰ Offre expire le <strong>${o.dateCloture}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

function submitCandidature(e, offreId) {
  e.preventDefault();
  const o = state.offers.find(x => x.id === offreId);
  const newCand = {
    id: Date.now(), candidatId: state.currentUser?.id, offre: o.titre,
    statut: 'soumise', dateDepot: new Date().toISOString().split('T')[0],
    timeline: [
      { etape: 'Candidature déposée', date: 'Aujourd\'hui', done: true },
      { etape: 'Présélection CV', date: 'En cours...', done: false, active: true },
      { etape: 'Test technique', date: 'En attente', done: false },
      { etape: 'Entretien RH', date: 'En attente', done: false },
      { etape: 'Décision finale', date: 'En attente', done: false },
    ]
  };
  state.candidatures.push(newCand);
  o.candidatures++;
  state.notifications.unshift({ id: Date.now(), type: 'success', titre: 'Candidature envoyée !', desc: `Votre candidature pour "${o.titre}" a été reçue.`, temps: 'À l\'instant', lu: false });
  showToast('Candidature envoyée avec succès ! 🎉', 'success');
  navigate('candidat', { activeTab: 1 });
}

// ===== NOTIFICATIONS =====
function renderNotifications() {
  return `
  <div class="page" style="padding-top:32px">
    <div style="max-width:700px;margin:0 auto;padding:0 24px">
      <div class="page-header-row">
        <div>
          <h1 class="page-title">Notifications</h1>
          <p class="page-subtitle">${state.notifications.filter(n => !n.lu).length} non lue(s)</p>
        </div>
        <button class="btn btn-ghost btn-sm" onclick="markAllRead()">✓ Tout marquer lu</button>
      </div>
      <div class="notif-list">
        ${state.notifications.length === 0 ? `
        <div class="empty-state"><div class="empty-icon">🔔</div><div class="empty-title">Aucune notification</div></div>` :
        state.notifications.map((n, i) => `
        <div class="notif-item ${!n.lu ? 'unread' : ''}" onclick="markRead(${i})">
          <div class="notif-dot ${n.type}">${n.type === 'success' ? '✅' : n.type === 'warning' ? '⚠️' : 'ℹ️'}</div>
          <div class="notif-text">
            <div class="notif-title">${n.titre}</div>
            <div class="notif-desc">${n.desc}</div>
          </div>
          <div class="notif-time">${n.temps}</div>
        </div>`).join('')}
      </div>
    </div>
  </div>`;
}

function markRead(i) { state.notifications[i].lu = true; render(); }
function markAllRead() { state.notifications.forEach(n => n.lu = true); render(); }

// ===== CANDIDAT DASHBOARD =====
function renderCandidatDash() {
  const u = state.currentUser;
  const myCands = state.candidatures.filter(c => c.candidatId === u?.id);
  const tab = state.activeTab || 0;

  return `
  <div class="page">
    <div class="page-header-row">
      <div>
        <h1 class="page-title">Tableau de bord</h1>
        <p class="page-subtitle">Bonjour, ${u?.name} 👋</p>
      </div>
      <button class="btn btn-primary" onclick="navigate('offres')">🔍 Chercher des offres</button>
    </div>
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-icon blue">📋</div><div class="stat-info"><div class="stat-value">${myCands.length}</div><div class="stat-label">Candidatures</div></div></div>
      <div class="stat-card"><div class="stat-icon amber">⏳</div><div class="stat-info"><div class="stat-value">${myCands.filter(c=>c.statut==='soumise').length}</div><div class="stat-label">En attente</div></div></div>
      <div class="stat-card"><div class="stat-icon teal">💬</div><div class="stat-info"><div class="stat-value">${myCands.filter(c=>c.statut==='entretien').length}</div><div class="stat-label">En entretien</div></div></div>
      <div class="stat-card"><div class="stat-icon green">✅</div><div class="stat-info"><div class="stat-value">${MOCK_CONVOCATIONS.length}</div><div class="stat-label">Convocations</div></div></div>
    </div>
    <div class="tabs-bar">
      <button class="tab-btn ${tab===0?'active':''}" onclick="setTab(0)">📊 Vue générale</button>
      <button class="tab-btn ${tab===1?'active':''}" onclick="setTab(1)">📋 Candidatures</button>
      <button class="tab-btn ${tab===2?'active':''}" onclick="setTab(2)">📅 Convocations</button>
    </div>
    ${tab === 0 ? renderCandidatOverview(myCands) : tab === 1 ? renderCandidatCandidatures(myCands) : renderCandidatConvocations()}
  </div>`;
}

function renderCandidatOverview(myCands) {
  return `
  <div>
    ${myCands.length > 0 ? `
    <div class="card" style="margin-bottom:24px">
      <div class="card-header"><div class="card-title">Dernière candidature — Progression</div></div>
      <div class="card-body">
        <div style="margin-bottom:16px">
          <div style="font-weight:600;margin-bottom:4px">${myCands[0].offre}</div>
          <div style="font-size:0.8rem;color:var(--neutral-400)">Déposée le ${myCands[0].dateDepot}</div>
        </div>
        <div class="progress-wrap" style="margin-bottom:16px">
          <div class="progress-bar" style="width:${myCands[0].timeline.filter(t=>t.done).length / myCands[0].timeline.length * 100}%"></div>
        </div>
        <div class="candidature-timeline">
          ${myCands[0].timeline.map((t, i) => `
          <div class="timeline-step ${t.done ? 'done' : ''} ${t.active ? 'active' : ''}">
            <div style="position:relative">
              <div class="timeline-node">${t.done ? '✓' : t.active ? '●' : (i+1)}</div>
              ${i < myCands[0].timeline.length - 1 ? `<div class="timeline-line"></div>` : ''}
            </div>
            <div class="timeline-body">
              <div class="timeline-title">${t.etape}</div>
              <div class="timeline-date">${t.date}</div>
            </div>
          </div>`).join('')}
        </div>
      </div>
    </div>` : ''}
    <div class="card">
      <div class="card-header"><div class="card-title">Offres recommandées</div></div>
      <div class="card-body">
        <div class="jobs-grid">
          ${state.offers.slice(0,2).map(o => renderJobCard(o)).join('')}
        </div>
      </div>
    </div>
  </div>`;
}

function renderCandidatCandidatures(myCands) {
  if (myCands.length === 0) return `<div class="empty-state"><div class="empty-icon">📋</div><div class="empty-title">Aucune candidature</div><div class="empty-desc">Commencez à postuler aux offres disponibles.</div><button class="btn btn-primary" style="margin-top:16px" onclick="navigate('offres')">Voir les offres</button></div>`;
  return `
  <div class="table-wrap">
    <table>
      <thead><tr><th>Poste</th><th>Date dépôt</th><th>Statut</th><th>Actions</th></tr></thead>
      <tbody>
        ${myCands.map(c => `
        <tr>
          <td><div style="font-weight:600">${c.offre}</div></td>
          <td style="color:var(--neutral-500)">${c.dateDepot}</td>
          <td><span class="badge ${STATUT_BADGES[c.statut]}">${STATUT_LABELS[c.statut]}</span></td>
          <td><button class="btn btn-ghost btn-sm" onclick="openModal('timeline_${c.id}')">Voir progression</button></td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>`;
}

function renderCandidatConvocations() {
  if (MOCK_CONVOCATIONS.length === 0) return `<div class="empty-state"><div class="empty-icon">📅</div><div class="empty-title">Aucune convocation</div></div>`;
  return `
  <div>
    ${MOCK_CONVOCATIONS.map(c => `
    <div class="convocation-card">
      <div class="convocation-header">Convocation officielle</div>
      <div class="convocation-title">Entretien — ${c.poste}</div>
      <div class="convocation-meta">
        <div class="convocation-meta-item">📅 ${c.date}</div>
        <div class="convocation-meta-item">🕐 ${c.heure}</div>
        <div class="convocation-meta-item">📍 ${c.lieu}</div>
        <div class="convocation-meta-item">👤 ${c.intervenant}</div>
      </div>
    </div>`).join('')}
    <div class="card">
      <div class="card-body" style="display:flex;gap:12px">
        <button class="btn btn-primary" onclick="showToast('Présence confirmée ✓','success')">✅ Confirmer ma présence</button>
        <button class="btn btn-outline" onclick="showToast('Un message a été envoyé au RH.','info')">💬 Contacter le RH</button>
      </div>
    </div>
  </div>`;
}

// ===== RH DASHBOARD =====
function renderRHDash() {
  const tab = state.activeTab || 0;
  return `
  <div class="page">
    <div class="page-header-row">
      <div>
        <h1 class="page-title">Espace Responsable RH</h1>
        <p class="page-subtitle">Gestion du recrutement</p>
      </div>
    </div>
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-icon blue">📋</div><div class="stat-info"><div class="stat-value">${state.candidatsList.length}</div><div class="stat-label">Total candidatures</div><div class="stat-trend up">↑ +3 cette semaine</div></div></div>
      <div class="stat-card"><div class="stat-icon amber">⏳</div><div class="stat-info"><div class="stat-value">${state.candidatsList.filter(c=>c.statut==='soumise').length}</div><div class="stat-label">En attente</div></div></div>
      <div class="stat-card"><div class="stat-icon teal">💬</div><div class="stat-info"><div class="stat-value">${state.candidatsList.filter(c=>c.statut==='entretien').length}</div><div class="stat-label">En entretien</div></div></div>
      <div class="stat-card"><div class="stat-icon green">💼</div><div class="stat-info"><div class="stat-value">${state.offers.length}</div><div class="stat-label">Offres actives</div></div></div>
    </div>
    <div class="tabs-bar">
      <button class="tab-btn ${tab===0?'active':''}" onclick="setTab(0)">📊 Dashboard</button>
      <button class="tab-btn ${tab===1?'active':''}" onclick="setTab(1)">📋 Candidatures</button>
      <button class="tab-btn ${tab===2?'active':''}" onclick="setTab(2)">💼 Offres</button>
      <button class="tab-btn ${tab===3?'active':''}" onclick="setTab(3)">📄 Rapport</button>
    </div>
    ${tab === 0 ? renderRHOverview() : tab === 1 ? renderRHCandidatures() : tab === 2 ? renderRHOffres() : renderRHRapport()}
  </div>`;
}

function renderRHOverview() {
  return `
  <div class="card">
    <div class="card-header"><div class="card-title">Dernières candidatures reçues</div></div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Candidat</th><th>Poste</th><th>Date</th><th>Statut</th><th>Actions</th></tr></thead>
        <tbody>
          ${state.candidatsList.slice(0,4).map(c => `
          <tr>
            <td><div style="display:flex;align-items:center;gap:10px"><div class="table-avatar">${c.nom.split(' ').map(n=>n[0]).join('')}</div><div><div style="font-weight:600">${c.nom}</div><div style="font-size:0.775rem;color:var(--neutral-400)">${c.email}</div></div></div></td>
            <td style="font-size:0.875rem">${c.poste}</td>
            <td style="color:var(--neutral-500);font-size:0.85rem">${c.date}</td>
            <td><span class="badge ${STATUT_BADGES[c.statut]}">${STATUT_LABELS[c.statut]}</span></td>
            <td><div style="display:flex;gap:6px">
              <button class="btn btn-success btn-sm btn-icon" onclick="updateCandStatut(${c.id},'acceptee')" title="Accepter">✓</button>
              <button class="btn btn-danger btn-sm btn-icon" onclick="updateCandStatut(${c.id},'refusee')" title="Refuser">✕</button>
            </div></td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>`;
}

function renderRHCandidatures() {
  return `
  <div>
    <div class="page-header-row" style="margin-bottom:16px">
      <div class="card-title">Toutes les candidatures</div>
      <button class="btn btn-outline btn-sm" onclick="showToast('Export Excel généré !','success')">📥 Exporter</button>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Candidat</th><th>Poste</th><th>Date</th><th>Statut</th><th>Actions</th></tr></thead>
        <tbody>
          ${state.candidatsList.map(c => `
          <tr>
            <td><div style="display:flex;align-items:center;gap:10px"><div class="table-avatar">${c.nom.split(' ').map(n=>n[0]).join('')}</div><div><div style="font-weight:600">${c.nom}</div><div style="font-size:0.775rem;color:var(--neutral-400)">${c.email}</div></div></div></td>
            <td style="font-size:0.875rem">${c.poste}</td>
            <td style="color:var(--neutral-500);font-size:0.85rem">${c.date}</td>
            <td><span class="badge ${STATUT_BADGES[c.statut]}">${STATUT_LABELS[c.statut]}</span></td>
            <td><div style="display:flex;gap:6px">
              <button class="btn btn-success btn-sm" onclick="updateCandStatut(${c.id},'acceptee')">Accepter</button>
              <button class="btn btn-danger btn-sm" onclick="updateCandStatut(${c.id},'refusee')">Refuser</button>
              <button class="btn btn-secondary btn-sm" onclick="updateCandStatut(${c.id},'entretien')">Entretien</button>
            </div></td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>`;
}

function updateCandStatut(id, statut) {
  const c = state.candidatsList.find(x => x.id === id);
  if (c) { c.statut = statut; showToast(`Statut mis à jour : ${STATUT_LABELS[statut]}`, 'success'); render(); }
}

function renderRHOffres() {
  return `
  <div>
    <div class="page-header-row" style="margin-bottom:16px">
      <div class="card-title">Gestion des offres d'emploi</div>
      <button class="btn btn-primary btn-sm" onclick="openModal('addOffre')">+ Ajouter une offre</button>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Titre</th><th>Département</th><th>Type</th><th>Candidatures</th><th>Statut</th><th>Actions</th></tr></thead>
        <tbody>
          ${state.offers.map(o => `
          <tr>
            <td><div style="font-weight:600">${o.emoji} ${o.titre}</div></td>
            <td style="font-size:0.85rem;color:var(--neutral-500)">${o.departement}</td>
            <td><span class="badge ${o.type==='CDI'?'badge-primary':'badge-neutral'}">${o.type}</span></td>
            <td style="font-weight:600">${o.candidatures}</td>
            <td><span class="badge badge-success">Active</span></td>
            <td><div style="display:flex;gap:6px">
              <button class="btn btn-ghost btn-sm" onclick="editOffre(${o.id})">✏️ Modifier</button>
              <button class="btn btn-danger btn-sm" onclick="deleteOffre(${o.id})">🗑️</button>
            </div></td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>`;
}

function editOffre(id) { state.editingOffre = id; openModal('editOffre'); }
function deleteOffre(id) {
  state.offers = state.offers.filter(o => o.id !== id);
  showToast('Offre supprimée.', 'success'); render();
}

function renderRHRapport() {
  const total = state.candidatsList.length;
  const acc = state.candidatsList.filter(c=>c.statut==='acceptee').length;
  const ref = state.candidatsList.filter(c=>c.statut==='refusee').length;
  const ent = state.candidatsList.filter(c=>c.statut==='entretien').length;
  const att = state.candidatsList.filter(c=>c.statut==='soumise').length;
  return `
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px">
    <div class="report-card">
      <div class="report-card-header"><div class="report-card-title">📊 Rapport de recrutement</div><div class="report-card-sub">Période : Janvier 2025</div></div>
      <div class="report-card-body">
        ${[['Total candidatures',total],['Acceptées',acc],['Refusées',ref],['En entretien',ent],['En attente',att],['Offres actives',state.offers.length]].map(([k,v]) => `
        <div class="report-row"><span class="report-key">${k}</span><span class="report-val">${v}</span></div>`).join('')}
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div style="font-weight:700;margin-bottom:16px">Taux d'acceptation</div>
        <div style="display:flex;flex-direction:column;gap:14px">
          ${[['Acceptées',acc,total,'var(--success)'],['Entretiens',ent,total,'var(--accent)'],['Refusées',ref,total,'var(--danger)']].map(([l,v,t,c]) => `
          <div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:0.85rem">
              <span>${l}</span><span style="font-weight:700">${t?Math.round(v/t*100):0}%</span>
            </div>
            <div class="progress-wrap"><div class="progress-bar" style="width:${t?Math.round(v/t*100):0}%;background:${c}"></div></div>
          </div>`).join('')}
        </div>
        <button class="btn btn-primary" style="width:100%;margin-top:20px" onclick="showToast('Rapport envoyé au Directeur !','success')">
          📤 Envoyer au Directeur
        </button>
      </div>
    </div>
  </div>`;
}

// ===== DIRECTEUR DASHBOARD =====
function renderDirecteurDash() {
  const tab = state.activeTab || 0;
  return `
  <div class="page">
    <div class="page-header-row">
      <div><h1 class="page-title">Espace Directeur d'Unité</h1><p class="page-subtitle">Validation et supervision du recrutement</p></div>
    </div>
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-icon blue">📄</div><div class="stat-info"><div class="stat-value">3</div><div class="stat-label">Rapports reçus</div></div></div>
      <div class="stat-card"><div class="stat-icon amber">⏳</div><div class="stat-info"><div class="stat-value">2</div><div class="stat-label">En attente validation</div></div></div>
      <div class="stat-card"><div class="stat-icon green">✅</div><div class="stat-info"><div class="stat-value">4</div><div class="stat-label">Validations effectuées</div></div></div>
      <div class="stat-card"><div class="stat-icon teal">📅</div><div class="stat-info"><div class="stat-value">1</div><div class="stat-label">Entretien planifié</div></div></div>
    </div>
    <div class="tabs-bar">
      <button class="tab-btn ${tab===0?'active':''}" onclick="setTab(0)">📊 Vue générale</button>
      <button class="tab-btn ${tab===1?'active':''}" onclick="setTab(1)">📄 Rapports</button>
      <button class="tab-btn ${tab===2?'active':''}" onclick="setTab(2)">✅ Validation</button>
      <button class="tab-btn ${tab===3?'active':''}" onclick="setTab(3)">📅 Entretiens</button>
    </div>
    ${tab === 0 ? renderDirecteurOverview() : tab === 1 ? renderDirecteurRapports() : tab === 2 ? renderDirecteurValidation() : renderDirecteurEntretiens()}
  </div>`;
}

function renderDirecteurOverview() {
  return `
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
    <div class="card">
      <div class="card-header"><div class="card-title">Candidatures à valider</div></div>
      <div class="card-body">
        ${state.candidatsList.filter(c=>c.statut==='acceptee').slice(0,3).map(c => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--neutral-100)">
          <div>
            <div style="font-weight:600;font-size:0.875rem">${c.nom}</div>
            <div style="font-size:0.775rem;color:var(--neutral-400)">${c.poste}</div>
          </div>
          <div style="display:flex;gap:6px">
            <button class="btn btn-success btn-sm" onclick="showToast('Recrutement validé !','success')">Valider</button>
            <button class="btn btn-danger btn-sm" onclick="showToast('Refusé.','error')">Refuser</button>
          </div>
        </div>`).join('') || '<div class="empty-state" style="padding:20px"><div class="empty-icon" style="font-size:2rem">✅</div><div class="empty-title" style="font-size:0.9rem">Aucune validation en attente</div></div>'}
      </div>
    </div>
    <div class="card">
      <div class="card-header"><div class="card-title">Prochain entretien planifié</div></div>
      <div class="card-body">
        <div class="convocation-card" style="margin-bottom:0">
          <div class="convocation-header">Entretien planifié</div>
          <div class="convocation-title">Ing. Développeur Full-Stack</div>
          <div class="convocation-meta">
            <div class="convocation-meta-item">📅 25 Jan 2025</div>
            <div class="convocation-meta-item">🕐 10h00</div>
            <div class="convocation-meta-item">👤 Amira Khelif</div>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

function renderDirecteurRapports() {
  return `
  <div class="card">
    <div class="card-header"><div class="card-title">Rapports reçus du RH</div></div>
    <div class="card-body">
      ${[{titre:'Rapport Janvier 2025',rh:'Fatima Zerrouki',date:'15 Jan 2025',total:6,acc:1},{titre:'Rapport Décembre 2024',rh:'Omar Rahmani',date:'31 Déc 2024',total:8,acc:3}].map(r => `
      <div class="report-card" style="margin-bottom:16px">
        <div class="report-card-header" style="background:linear-gradient(90deg,var(--neutral-700),var(--neutral-800))">
          <div class="report-card-title">${r.titre}</div>
          <div class="report-card-sub">Par ${r.rh} · ${r.date}</div>
        </div>
        <div class="report-card-body">
          ${[['Total candidatures',r.total],['Acceptées',r.acc],['Taux d\'acceptation',Math.round(r.acc/r.total*100)+'%']].map(([k,v]) => `
          <div class="report-row"><span class="report-key">${k}</span><span class="report-val">${v}</span></div>`).join('')}
          <button class="btn btn-outline btn-sm" style="margin-top:12px" onclick="showToast('Rapport consulté.','info')">Voir le détail</button>
        </div>
      </div>`).join('')}
    </div>
  </div>`;
}

function renderDirecteurValidation() {
  return `
  <div class="table-wrap">
    <table>
      <thead><tr><th>Candidat</th><th>Poste</th><th>Statut RH</th><th>Action Directeur</th></tr></thead>
      <tbody>
        ${state.candidatsList.map(c => `
        <tr>
          <td><div style="font-weight:600">${c.nom}</div><div style="font-size:0.775rem;color:var(--neutral-400)">${c.email}</div></td>
          <td>${c.poste}</td>
          <td><span class="badge ${STATUT_BADGES[c.statut]}">${STATUT_LABELS[c.statut]}</span></td>
          <td><div style="display:flex;gap:6px">
            <button class="btn btn-success btn-sm" onclick="showToast('Recrutement validé pour ${c.nom} !','success')">✅ Valider</button>
            <button class="btn btn-danger btn-sm" onclick="showToast('Recrutement refusé.','error')">✕ Refuser</button>
          </div></td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>`;
}

function renderDirecteurEntretiens() {
  return `
  <div>
    <div class="page-header-row" style="margin-bottom:16px">
      <div class="card-title">Entretiens planifiés</div>
      <button class="btn btn-primary btn-sm" onclick="openModal('planEntretien')">+ Planifier un entretien</button>
    </div>
    ${MOCK_CONVOCATIONS.map(c => `
    <div class="card" style="margin-bottom:16px">
      <div class="card-body" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px">
        <div>
          <div style="font-weight:700">${c.candidat}</div>
          <div style="color:var(--neutral-500);font-size:0.85rem">${c.poste}</div>
        </div>
        <div style="display:flex;gap:20px;flex-wrap:wrap">
          <span style="font-size:0.85rem">📅 ${c.date}</span>
          <span style="font-size:0.85rem">🕐 ${c.heure}</span>
          <span style="font-size:0.85rem">📍 ${c.lieu}</span>
        </div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-outline btn-sm" onclick="showToast('Convocation envoyée !','success')">📧 Envoyer convocation</button>
          <button class="btn btn-danger btn-sm" onclick="showToast('Entretien annulé.','warning')">Annuler</button>
        </div>
      </div>
    </div>`).join('')}
  </div>`;
}

// ===== ADMIN DASHBOARD =====
function renderAdminDash() {
  const tab = state.activeTab || 0;
  return `
  <div class="page">
    <div class="page-header-row">
      <div><h1 class="page-title">Panneau d'administration</h1><p class="page-subtitle">Gestion complète de la plateforme</p></div>
    </div>
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-icon blue">👤</div><div class="stat-info"><div class="stat-value">${state.rhList.length}</div><div class="stat-label">Responsables RH</div></div></div>
      <div class="stat-card"><div class="stat-icon teal">👥</div><div class="stat-info"><div class="stat-value">${state.candidatsList.length}</div><div class="stat-label">Candidats</div></div></div>
      <div class="stat-card"><div class="stat-icon green">💼</div><div class="stat-info"><div class="stat-value">${state.offers.length}</div><div class="stat-label">Offres actives</div></div></div>
      <div class="stat-card"><div class="stat-icon amber">📊</div><div class="stat-info"><div class="stat-value">${MOCK_USERS.length}</div><div class="stat-label">Utilisateurs total</div></div></div>
    </div>
    <div class="tabs-bar">
      <button class="tab-btn ${tab===0?'active':''}" onclick="setTab(0)">📊 Vue générale</button>
      <button class="tab-btn ${tab===1?'active':''}" onclick="setTab(1)">👤 Responsables RH</button>
      <button class="tab-btn ${tab===2?'active':''}" onclick="setTab(2)">👥 Candidats</button>
      <button class="tab-btn ${tab===3?'active':''}" onclick="setTab(3)">💼 Offres</button>
    </div>
    ${tab === 0 ? renderAdminOverview() : tab === 1 ? renderAdminRH() : tab === 2 ? renderAdminCandidats() : renderAdminOffres()}
  </div>`;
}

function renderAdminOverview() {
  return `
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
    <div class="card">
      <div class="card-header"><div class="card-title">Activité récente</div></div>
      <div class="card-body">
        ${[
          {icon:'👤',txt:'Nouveau candidat inscrit: Sonia Mekki',t:'Il y a 2h'},
          {icon:'💼',txt:'Offre publiée: Chargé(e) RH & Formation',t:'Il y a 4h'},
          {icon:'✅',txt:'Candidature acceptée: Nadia Tahar',t:'Hier'},
          {icon:'📅',txt:'Entretien planifié: Amira Khelif',t:'Hier'},
        ].map(a => `
        <div style="display:flex;gap:12px;padding:10px 0;border-bottom:1px solid var(--neutral-100)">
          <span style="font-size:1.2rem">${a.icon}</span>
          <div>
            <div style="font-size:0.875rem;font-weight:500">${a.txt}</div>
            <div style="font-size:0.775rem;color:var(--neutral-400)">${a.t}</div>
          </div>
        </div>`).join('')}
      </div>
    </div>
    <div class="card">
      <div class="card-header"><div class="card-title">Utilisateurs par rôle</div></div>
      <div class="card-body">
        ${[['👑 Administrateurs',1,'var(--primary)'],['👩‍💼 Responsables RH',3,'var(--accent)'],['🏢 Directeurs',2,'var(--success)'],['👤 Candidats',6,'var(--warning)']].map(([l,n,c]) => `
        <div style="margin-bottom:14px">
          <div style="display:flex;justify-content:space-between;font-size:0.85rem;margin-bottom:6px">
            <span>${l}</span><span style="font-weight:700">${n}</span>
          </div>
          <div class="progress-wrap"><div class="progress-bar" style="width:${n/6*100}%;background:${c}"></div></div>
        </div>`).join('')}
      </div>
    </div>
  </div>`;
}

function renderAdminRH() {
  return `
  <div>
    <div class="page-header-row" style="margin-bottom:16px">
      <div class="card-title">Responsables RH</div>
      <button class="btn btn-primary btn-sm" onclick="openModal('addRH')">+ Ajouter un RH</button>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Nom</th><th>Email</th><th>Unité</th><th>Statut</th><th>Actions</th></tr></thead>
        <tbody>
          ${state.rhList.map(r => `
          <tr>
            <td><div style="display:flex;align-items:center;gap:10px"><div class="table-avatar">${r.nom.split(' ').map(n=>n[0]).join('')}</div><span style="font-weight:600">${r.nom}</span></div></td>
            <td style="color:var(--neutral-500)">${r.email}</td>
            <td>${r.unite}</td>
            <td><span class="badge ${r.statut==='actif'?'badge-success':'badge-neutral'}">${r.statut==='actif'?'Actif':'Inactif'}</span></td>
            <td><div style="display:flex;gap:6px">
              <button class="btn btn-ghost btn-sm" onclick="editRH(${r.id})">✏️</button>
              <button class="btn btn-danger btn-sm" onclick="deleteRH(${r.id})">🗑️</button>
            </div></td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>`;
}

function editRH(id) { state.editingRH = id; openModal('editRH'); }
function deleteRH(id) { state.rhList = state.rhList.filter(r => r.id !== id); showToast('Responsable RH supprimé.', 'success'); render(); }

function renderAdminCandidats() {
  return `
  <div class="table-wrap">
    <table>
      <thead><tr><th>Candidat</th><th>Email</th><th>Poste</th><th>Statut</th><th>Date</th><th>Actions</th></tr></thead>
      <tbody>
        ${state.candidatsList.map(c => `
        <tr>
          <td><div style="display:flex;align-items:center;gap:10px"><div class="table-avatar">${c.nom.split(' ').map(n=>n[0]).join('')}</div><span style="font-weight:600">${c.nom}</span></div></td>
          <td style="color:var(--neutral-500)">${c.email}</td>
          <td style="font-size:0.875rem">${c.poste}</td>
          <td><span class="badge ${STATUT_BADGES[c.statut]}">${STATUT_LABELS[c.statut]}</span></td>
          <td style="color:var(--neutral-500);font-size:0.85rem">${c.date}</td>
          <td><button class="btn btn-danger btn-sm" onclick="deleteCandidatAdmin(${c.id})">🗑️</button></td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>`;
}

function deleteCandidatAdmin(id) { state.candidatsList = state.candidatsList.filter(c => c.id !== id); showToast('Candidat supprimé.', 'success'); render(); }

function renderAdminOffres() {
  return `
  <div>
    <div class="page-header-row" style="margin-bottom:16px">
      <div class="card-title">Gestion des offres</div>
      <button class="btn btn-primary btn-sm" onclick="openModal('addOffre')">+ Ajouter une offre</button>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Titre</th><th>Type</th><th>Lieu</th><th>Candidatures</th><th>Clôture</th><th>Actions</th></tr></thead>
        <tbody>
          ${state.offers.map(o => `
          <tr>
            <td><div style="font-weight:600">${o.emoji} ${o.titre}</div><div style="font-size:0.775rem;color:var(--neutral-400)">${o.departement}</div></td>
            <td><span class="badge ${o.type==='CDI'?'badge-primary':'badge-neutral'}">${o.type}</span></td>
            <td>${o.localisation}</td>
            <td style="font-weight:700">${o.candidatures}</td>
            <td style="color:var(--neutral-500)">${o.dateCloture}</td>
            <td><div style="display:flex;gap:6px">
              <button class="btn btn-ghost btn-sm" onclick="editOffre(${o.id})">✏️</button>
              <button class="btn btn-danger btn-sm" onclick="deleteOffre(${o.id})">🗑️</button>
            </div></td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>`;
}

// ===== MODALS =====
function renderModal() {
  const m = state.modalOpen;
  if (m === 'addOffre' || m === 'editOffre') return renderOffreModal();
  if (m === 'addRH' || m === 'editRH') return renderRHModal();
  if (m === 'planEntretien') return renderEntretienModal();
  if (m && m.startsWith('timeline_')) return renderTimelineModal(parseInt(m.split('_')[1]));
  return '';
}

function renderOffreModal() {
  const editing = state.editingOffre ? state.offers.find(o => o.id === state.editingOffre) : null;
  return `
  <div class="modal-overlay" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-header">
        <div class="modal-title">${editing ? '✏️ Modifier l\'offre' : '+ Nouvelle offre'}</div>
        <button class="modal-close" onclick="closeModal()">✕</button>
      </div>
      <div class="modal-body">
        <div class="form-group"><label class="form-label">Titre du poste <span class="req">*</span></label>
          <input id="mOffreTitre" class="form-input" value="${editing?.titre||''}" placeholder="Ex: Ingénieur Développeur" required /></div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Département</label>
            <input id="mOffreDept" class="form-input" value="${editing?.departement||''}" placeholder="Direction..." /></div>
          <div class="form-group"><label class="form-label">Type de contrat</label>
            <select id="mOffreType" class="form-select"><option ${editing?.type==='CDI'?'selected':''}>CDI</option><option ${editing?.type==='CDD'?'selected':''}>CDD</option><option>Stage</option></select></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Localisation</label>
            <input id="mOffreLoc" class="form-input" value="${editing?.localisation||''}" placeholder="Alger..." /></div>
          <div class="form-group"><label class="form-label">Niveau requis</label>
            <select id="mOffreNiv" class="form-select"><option>Bac+3</option><option ${editing?.niveau==='Bac+4'?'selected':''}>Bac+4</option><option ${editing?.niveau==='Bac+5'?'selected':''}>Bac+5</option></select></div>
        </div>
        <div class="form-group"><label class="form-label">Fourchette salariale</label>
          <input id="mOffreSal" class="form-input" value="${editing?.salaire||''}" placeholder="Ex: 80 000 - 120 000 DA" /></div>
        <div class="form-group"><label class="form-label">Date de clôture</label>
          <input id="mOffreDate" type="date" class="form-input" value="${editing?.dateCloture||''}" /></div>
        <div class="form-group"><label class="form-label">Description</label>
          <textarea id="mOffreDesc" class="form-textarea">${editing?.description||''}</textarea></div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">Annuler</button>
        <button class="btn btn-primary" onclick="saveOffre(${editing?.id||'null'})">
          ${editing ? 'Enregistrer' : 'Publier l\'offre'}
        </button>
      </div>
    </div>
  </div>`;
}

function saveOffre(id) {
  const titre = document.getElementById('mOffreTitre').value;
  if (!titre) { showToast('Le titre est requis.', 'error'); return; }
  if (id) {
    const o = state.offers.find(x => x.id === id);
    if (o) { o.titre = titre; o.departement = document.getElementById('mOffreDept').value; }
    showToast('Offre modifiée avec succès !', 'success');
  } else {
    const emojis = ['💼','🚀','⭐','🔬','📱','🏗️'];
    state.offers.push({ id: Date.now(), titre, departement: document.getElementById('mOffreDept').value,
      localisation: document.getElementById('mOffreLoc').value || 'Alger',
      type: document.getElementById('mOffreType').value, niveau: document.getElementById('mOffreNiv').value,
      salaire: document.getElementById('mOffreSal').value || 'À négocier',
      dateCloture: document.getElementById('mOffreDate').value || '2025-03-31',
      description: document.getElementById('mOffreDesc').value || 'Description à compléter.',
      competences: [], urgent: false, candidatures: 0, postes: 1, statut: 'active',
      datePublication: new Date().toISOString().split('T')[0],
      emoji: emojis[Math.floor(Math.random() * emojis.length)]
    });
    showToast('Offre publiée avec succès !', 'success');
  }
  closeModal();
}

function renderRHModal() {
  const editing = state.editingRH ? state.rhList.find(r => r.id === state.editingRH) : null;
  return `
  <div class="modal-overlay" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-header">
        <div class="modal-title">${editing ? '✏️ Modifier le responsable RH' : '+ Nouveau responsable RH'}</div>
        <button class="modal-close" onclick="closeModal()">✕</button>
      </div>
      <div class="modal-body">
        <div class="form-group"><label class="form-label">Nom complet <span class="req">*</span></label>
          <input id="mRHNom" class="form-input" value="${editing?.nom||''}" required /></div>
        <div class="form-group"><label class="form-label">Email <span class="req">*</span></label>
          <input id="mRHEmail" type="email" class="form-input" value="${editing?.email||''}" required /></div>
        <div class="form-group"><label class="form-label">Unité / Direction</label>
          <input id="mRHUnite" class="form-input" value="${editing?.unite||''}" placeholder="DRH Alger" /></div>
        <div class="form-group"><label class="form-label">Mot de passe</label>
          <input id="mRHPwd" type="password" class="form-input" placeholder="${editing ? 'Laisser vide pour ne pas changer' : 'Mot de passe'}" /></div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">Annuler</button>
        <button class="btn btn-primary" onclick="saveRH(${editing?.id||'null'})">${editing ? 'Enregistrer' : 'Créer le compte'}</button>
      </div>
    </div>
  </div>`;
}

function saveRH(id) {
  const nom = document.getElementById('mRHNom').value;
  if (!nom) { showToast('Le nom est requis.', 'error'); return; }
  if (id) {
    const r = state.rhList.find(x => x.id === id);
    if (r) { r.nom = nom; r.email = document.getElementById('mRHEmail').value; r.unite = document.getElementById('mRHUnite').value; }
    showToast('Responsable RH mis à jour !', 'success');
  } else {
    state.rhList.push({ id: Date.now(), nom, email: document.getElementById('mRHEmail').value, unite: document.getElementById('mRHUnite').value || 'DRH', statut: 'actif' });
    showToast('Compte RH créé avec succès !', 'success');
  }
  closeModal();
}

function renderEntretienModal() {
  return `
  <div class="modal-overlay" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-header">
        <div class="modal-title">📅 Planifier un entretien</div>
        <button class="modal-close" onclick="closeModal()">✕</button>
      </div>
      <div class="modal-body">
        <div class="form-group"><label class="form-label">Candidat</label>
          <select class="form-select">${state.candidatsList.map(c => `<option>${c.nom} — ${c.poste}</option>`).join('')}</select></div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Date <span class="req">*</span></label>
            <input type="date" class="form-input" required /></div>
          <div class="form-group"><label class="form-label">Heure <span class="req">*</span></label>
            <input type="time" class="form-input" required /></div>
        </div>
        <div class="form-group"><label class="form-label">Lieu</label>
          <input class="form-input" placeholder="Salle de réunion, adresse..." /></div>
        <div class="form-group"><label class="form-label">Type d'entretien</label>
          <select class="form-select"><option>Entretien RH</option><option>Entretien technique</option><option>Entretien final</option></select></div>
        <div class="form-group"><label class="form-label">Notes</label>
          <textarea class="form-textarea" rows="3" placeholder="Instructions pour le candidat..."></textarea></div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">Annuler</button>
        <button class="btn btn-primary" onclick="saveEntretien()">Planifier & Envoyer convocation</button>
      </div>
    </div>
  </div>`;
}

function saveEntretien() { showToast('Entretien planifié ! Convocation envoyée automatiquement.', 'success'); closeModal(); }

function renderTimelineModal(candId) {
  const c = state.candidatures.find(x => x.id === candId);
  if (!c) return '';
  return `
  <div class="modal-overlay" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-header">
        <div class="modal-title">📋 Progression — ${c.offre}</div>
        <button class="modal-close" onclick="closeModal()">✕</button>
      </div>
      <div class="modal-body">
        <div class="candidature-timeline">
          ${c.timeline.map((t, i) => `
          <div class="timeline-step ${t.done ? 'done' : ''} ${t.active ? 'active' : ''}">
            <div style="position:relative">
              <div class="timeline-node">${t.done ? '✓' : t.active ? '●' : (i+1)}</div>
              ${i < c.timeline.length - 1 ? `<div class="timeline-line"></div>` : ''}
            </div>
            <div class="timeline-body">
              <div class="timeline-title">${t.etape}</div>
              <div class="timeline-date">${t.date}</div>
            </div>
          </div>`).join('')}
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">Fermer</button>
      </div>
    </div>
  </div>`;
}

// ===== EVENT BINDING =====
function attachEvents() {
  // keyboard ESC closes modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.modalOpen) closeModal();
  }, { once: true });
}

// ===== START =====
init();
