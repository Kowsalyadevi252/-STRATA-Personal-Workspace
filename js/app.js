/* ==========================================================================
   StrataApp — Pure Vanilla JavaScript SPA Controller
   Zero frameworks, zero build step — open index.html in any browser!
   ========================================================================== */
(function () {
  'use strict';

  var Store = window.StrataStore;
  var appEl = document.getElementById('app');
  var modalRoot = document.getElementById('modal-root');
  var toastRoot = document.getElementById('toast-root');

  var state = {
    route: 'landing',
    routeParam: null,
    mobileMenuOpen: false,
    settingsTab: 'profile',
    viewMode: 'table',
    filters: {
      search: '',
      status: 'all',
      priority: 'all',
      category: 'all',
      sort: 'updatedAt:desc',
      page: 1,
    },
    forgotResult: null,
    searchTimer: null,
  };

  /* ---------------- Inline Lucide-style SVG Icons ---------------- */
  var ICONS = {
    dashboard: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
    folder: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
    settings: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    logout: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
    menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
    search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    sun: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    monitor: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>',
    close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    pin: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="17" x2="12" y2="22"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/></svg>',
    pinFill: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="17" x2="12" y2="22"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/></svg>',
    edit: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    trash: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6m4-6v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
    calendar: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    circle: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg>',
    list: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
    grid: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>',
    arrowLeft: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>',
    arrowRight: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    lock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    chart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    flame: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>',
    alert: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
    download: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    sparkle: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>',
    user: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  };

  function logoHtml(whiteWordmark) {
    return (
      '<span class="logo">' +
      '<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<rect width="32" height="32" rx="8" fill="#4F46E5"/>' +
      '<path d="M8 11.5L16 7l8 4.5-8 4.5-8-4.5z" fill="#FFFFFF"/>' +
      '<path d="M8 16.5l8 4.5 8-4.5" stroke="#C7D2FE" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M8 21.2l8 4.5 8-4.5" stroke="#A5B4FC" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>' +
      '<span style="' + (whiteWordmark ? 'color:#fff' : '') + '">Strata</span>' +
      '</span>'
    );
  }

  /* ---------------- Helpers ---------------- */
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function initials(name) {
    var parts = String(name || '?').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function greeting(name) {
    var h = new Date().getHours();
    var first = String(name || 'there').trim().split(/\s+/)[0];
    if (h < 12) return 'Good morning, ' + first;
    if (h < 17) return 'Good afternoon, ' + first;
    return 'Good evening, ' + first;
  }

  function formatDate(val) {
    if (!val) return 'Not set';
    var d = new Date(val + (String(val).length === 10 ? 'T00:00:00' : ''));
    if (isNaN(d.getTime())) return '—';
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(d);
  }

  function relTime(val) {
    if (!val) return '—';
    var diff = Math.round((new Date(val).getTime() - Date.now()) / 1000);
    var abs = Math.abs(diff);
    if (abs < 60) return 'just now';
    if (abs < 3600) return Math.round(abs / 60) + 'm ago';
    if (abs < 86400) return Math.round(abs / 3600) + 'h ago';
    if (abs < 2592000) return Math.round(abs / 86400) + 'd ago';
    return formatDate(val);
  }

  function dueMeta(dueDate, status) {
    if (!dueDate) return { label: 'No date', cls: '' };
    if (status === 'Completed') return { label: formatDate(dueDate), cls: '' };
    var now = new Date();
    var start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var target = new Date(dueDate + (String(dueDate).length === 10 ? 'T00:00:00' : '')).getTime();
    var days = Math.round((target - start) / 86400000);
    if (days < 0) return { label: Math.abs(days) + 'd overdue', cls: 'overdue' };
    if (days === 0) return { label: 'Due today', cls: 'soon' };
    if (days === 1) return { label: 'Due tomorrow', cls: 'soon' };
    if (days <= 7) return { label: 'Due in ' + days + 'd', cls: 'soon' };
    return { label: formatDate(dueDate), cls: '' };
  }

  function statusClass(s) {
    return 'badge-' + String(s || 'Planning').toLowerCase().replace(/\s+/g, '-');
  }

  function priorityClass(p) {
    return 'badge-' + String(p || 'Medium').toLowerCase();
  }

  function statusChartColor(s) {
    var map = { Planning: '#94a3b8', 'In Progress': '#6366f1', 'In Review': '#f59e0b', Completed: '#10b981', 'On Hold': '#f43f5e' };
    return map[s] || '#6366f1';
  }

  function priorityChartColor(p) {
    var map = { Low: '#94a3b8', Medium: '#0ea5e9', High: '#f97316', Urgent: '#e11d48' };
    return map[p] || '#6366f1';
  }

  function pwStrength(pw) {
    var val = String(pw || '');
    var checks = {
      length: val.length >= 8,
      letter: /[A-Za-z]/.test(val),
      number: /[0-9]/.test(val),
      bonus: val.length >= 12 && /[^A-Za-z0-9]/.test(val),
    };
    var score = (checks.length ? 1 : 0) + (checks.letter ? 1 : 0) + (checks.number ? 1 : 0) + (checks.bonus ? 1 : 0);
    return { score: score, checks: checks };
  }

  /* ---------------- Theme ---------------- */
  function getThemePref() {
    try { return localStorage.getItem(Store.THEME_KEY) || 'light'; } catch (e) { return 'light'; }
  }

  function isDarkActive() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  function setTheme(pref) {
    try { localStorage.setItem(Store.THEME_KEY, pref); } catch (e) {}
    var dark = pref === 'dark' || (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }

  function toggleTheme() {
    setTheme(isDarkActive() ? 'light' : 'dark');
    render();
  }

  /* ---------------- Toasts ---------------- */
  function toast(message, variant) {
    var kind = variant || 'info';
    var el = document.createElement('div');
    el.className = 'toast ' + kind;
    var color = kind === 'success' ? 'var(--emerald)' : kind === 'error' ? 'var(--rose)' : kind === 'warning' ? 'var(--amber)' : 'var(--brand)';
    el.innerHTML =
      '<span style="color:' + color + ';display:flex;margin-top:1px">' +
      (kind === 'success' ? ICONS.check : ICONS.alert) +
      '</span>' +
      '<span style="flex:1">' + esc(message) + '</span>' +
      '<button type="button" class="icon-btn" style="width:24px;height:24px" aria-label="Dismiss">' + ICONS.close + '</button>';
    el.querySelector('button').onclick = function () { el.remove(); };
    toastRoot.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.remove(); }, kind === 'error' ? 5000 : 3500);
  }

  /* ---------------- Routing ---------------- */
  function navigate(hash) {
    window.location.hash = hash;
  }

  function parseRoute() {
    var raw = (window.location.hash || '').replace(/^#\/?/, '');
    if (!raw) return { name: 'landing', param: null };
    if (raw.startsWith('projects/')) return { name: 'detail', param: raw.slice(9) };
    if (raw.startsWith('reset/')) return { name: 'reset', param: raw.slice(6) };
    if (['landing', 'login', 'register', 'forgot', 'dashboard', 'projects', 'settings'].includes(raw)) {
      return { name: raw, param: null };
    }
    return { name: 'landing', param: null };
  }

  function syncRoute() {
    var parsed = parseRoute();
    var user = Store.getCurrentUser();
    var privateRoutes = ['dashboard', 'projects', 'detail', 'settings'];
    var authOnlyRoutes = ['login', 'register', 'forgot', 'reset'];

    if (privateRoutes.includes(parsed.name) && !user) {
      state.route = 'login';
      state.routeParam = null;
      history.replaceState(null, '', '#/login');
    } else if (authOnlyRoutes.includes(parsed.name) && user) {
      state.route = 'dashboard';
      state.routeParam = null;
      history.replaceState(null, '', '#/dashboard');
    } else {
      state.route = parsed.name;
      state.routeParam = parsed.param;
      if (user && user.preferences && state.route === 'projects' && !state._viewInitialized) {
        state.viewMode = user.preferences.defaultView || 'table';
        state._viewInitialized = true;
      }
    }
    render();
  }

  /* ---------------- Views: Landing ---------------- */
  function renderLanding(user) {
    var themeBtn =
      '<button type="button" class="icon-btn icon-btn-bordered" data-action="toggle-theme" aria-label="Toggle theme">' +
      (isDarkActive() ? ICONS.sun : ICONS.moon) +
      '</button>';

    var navRight = user
      ? themeBtn + '<a href="#/dashboard" class="btn btn-primary btn-sm">Go to Dashboard ' + ICONS.arrowRight + '</a>'
      : themeBtn +
        '<a href="#/login" class="btn btn-ghost btn-sm">Sign in</a>' +
        '<a href="#/register" class="btn btn-primary btn-sm">Get started</a>';

    return (
      '<header class="landing-nav"><div class="container landing-nav-inner">' +
      '<a href="#/landing">' + logoHtml(false) + '</a>' +
      '<div style="display:flex;align-items:center;gap:8px">' + navRight + '</div>' +
      '</div></header>' +
      '<section class="hero"><div class="container">' +
      '<div class="hero-inner">' +
      '<span class="pill">' + ICONS.sparkle + ' Standalone HTML, CSS &amp; JavaScript</span>' +
      '<h1>Plan, track, and ship your work with <span class="gradient-text">clarity.</span></h1>' +
      '<p>Strata is a flagship SaaS-style workspace you can download and run instantly in any browser — no server installation needed. Register multiple accounts, manage projects, track milestones, and visualize stats locally.</p>' +
      '<div class="hero-actions">' +
      '<a href="' + (user ? '#/dashboard' : '#/register') + '" class="btn btn-primary btn-lg">' +
      (user ? 'Open your workspace' : 'Create free account') + ' ' + ICONS.arrowRight + '</a>' +
      '<a href="#/login" class="btn btn-secondary btn-lg">Sign in</a>' +
      '</div>' +
      '<div class="hero-checks">' +
      '<span>' + ICONS.check + ' Salted Password Hashing</span>' +
      '<span>' + ICONS.check + ' Multi-User Isolation</span>' +
      '<span>' + ICONS.check + ' Light &amp; Dark Themes</span>' +
      '<span>' + ICONS.check + ' Zero Dependencies</span>' +
      '</div></div>' +
      '<div class="preview-shell"><div class="preview-inner">' +
      '<div class="preview-bar"><span class="win-dot" style="background:#fb7185"></span><span class="win-dot" style="background:#fbbf24"></span><span class="win-dot" style="background:#34d399"></span><span class="preview-url">strata.local/dashboard</span></div>' +
      '<div class="preview-grid">' +
      '<div class="preview-stat"><small>Total Projects</small><strong class="tabular">12</strong></div>' +
      '<div class="preview-stat"><small>In Progress</small><strong class="tabular">5</strong></div>' +
      '<div class="preview-stat"><small>Completed</small><strong class="tabular">4</strong></div>' +
      '<div class="preview-stat"><small>Due This Week</small><strong class="tabular">2</strong></div>' +
      '</div>' +
      '<div class="preview-rows">' +
      '<div class="preview-row"><span>Q1 Product Roadmap Launch</span><span class="badge badge-in-progress"><span class="badge-dot"></span>In Progress • 67%</span></div>' +
      '<div class="preview-row"><span>Design System Token Refresh</span><span class="badge badge-in-review"><span class="badge-dot"></span>In Review • 75%</span></div>' +
      '<div class="preview-row"><span>Performance &amp; Caching Audit</span><span class="badge badge-planning"><span class="badge-dot"></span>Planning • 33%</span></div>' +
      '</div></div></div>' +
      '</div></section>' +
      '<section class="features-section"><div class="container">' +
      '<div class="section-head"><h2>Everything in one clean download</h2><p>Pure HTML, CSS, and JavaScript engineered like a modern SaaS product.</p></div>' +
      '<div class="features-grid">' +
      '<div class="feature-card"><div class="feature-icon">' + ICONS.lock + '</div><h3>Multi-User Auth</h3><p>Register, log in, log out, and recover passwords using salted PBKDF2-SHA256 hashing via the Web Crypto API.</p></div>' +
      '<div class="feature-card"><div class="feature-icon">' + ICONS.folder + '</div><h3>Full Project CRUD</h3><p>Create, edit, pin, filter, sort, search, and delete projects with milestone checklists and progress tracking.</p></div>' +
      '<div class="feature-card"><div class="feature-icon">' + ICONS.chart + '</div><h3>Live Analytics</h3><p>Real-time KPI cards, status bar charts, priority breakdowns, and upcoming deadline tracking.</p></div>' +
      '<div class="feature-card"><div class="feature-icon">' + ICONS.shield + '</div><h3>Private Isolation</h3><p>Every record is scoped strictly to the signed-in user ID inside persistent browser localStorage.</p></div>' +
      '</div></div></section>' +
      '<footer class="landing-footer"><div class="container landing-footer-inner">' +
      logoHtml(false) +
      '<span>Pure HTML • CSS • JavaScript • Works offline directly from index.html</span>' +
      '</div></footer>'
    );
  }

  /* ---------------- Views: Auth ---------------- */
  function renderAuthShell(title, subtitle, bodyHtml, footerHtml) {
    return (
      '<div class="auth-shell">' +
      '<aside class="auth-brand">' +
      '<div class="auth-brand-content"><a href="#/landing">' + logoHtml(true) + '</a></div>' +
      '<div class="auth-brand-content">' +
      '<span class="pill" style="background:rgba(99,102,241,.2);color:#c7d2fe">' + ICONS.check + ' Standalone Edition</span>' +
      '<h2>Your personal command center for shipping great work.</h2>' +
      '<p>Organize projects, manage milestones, filter priorities, and monitor progress with zero installation required.</p>' +
      '<div class="auth-highlight"><div>' + ICONS.shield + '</div><div><strong>Isolated user accounts</strong><span>Each registered account sees only its own saved projects.</span></div></div>' +
      '<div class="auth-highlight"><div>' + ICONS.lock + '</div><div><strong>Client-side salted hashing</strong><span>Passwords are never stored in plain text (PBKDF2-SHA256).</span></div></div>' +
      '</div>' +
      '<div class="auth-brand-content" style="font-size:12px;color:#64748b">© ' + new Date().getFullYear() + ' Strata Workspace</div>' +
      '</aside>' +
      '<main class="auth-main">' +
      '<div class="auth-topbar"><a href="#/landing" class="mobile-only">' + logoHtml(false) + '</a>' +
      '<button type="button" class="icon-btn icon-btn-bordered" style="margin-left:auto" data-action="toggle-theme" aria-label="Toggle theme">' +
      (isDarkActive() ? ICONS.sun : ICONS.moon) + '</button></div>' +
      '<div class="auth-form-wrap">' +
      '<div class="auth-heading"><h1>' + esc(title) + '</h1><p>' + esc(subtitle) + '</p></div>' +
      '<div class="card card-pad">' + bodyHtml + '</div>' +
      '<div class="auth-footer">' + footerHtml + '</div>' +
      '</div>' +
      '<p style="text-align:center;font-size:12px;color:var(--text-faint);margin:0">Data persists locally in this browser via localStorage.</p>' +
      '</main></div>'
    );
  }

  function renderLogin() {
    var body =
      '<form id="login-form" class="auth-form" novalidate>' +
      '<div id="login-error" class="alert alert-error hidden"></div>' +
      '<div class="field"><label for="login-email">Email address</label><input id="login-email" class="input" type="email" placeholder="you@example.com" required autocomplete="email" /></div>' +
      '<div class="field"><div class="field-row-label"><label for="login-password">Password</label><a href="#/forgot" class="auth-link" style="font-size:12px">Forgot password?</a></div>' +
      '<input id="login-password" class="input" type="password" placeholder="Enter your password" required autocomplete="current-password" /></div>' +
      '<button type="submit" class="btn btn-primary btn-lg btn-block">Sign in</button>' +
      '<div class="storage-banner">Tip: This standalone HTML/CSS/JS version stores accounts securely in your browser. Create an account to get started.</div>' +
      '</form>';
    return renderAuthShell(
      'Welcome back',
      'Sign in to access your private workspace.',
      body,
      'Don\'t have an account? <a href="#/register" class="auth-link">Create one</a>'
    );
  }

  function renderRegister() {
    var body =
      '<form id="register-form" class="auth-form" novalidate>' +
      '<div id="register-error" class="alert alert-error hidden"></div>' +
      '<div class="field"><label for="reg-name">Full name</label><input id="reg-name" class="input" type="text" placeholder="Maya Lin" required autocomplete="name" /></div>' +
      '<div class="field"><label for="reg-email">Email address</label><input id="reg-email" class="input" type="email" placeholder="maya@example.com" required autocomplete="email" /></div>' +
      '<div class="field"><label for="reg-password">Password</label><input id="reg-password" class="input" type="password" placeholder="8+ chars with letters & numbers" required autocomplete="new-password" />' +
      '<div id="pw-meter"></div></div>' +
      '<button type="submit" class="btn btn-primary btn-lg btn-block">Create account</button>' +
      '</form>';
    return renderAuthShell(
      'Create your account',
      'Start organizing projects in your own private workspace.',
      body,
      'Already have an account? <a href="#/login" class="auth-link">Sign in</a>'
    );
  }

  function renderForgot() {
    var body;
    if (state.forgotResult) {
      body =
        '<div class="auth-form">' +
        '<div class="alert alert-success">' + esc(state.forgotResult.message) + '</div>' +
        (state.forgotResult.previewToken
          ? '<div class="alert alert-warning"><div><strong>Local reset link ready:</strong><br><a href="#/reset/' +
            encodeURIComponent(state.forgotResult.previewToken) +
            '" class="auth-link">Open password reset screen →</a></div></div>'
          : '') +
        '<button type="button" class="btn btn-secondary btn-block" data-action="reset-forgot">Send another request</button>' +
        '</div>';
    } else {
      body =
        '<form id="forgot-form" class="auth-form" novalidate>' +
        '<div id="forgot-error" class="alert alert-error hidden"></div>' +
        '<div class="field"><label for="forgot-email">Email address</label><input id="forgot-email" class="input" type="email" placeholder="you@example.com" required /></div>' +
        '<button type="submit" class="btn btn-primary btn-lg btn-block">Generate reset link</button>' +
        '</form>';
    }
    return renderAuthShell(
      'Reset your password',
      'Enter your email address to generate a one-time reset link.',
      body,
      '<a href="#/login" class="auth-link">← Back to sign in</a>'
    );
  }

  function renderReset() {
    var body =
      '<form id="reset-form" class="auth-form" novalidate>' +
      '<div id="reset-error" class="alert alert-error hidden"></div>' +
      '<div class="field"><label for="reset-password">New password</label><input id="reset-password" class="input" type="password" placeholder="8+ chars with letters & numbers" required /></div>' +
      '<div class="field"><label for="reset-confirm">Confirm new password</label><input id="reset-confirm" class="input" type="password" placeholder="Re-enter password" required /></div>' +
      '<button type="submit" class="btn btn-primary btn-lg btn-block">Reset password</button>' +
      '</form>';
    return renderAuthShell(
      'Choose a new password',
      'Pick a strong password to regain access to your account.',
      body,
      '<a href="#/login" class="auth-link">← Back to sign in</a>'
    );
  }

  /* ---------------- Views: Authenticated App Shell ---------------- */
  function renderAppShell(user, title, subtitle, contentHtml) {
    var nav = [
      { route: 'dashboard', label: 'Overview', icon: ICONS.dashboard },
      { route: 'projects', label: 'Projects', icon: ICONS.folder },
      { route: 'settings', label: 'Settings', icon: ICONS.settings },
    ];

    var navHtml = nav
      .map(function (item) {
        var active = state.route === item.route || (item.route === 'projects' && state.route === 'detail');
        return (
          '<a href="#/' + item.route + '" class="nav-item' + (active ? ' active' : '') + '">' +
          item.icon + '<span>' + item.label + '</span></a>'
        );
      })
      .join('');

    return (
      '<div class="app-shell">' +
      (state.mobileMenuOpen ? '<div class="sidebar-backdrop" data-action="close-menu"></div>' : '') +
      '<aside class="sidebar' + (state.mobileMenuOpen ? ' open' : '') + '">' +
      '<div class="sidebar-head"><a href="#/dashboard">' + logoHtml(false) + '</a>' +
      '<button type="button" class="icon-btn mobile-only" data-action="close-menu" aria-label="Close menu">' + ICONS.close + '</button></div>' +
      '<div class="sidebar-cta"><button type="button" class="btn btn-primary btn-block" data-action="new-project">' + ICONS.plus + ' New Project</button></div>' +
      '<nav class="sidebar-nav"><span class="nav-section-label">Workspace</span>' + navHtml + '</nav>' +
      '<div class="sidebar-footer"><div class="user-chip">' +
      '<span class="avatar avatar-md" style="background:' + esc(user.avatarColor) + '">' + esc(initials(user.name)) + '</span>' +
      '<div class="user-chip-info"><div class="user-chip-name">' + esc(user.name) + '</div>' +
      '<div class="user-chip-sub">' + esc(user.jobTitle || user.email) + '</div></div>' +
      '<button type="button" class="icon-btn icon-btn-danger" data-action="logout" title="Sign out" aria-label="Sign out">' + ICONS.logout + '</button>' +
      '</div></div></aside>' +
      '<div class="app-main">' +
      '<header class="topbar">' +
      '<div class="topbar-left">' +
      '<button type="button" class="icon-btn mobile-only" data-action="open-menu" aria-label="Open menu">' + ICONS.menu + '</button>' +
      '<div><h1 class="topbar-title">' + esc(title) + '</h1><div class="topbar-sub">' + esc(subtitle) + '</div></div>' +
      '</div>' +
      '<div class="topbar-right">' +
      '<button type="button" class="cmd-trigger" data-action="open-cmd">' + ICONS.search +
      '<span class="cmd-trigger-text">Quick jump...</span><span class="kbd">Ctrl K</span></button>' +
      '<button type="button" class="icon-btn icon-btn-bordered" data-action="toggle-theme" aria-label="Toggle theme">' +
      (isDarkActive() ? ICONS.sun : ICONS.moon) + '</button>' +
      '</div></header>' +
      '<main class="page-content">' + contentHtml + '</main>' +
      '</div></div>'
    );
  }

  function renderProgressBar(value, md) {
    var v = Math.max(0, Math.min(100, Number(value) || 0));
    var cls = v >= 100 ? 'done' : v < 30 ? 'low' : '';
    return (
      '<div class="progress-wrap">' +
      '<div class="progress-track' + (md ? ' md' : '') + '"><div class="progress-fill ' + cls + '" style="width:' + v + '%"></div></div>' +
      '<span class="progress-label tabular">' + v + '%</span></div>'
    );
  }

  /* ---------------- Dashboard Page ---------------- */
  function renderDashboard(user) {
    var stats = Store.getStats();
    var s = stats.summary;

    var header =
      '<div class="page-header">' +
      '<div><h2>' + esc(greeting(user.name)) + '</h2>' +
      '<p>' + (s.total === 0
        ? 'Your private workspace is ready. Create a project to start tracking progress.'
        : 'You have ' + s.active + ' active ' + (s.active === 1 ? 'project' : 'projects') +
          (s.dueThisWeek > 0 ? ' and ' + s.dueThisWeek + ' due this week.' : '.')) + '</p></div>' +
      '<div class="header-actions">' +
      '<a href="#/projects" class="btn btn-secondary">View all projects ' + ICONS.arrowRight + '</a>' +
      '<button type="button" class="btn btn-primary" data-action="new-project">' + ICONS.plus + ' New project</button>' +
      '</div></div>';

    if (s.total === 0) {
      return renderAppShell(
        user,
        'Overview',
        'Your personal workspace pulse',
        header +
          '<div class="empty-state">' +
          '<div class="empty-icon">' + ICONS.sparkle + '</div>' +
          '<h3>Welcome to your Strata workspace</h3>' +
          '<p>Create your first project to unlock live status charts, deadline alerts, and milestone checklists.</p>' +
          '<div class="empty-actions">' +
          '<button type="button" class="btn btn-primary btn-lg" data-action="new-project">' + ICONS.plus + ' Create your first project</button>' +
          '<button type="button" class="btn btn-secondary btn-lg" data-action="seed-projects">' + ICONS.sparkle + ' Load starter templates</button>' +
          '</div></div>'
      );
    }

    var maxStatus = Math.max.apply(null, stats.byStatus.map(function (b) { return b.count; }).concat([1]));
    var barsHtml = stats.byStatus
      .map(function (b) {
        var h = b.count === 0 ? 4 : Math.max(14, Math.round((b.count / maxStatus) * 145));
        return (
          '<div class="bar-col"><span class="bar-value tabular">' + b.count + '</span>' +
          '<div class="bar-rect" title="' + esc(b.status) + ': ' + b.count + '" style="height:' + h + 'px;background:' + statusChartColor(b.status) + '"></div></div>'
        );
      })
      .join('');
    var barLabelsHtml = stats.byStatus
      .map(function (b) { return '<span>' + esc(b.status) + '</span>'; })
      .join('');

    var priorityHtml = stats.byPriority
      .map(function (p) {
        var pct = s.total > 0 ? Math.round((p.count / s.total) * 100) : 0;
        var color = priorityChartColor(p.priority);
        return (
          '<div><div class="priority-row-head"><span class="priority-row-name">' +
          '<span class="badge-dot" style="width:9px;height:9px;background:' + color + '"></span>' +
          esc(p.priority) + '</span><span class="tabular" style="color:var(--text-muted);font-size:12px">' +
          p.count + ' (' + pct + '%)</span></div>' +
          '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%;background:' + color + '"></div></div></div>'
        );
      })
      .join('');

    var recentHtml = stats.recent
      .map(function (p) {
        return (
          '<a href="#/projects/' + esc(p.id) + '" class="list-item">' +
          '<div class="list-item-main"><div class="list-item-title">' +
          (p.isPinned ? '<span style="color:var(--amber);display:flex">' + ICONS.pinFill + '</span>' : '') +
          '<span>' + esc(p.title) + '</span></div>' +
          '<div class="list-item-meta">' + esc(p.category) + ' • ' + relTime(p.updatedAt) + '</div></div>' +
          '<span class="badge ' + statusClass(p.status) + '"><span class="badge-dot"></span>' + esc(p.status) + '</span></a>'
        );
      })
      .join('');

    var upcomingHtml = stats.upcoming.length
      ? stats.upcoming
          .map(function (p) {
            var d = dueMeta(p.dueDate, p.status);
            return (
              '<a href="#/projects/' + esc(p.id) + '" class="list-item">' +
              '<div class="list-item-main"><div class="list-item-title">' + esc(p.title) + '</div>' +
              '<div class="list-item-meta"><span class="badge ' + priorityClass(p.priority) + '"><span class="badge-dot"></span>' + esc(p.priority) + '</span> • ' + p.progress + '% done</div></div>' +
              '<span class="due-text ' + d.cls + '">' + ICONS.calendar + ' ' + esc(d.label) + '</span></a>'
            );
          })
          .join('')
      : '<p style="color:var(--text-muted);font-size:13px;margin:0">No upcoming deadlines scheduled.</p>';

    var content =
      header +
      '<div class="stats-grid">' +
      '<div class="card stat-card"><div class="stat-top"><span class="stat-label">Total Projects</span><div class="stat-icon brand">' + ICONS.folder + '</div></div><div class="stat-value tabular">' + s.total + '</div><div class="stat-sub">' + s.pinned + ' pinned • ' + s.avgProgress + '% avg progress</div></div>' +
      '<div class="card stat-card"><div class="stat-top"><span class="stat-label">Active Work</span><div class="stat-icon sky">' + ICONS.flame + '</div></div><div class="stat-value tabular">' + s.active + '</div><div class="stat-sub">' + s.inProgress + ' in progress • ' + s.inReview + ' in review</div></div>' +
      '<div class="card stat-card"><div class="stat-top"><span class="stat-label">Completed</span><div class="stat-icon emerald">' + ICONS.check + '</div></div><div class="stat-value tabular">' + s.completed + '</div><div class="stat-sub">' + s.completionRate + '% completion rate</div></div>' +
      '<div class="card stat-card"><div class="stat-top"><span class="stat-label">Attention Needed</span><div class="stat-icon ' + (s.overdue > 0 ? 'rose' : 'amber') + '">' + ICONS.alert + '</div></div><div class="stat-value tabular">' + (s.overdue > 0 ? s.overdue : s.highPriority) + '</div><div class="stat-sub">' + (s.overdue > 0 ? s.overdue + ' overdue • ' + s.highPriority + ' high priority' : s.dueThisWeek + ' due this week • ' + s.highPriority + ' high priority') + '</div></div>' +
      '</div>' +
      '<div class="charts-grid">' +
      '<div class="card card-pad"><div class="card-head"><div><h3 class="card-title">Projects by status</h3><p class="card-subtitle">Distribution across workflow stages</p></div></div>' +
      '<div class="bar-chart">' + barsHtml + '</div><div class="bar-labels">' + barLabelsHtml + '</div></div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3 class="card-title">Priority mix</h3><p class="card-subtitle">Current workload balance</p></div></div>' +
      '<div class="priority-list">' + priorityHtml + '</div></div>' +
      '</div>' +
      '<div class="lists-grid">' +
      '<div class="card card-pad"><div class="card-head"><div><h3 class="card-title">Recently updated</h3><p class="card-subtitle">Pick up where you left off</p></div><a href="#/projects" class="auth-link" style="font-size:12px">See all</a></div>' + recentHtml + '</div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3 class="card-title">Upcoming deadlines</h3><p class="card-subtitle">Ordered by target due date</p></div><a href="#/projects" class="auth-link" style="font-size:12px">Manage</a></div>' + upcomingHtml + '</div>' +
      '</div>';

    return renderAppShell(user, 'Overview', 'Your personal workspace pulse', content);
  }

  /* ---------------- Projects Page ---------------- */
  function renderProjects(user) {
    var f = state.filters;
    var parts = f.sort.split(':');
    var result = Store.listProjects({
      search: f.search,
      status: f.status,
      priority: f.priority,
      category: f.category,
      sortBy: parts[0],
      sortOrder: parts[1],
      page: f.page,
      limit: state.viewMode === 'grid' ? 9 : 12,
    });
    var items = result.projects;
    var pg = result.pagination;
    var hasFilters = Boolean(f.search) || f.status !== 'all' || f.priority !== 'all' || f.category !== 'all';

    var header =
      '<div class="page-header">' +
      '<div><h2>Projects</h2><p class="tabular">' + pg.total + ' ' + (pg.total === 1 ? 'record' : 'records') + ' in your private workspace</p></div>' +
      '<div class="header-actions">' +
      '<div class="view-toggle">' +
      '<button type="button" class="' + (state.viewMode === 'table' ? 'active' : '') + '" data-action="view-table" aria-label="Table view">' + ICONS.list + '</button>' +
      '<button type="button" class="' + (state.viewMode === 'grid' ? 'active' : '') + '" data-action="view-grid" aria-label="Grid view">' + ICONS.grid + '</button>' +
      '</div>' +
      '<button type="button" class="btn btn-primary" data-action="new-project">' + ICONS.plus + ' New project</button>' +
      '</div></div>';

    var toolbar =
      '<div class="card toolbar">' +
      '<div class="toolbar-search"><div class="input-wrap"><span class="input-icon">' + ICONS.search + '</span>' +
      '<input id="proj-search" class="input with-icon" type="search" placeholder="Search title, description, category, or tag..." value="' + esc(f.search) + '" /></div></div>' +
      '<div class="toolbar-filters">' +
      '<select id="filter-status" class="select" aria-label="Filter status"><option value="all">All statuses</option>' +
      Store.STATUSES.map(function (s) { return '<option value="' + s + '"' + (f.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
      '</select>' +
      '<select id="filter-priority" class="select" aria-label="Filter priority"><option value="all">All priorities</option>' +
      Store.PRIORITIES.map(function (p) { return '<option value="' + p + '"' + (f.priority === p ? ' selected' : '') + '>' + p + '</option>'; }).join('') +
      '</select>' +
      '<select id="filter-category" class="select" aria-label="Filter category"><option value="all">All categories</option>' +
      Store.CATEGORIES.map(function (c) { return '<option value="' + c + '"' + (f.category === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') +
      '</select>' +
      '<select id="filter-sort" class="select" aria-label="Sort projects">' +
      [
        ['updatedAt:desc', 'Recently updated'],
        ['createdAt:desc', 'Newest created'],
        ['createdAt:asc', 'Oldest created'],
        ['dueDate:asc', 'Due date (soonest)'],
        ['priorityWeight:desc', 'Priority (highest)'],
        ['progress:desc', 'Progress (highest)'],
        ['title:asc', 'Title (A → Z)'],
      ].map(function (o) { return '<option value="' + o[0] + '"' + (f.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
      '</select>' +
      (hasFilters ? '<button type="button" class="btn btn-ghost btn-sm" style="height:40px" data-action="reset-filters">Reset</button>' : '') +
      '</div></div>';

    var body = '';
    if (items.length === 0) {
      if (hasFilters) {
        body =
          '<div class="empty-state"><div class="empty-icon">' + ICONS.search + '</div>' +
          '<h3>No matching projects</h3><p>Try adjusting your search query or clearing active filters.</p>' +
          '<div class="empty-actions"><button type="button" class="btn btn-secondary" data-action="reset-filters">Clear all filters</button></div></div>';
      } else {
        body =
          '<div class="empty-state"><div class="empty-icon">' + ICONS.folder + '</div>' +
          '<h3>No projects yet</h3><p>Create your first project to track deadlines, progress, and milestones.</p>' +
          '<div class="empty-actions">' +
          '<button type="button" class="btn btn-primary" data-action="new-project">' + ICONS.plus + ' Create project</button>' +
          '<button type="button" class="btn btn-secondary" data-action="seed-projects">' + ICONS.sparkle + ' Load starter templates</button>' +
          '</div></div>';
      }
    } else if (state.viewMode === 'grid') {
      body =
        '<div class="projects-grid">' +
        items
          .map(function (p) {
            var d = dueMeta(p.dueDate, p.status);
            var tags = (p.tags || []).slice(0, 3).map(function (t) { return '<span class="tag-chip">#' + esc(t) + '</span>'; }).join('');
            return (
              '<article class="card project-card">' +
              '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px">' +
              '<div style="display:flex;flex-wrap:wrap;gap:6px">' +
              '<span class="badge ' + statusClass(p.status) + '"><span class="badge-dot"></span>' + esc(p.status) + '</span>' +
              '<span class="badge ' + priorityClass(p.priority) + '"><span class="badge-dot"></span>' + esc(p.priority) + '</span>' +
              '</div>' +
              '<button type="button" class="icon-btn' + (p.isPinned ? ' pinned' : '') + '" data-action="pin" data-id="' + esc(p.id) + '" aria-label="Pin project">' + (p.isPinned ? ICONS.pinFill : ICONS.pin) + '</button>' +
              '</div>' +
              '<a href="#/projects/' + esc(p.id) + '"><h3 class="project-card-title">' + esc(p.title) + '</h3>' +
              '<p class="project-card-desc">' + esc(p.description || 'No description added yet.') + '</p></a>' +
              renderProgressBar(p.progress, false) +
              (tags ? '<div style="display:flex;flex-wrap:wrap;gap:6px">' + tags + '</div>' : '') +
              '<div class="project-card-foot">' +
              '<span class="due-text ' + d.cls + '">' + ICONS.calendar + ' ' + esc(d.label) + '</span>' +
              '<div style="display:flex;gap:4px">' +
              '<button type="button" class="icon-btn" data-action="edit-project" data-id="' + esc(p.id) + '" aria-label="Edit">' + ICONS.edit + '</button>' +
              '<button type="button" class="icon-btn icon-btn-danger" data-action="delete-project" data-id="' + esc(p.id) + '" aria-label="Delete">' + ICONS.trash + '</button>' +
              '</div></div></article>'
            );
          })
          .join('') +
        '</div>';
    } else {
      var rows = items
        .map(function (p) {
          var d = dueMeta(p.dueDate, p.status);
          return (
            '<tr>' +
            '<td style="width:42px"><button type="button" class="icon-btn' + (p.isPinned ? ' pinned' : '') + '" data-action="pin" data-id="' + esc(p.id) + '" aria-label="Pin">' + (p.isPinned ? ICONS.pinFill : ICONS.pin) + '</button></td>' +
            '<td><a href="#/projects/' + esc(p.id) + '" class="proj-link-title">' + esc(p.title) + '</a>' +
            '<div style="display:flex;align-items:center;gap:8px"><span class="tag-chip">' + esc(p.category) + '</span>' +
            '<span style="font-size:12px;color:var(--text-faint)">Updated ' + relTime(p.updatedAt) + '</span></div></td>' +
            '<td><select class="inline-select" data-action="quick-status" data-id="' + esc(p.id) + '">' +
            Store.STATUSES.map(function (s) { return '<option value="' + s + '"' + (p.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
            '</select></td>' +
            '<td><span class="badge ' + priorityClass(p.priority) + '"><span class="badge-dot"></span>' + esc(p.priority) + '</span></td>' +
            '<td style="width:160px">' + renderProgressBar(p.progress, false) + '</td>' +
            '<td><span class="due-text ' + d.cls + '">' + ICONS.calendar + ' ' + esc(d.label) + '</span></td>' +
            '<td style="text-align:right;white-space:nowrap">' +
            '<button type="button" class="icon-btn" data-action="edit-project" data-id="' + esc(p.id) + '" aria-label="Edit">' + ICONS.edit + '</button>' +
            '<button type="button" class="icon-btn icon-btn-danger" data-action="delete-project" data-id="' + esc(p.id) + '" aria-label="Delete">' + ICONS.trash + '</button>' +
            '</td></tr>'
          );
        })
        .join('');

      body =
        '<div class="card"><div class="table-wrap"><table class="data-table">' +
        '<thead><tr><th></th><th>Project</th><th>Status</th><th>Priority</th><th>Progress</th><th>Due Date</th><th style="text-align:right">Actions</th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></div></div>';
    }

    var paginationHtml =
      pg.totalPages > 1
        ? '<div class="pagination"><span class="tabular">Page ' + pg.page + ' of ' + pg.totalPages + '</span>' +
          '<div style="display:flex;gap:8px">' +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="prev-page"' + (pg.page <= 1 ? ' disabled' : '') + '>Previous</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="next-page"' + (pg.page >= pg.totalPages ? ' disabled' : '') + '>Next</button>' +
          '</div></div>'
        : '';

    return renderAppShell(user, 'Projects', 'Create, filter, and manage records', header + toolbar + body + paginationHtml);
  }

  /* ---------------- Project Detail Page ---------------- */
  function renderProjectDetail(user) {
    var project;
    try {
      project = Store.getProjectById(state.routeParam);
    } catch (e) {
      toast('Project not found.', 'error');
      navigate('#/projects');
      return '';
    }

    var d = dueMeta(project.dueDate, project.status);
    var ms = project.milestones || [];
    var doneCount = ms.filter(function (m) { return m.completed; }).length;

    var content =
      '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:20px">' +
      '<a href="#/projects" class="btn btn-ghost btn-sm">' + ICONS.arrowLeft + ' Back to projects</a>' +
      '<div style="display:flex;gap:8px">' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="pin" data-id="' + esc(project.id) + '">' + (project.isPinned ? ICONS.pinFill : ICONS.pin) + ' ' + (project.isPinned ? 'Pinned' : 'Pin') + '</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="edit-project" data-id="' + esc(project.id) + '">' + ICONS.edit + ' Edit</button>' +
      '<button type="button" class="btn btn-danger-outline btn-sm" data-action="delete-project" data-id="' + esc(project.id) + '">' + ICONS.trash + ' Delete</button>' +
      '</div></div>' +
      '<div class="detail-grid">' +
      '<div style="display:flex;flex-direction:column;gap:20px">' +
      '<div class="card card-pad">' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
      '<span class="badge ' + statusClass(project.status) + '"><span class="badge-dot"></span>' + esc(project.status) + '</span>' +
      '<span class="badge ' + priorityClass(project.priority) + '"><span class="badge-dot"></span>' + esc(project.priority) + '</span>' +
      '<span class="tag-chip">' + esc(project.category) + '</span></div>' +
      '<h2 style="margin:14px 0 8px;font-size:26px;letter-spacing:-.02em">' + esc(project.title) + '</h2>' +
      '<p style="margin:0;color:var(--text-secondary);white-space:pre-wrap;line-height:1.65">' + esc(project.description || 'No description provided yet. Click Edit to add context.') + '</p>' +
      ((project.tags || []).length
        ? '<div style="margin-top:16px;display:flex;flex-wrap:wrap;gap:6px">' + project.tags.map(function (t) { return '<span class="tag-chip">#' + esc(t) + '</span>'; }).join('') + '</div>'
        : '') +
      '</div>' +
      '<div class="card card-pad">' +
      '<h3 class="card-title">Milestones</h3>' +
      '<p class="card-subtitle tabular">' + doneCount + ' of ' + ms.length + ' completed — progress updates automatically</p>' +
      '<form id="milestone-form" style="display:flex;gap:8px;margin-top:14px">' +
      '<input id="milestone-input" class="input" type="text" placeholder="Add a milestone or action item..." maxlength="160" />' +
      '<button type="submit" class="btn btn-primary">' + ICONS.plus + ' Add</button></form>' +
      (ms.length === 0
        ? '<p style="text-align:center;color:var(--text-muted);padding:24px 0 8px;margin:0">No milestones yet. Add one above to break this project down.</p>'
        : '<ul class="milestone-list">' +
          ms.map(function (m) {
            return (
              '<li class="milestone-item">' +
              '<button type="button" class="icon-btn" style="color:' + (m.completed ? 'var(--emerald)' : 'var(--text-faint)') + '" data-action="toggle-ms" data-pid="' + esc(project.id) + '" data-mid="' + esc(m.id) + '" aria-label="Toggle milestone">' +
              (m.completed ? ICONS.check : ICONS.circle) + '</button>' +
              '<span class="milestone-text' + (m.completed ? ' done' : '') + '">' + esc(m.title) + '</span>' +
              '<button type="button" class="icon-btn icon-btn-danger" data-action="delete-ms" data-pid="' + esc(project.id) + '" data-mid="' + esc(m.id) + '" aria-label="Delete milestone">' + ICONS.trash + '</button>' +
              '</li>'
            );
          }).join('') +
          '</ul>') +
      '</div></div>' +
      '<aside class="card card-pad" style="display:flex;flex-direction:column;gap:16px">' +
      '<span class="nav-section-label" style="padding:0">Project Details</span>' +
      '<div class="field"><label for="detail-status">Status</label>' +
      '<select id="detail-status" class="select" data-action="quick-status" data-id="' + esc(project.id) + '">' +
      Store.STATUSES.map(function (s) { return '<option value="' + s + '"' + (project.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
      '</select></div>' +
      '<div><div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-muted);margin-bottom:6px"><span>Completion</span><strong class="tabular" style="color:var(--text)">' + project.progress + '%</strong></div>' +
      renderProgressBar(project.progress, true) + '</div>' +
      '<dl style="margin:0">' +
      '<div class="meta-row"><dt>Due date</dt><dd class="due-text ' + d.cls + '">' + esc(project.dueDate ? formatDate(project.dueDate) : 'Not set') + '</dd></div>' +
      '<div class="meta-row"><dt>Created</dt><dd>' + esc(formatDate(project.createdAt)) + '</dd></div>' +
      '<div class="meta-row"><dt>Last updated</dt><dd>' + esc(relTime(project.updatedAt)) + '</dd></div>' +
      '</dl></aside></div>';

    return renderAppShell(user, 'Project Details', 'Milestones, notes & status', content);
  }

  /* ---------------- Settings Page ---------------- */
  function renderSettings(user) {
    var tabs = [
      { id: 'profile', label: 'Profile', icon: ICONS.user },
      { id: 'security', label: 'Security', icon: ICONS.lock },
      { id: 'preferences', label: 'Preferences', icon: ICONS.sun },
      { id: 'data', label: 'Data & Danger Zone', icon: ICONS.alert },
    ];

    var tabsHtml = tabs
      .map(function (t) {
        return '<button type="button" class="tab-btn' + (state.settingsTab === t.id ? ' active' : '') + '" data-action="set-tab" data-tab="' + t.id + '">' + t.icon + ' ' + t.label + '</button>';
      })
      .join('');

    var body = '';
    if (state.settingsTab === 'profile') {
      body =
        '<form id="profile-form" class="card card-pad" style="max-width:680px;display:flex;flex-direction:column;gap:18px">' +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:20px">' +
        '<span class="avatar avatar-xl" id="profile-avatar-preview" style="background:' + esc(user.avatarColor) + '">' + esc(initials(user.name)) + '</span>' +
        '<div><div style="font-weight:600;margin-bottom:8px">Avatar accent</div>' +
        '<div class="color-swatches">' +
        Store.AVATAR_COLORS.map(function (hex) {
          return '<button type="button" class="swatch' + (user.avatarColor === hex ? ' active' : '') + '" data-action="pick-color" data-color="' + hex + '" style="background:' + hex + '" aria-label="Color ' + hex + '"></button>';
        }).join('') +
        '</div></div></div>' +
        '<div class="form-grid-2">' +
        '<div class="field"><label for="prof-name">Full name</label><input id="prof-name" class="input" value="' + esc(user.name) + '" required /></div>' +
        '<div class="field"><label for="prof-email">Email address</label><input id="prof-email" class="input" value="' + esc(user.email) + '" disabled /><span class="field-hint">Used for sign in</span></div>' +
        '</div>' +
        '<div class="field"><label for="prof-title">Role / Job title</label><input id="prof-title" class="input" placeholder="e.g., Full-Stack Developer" value="' + esc(user.jobTitle) + '" /></div>' +
        '<div class="field"><label for="prof-bio">Bio</label><textarea id="prof-bio" class="textarea" placeholder="A short note about what you are working on...">' + esc(user.bio) + '</textarea></div>' +
        '<input type="hidden" id="prof-color" value="' + esc(user.avatarColor) + '" />' +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;border-top:1px solid var(--border);padding-top:14px">' +
        '<span style="font-size:12px;color:var(--text-faint)">Member since ' + esc(formatDate(user.createdAt)) + '</span>' +
        '<button type="submit" class="btn btn-primary">Save profile</button></div></form>';
    } else if (state.settingsTab === 'security') {
      body =
        '<div style="max-width:680px;display:flex;flex-direction:column;gap:18px">' +
        '<form id="password-form" class="card card-pad" style="display:flex;flex-direction:column;gap:16px">' +
        '<div><h3 class="card-title">Change password</h3><p class="card-subtitle">Revokes older active session tokens immediately.</p></div>' +
        '<div id="pw-error" class="alert alert-error hidden"></div>' +
        '<div class="field"><label for="pw-cur">Current password</label><input id="pw-cur" class="input" type="password" required /></div>' +
        '<div class="form-grid-2">' +
        '<div class="field"><label for="pw-new">New password</label><input id="pw-new" class="input" type="password" placeholder="8+ chars, letter & number" required /></div>' +
        '<div class="field"><label for="pw-conf">Confirm new password</label><input id="pw-conf" class="input" type="password" required /></div>' +
        '</div>' +
        '<div style="display:flex;justify-content:flex-end"><button type="submit" class="btn btn-primary">Update password</button></div></form>' +
        '<div class="card card-pad" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">' +
        '<div><h3 class="card-title">Invalidate sessions</h3><p class="card-subtitle">Rotate your session token and sign out.</p></div>' +
        '<button type="button" class="btn btn-secondary" data-action="logout-all">' + ICONS.logout + ' Sign out all</button></div></div>';
    } else if (state.settingsTab === 'preferences') {
      var curTheme = getThemePref();
      body =
        '<form id="prefs-form" class="card card-pad" style="max-width:680px;display:flex;flex-direction:column;gap:20px">' +
        '<div><span class="field-label" style="display:block;margin-bottom:10px">Appearance</span>' +
        '<div class="theme-cards">' +
        [
          ['light', 'Light', ICONS.sun],
          ['dark', 'Dark', ICONS.moon],
          ['system', 'System', ICONS.monitor],
        ].map(function (o) {
          return '<button type="button" class="theme-card' + (curTheme === o[0] ? ' active' : '') + '" data-action="set-theme" data-theme="' + o[0] + '">' + o[2] + '<span>' + o[1] + '</span></button>';
        }).join('') +
        '</div></div>' +
        '<div class="form-grid-2">' +
        '<div class="field"><label for="pref-view">Default projects view</label><select id="pref-view" class="select">' +
        '<option value="table"' + (user.preferences.defaultView === 'table' ? ' selected' : '') + '>Table view</option>' +
        '<option value="grid"' + (user.preferences.defaultView === 'grid' ? ' selected' : '') + '>Card grid view</option>' +
        '</select></div>' +
        '<div class="field"><label for="pref-tz">Timezone</label><select id="pref-tz" class="select">' +
        ['UTC', 'Asia/Kolkata', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Europe/Berlin', 'Asia/Singapore', 'Asia/Tokyo']
          .map(function (tz) { return '<option value="' + tz + '"' + (user.preferences.timezone === tz ? ' selected' : '') + '>' + tz + '</option>'; }).join('') +
        '</select></div></div>' +
        '<div style="display:flex;justify-content:flex-end;border-top:1px solid var(--border);padding-top:14px">' +
        '<button type="submit" class="btn btn-primary">Save preferences</button></div></form>';
    } else {
      body =
        '<div style="max-width:680px;display:flex;flex-direction:column;gap:18px">' +
        '<div class="card card-pad" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">' +
        '<div><h3 class="card-title">Export workspace data</h3><p class="card-subtitle">Download your profile and saved projects as JSON.</p></div>' +
        '<button type="button" class="btn btn-secondary" data-action="export-data">' + ICONS.download + ' Export JSON</button></div>' +
        '<div class="danger-zone"><h3 style="margin:0;color:var(--rose);font-size:16px">Delete account</h3>' +
        '<p style="margin:6px 0 14px;color:var(--rose);font-size:13px;opacity:.9">Permanently removes your account and every project saved for it in this browser.</p>' +
        '<button type="button" class="btn btn-danger btn-sm" data-action="open-delete-account">' + ICONS.trash + ' Delete my account</button></div>' +
        '<div class="storage-banner">Storage notice: This standalone HTML/CSS/JS edition stores all accounts and projects locally in your browser\'s <code>localStorage</code>. For cloud MongoDB persistence across devices, use the companion React + Express + MongoDB project in <code>strata/</code>.</div></div>';
    }

    return renderAppShell(
      user,
      'Settings',
      'Profile, security & preferences',
      '<div class="page-header"><div><h2>Settings</h2><p>Manage your account profile, security, and workspace defaults.</p></div></div>' +
        '<div class="tabs">' + tabsHtml + '</div>' + body
    );
  }

  /* ---------------- Modals ---------------- */
  function closeModal() {
    modalRoot.innerHTML = '';
  }

  function openProjectModal(projectId) {
    var existing = projectId ? Store.getProjectById(projectId) : null;
    var tags = existing ? (existing.tags || []).slice() : [];
    var isPinned = existing ? Boolean(existing.isPinned) : false;

    function renderTags() {
      var box = modalRoot.querySelector('#pm-tags-list');
      if (!box) return;
      box.innerHTML = tags
        .map(function (t) {
          return '<span class="tag-chip tag-chip-brand">#' + esc(t) +
            '<button type="button" data-rm-tag="' + esc(t) + '" aria-label="Remove tag">' + ICONS.close + '</button></span>';
        })
        .join('');
    }

    modalRoot.innerHTML =
      '<div class="modal-backdrop" data-close-backdrop="1">' +
      '<div class="modal lg" role="dialog" aria-modal="true">' +
      '<div class="modal-head"><div><h3>' + (existing ? 'Edit project' : 'Create new project') + '</h3>' +
      '<p>' + (existing ? 'Update details, status, or target date.' : 'Organize a new initiative in your workspace.') + '</p></div>' +
      '<button type="button" class="icon-btn" data-close-modal="1">' + ICONS.close + '</button></div>' +
      '<form id="project-modal-form">' +
      '<div class="modal-body" style="display:flex;flex-direction:column;gap:16px">' +
      '<div id="pm-error" class="alert alert-error hidden"></div>' +
      '<div style="display:flex;gap:10px;align-items:flex-end">' +
      '<div class="field" style="flex:1"><label for="pm-title">Project title</label><input id="pm-title" class="input" maxlength="120" value="' + esc(existing ? existing.title : '') + '" placeholder="e.g., Website Redesign v2" required /></div>' +
      '<button type="button" id="pm-pin-btn" class="icon-btn icon-btn-bordered' + (isPinned ? ' pinned' : '') + '" style="width:40px;height:40px" title="Pin project">' + (isPinned ? ICONS.pinFill : ICONS.pin) + '</button>' +
      '</div>' +
      '<div class="field"><label for="pm-desc">Description</label><textarea id="pm-desc" class="textarea" maxlength="2000" placeholder="Outline goals, scope, or notes...">' + esc(existing ? existing.description : '') + '</textarea></div>' +
      '<div class="form-grid-3">' +
      '<div class="field"><label for="pm-cat">Category</label><select id="pm-cat" class="select">' + Store.CATEGORIES.map(function (c) { return '<option value="' + c + '"' + ((existing ? existing.category : 'Product') === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="pm-status">Status</label><select id="pm-status" class="select">' + Store.STATUSES.map(function (s) { return '<option value="' + s + '"' + ((existing ? existing.status : 'Planning') === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="pm-priority">Priority</label><select id="pm-priority" class="select">' + Store.PRIORITIES.map(function (p) { return '<option value="' + p + '"' + ((existing ? existing.priority : 'Medium') === p ? ' selected' : '') + '>' + p + '</option>'; }).join('') + '</select></div>' +
      '</div>' +
      '<div class="form-grid-2">' +
      '<div class="field"><label for="pm-due">Target due date</label><input id="pm-due" class="input" type="date" value="' + esc(existing && existing.dueDate ? existing.dueDate.slice(0, 10) : '') + '" /></div>' +
      '<div class="field"><div class="field-row-label"><label for="pm-progress">Progress</label><strong id="pm-prog-val" class="tabular" style="font-size:12px;color:var(--brand)">' + (existing ? existing.progress : 0) + '%</strong></div>' +
      '<input id="pm-progress" type="range" min="0" max="100" step="5" value="' + (existing ? existing.progress : 0) + '" style="margin-top:10px;accent-color:var(--brand)" /></div>' +
      '</div>' +
      '<div class="field"><label>Tags (optional, up to 8)</label><div style="display:flex;gap:8px">' +
      '<input id="pm-tag-input" class="input" placeholder="Add tag and press Enter" maxlength="24" />' +
      '<button type="button" id="pm-add-tag" class="btn btn-secondary">Add</button></div>' +
      '<div id="pm-tags-list" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px"></div></div>' +
      '</div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-close-modal="1">Cancel</button>' +
      '<button type="submit" class="btn btn-primary">' + (existing ? 'Save changes' : 'Create project') + '</button></div>' +
      '</form></div></div>';

    renderTags();
    setTimeout(function () { var t = modalRoot.querySelector('#pm-title'); if (t) t.focus(); }, 20);

    var pinBtn = modalRoot.querySelector('#pm-pin-btn');
    pinBtn.onclick = function () {
      isPinned = !isPinned;
      pinBtn.classList.toggle('pinned', isPinned);
      pinBtn.innerHTML = isPinned ? ICONS.pinFill : ICONS.pin;
    };

    var progInput = modalRoot.querySelector('#pm-progress');
    var progVal = modalRoot.querySelector('#pm-prog-val');
    progInput.oninput = function () { progVal.textContent = progInput.value + '%'; };

    var statusSel = modalRoot.querySelector('#pm-status');
    statusSel.onchange = function () {
      if (statusSel.value === 'Completed') { progInput.value = 100; progVal.textContent = '100%'; }
    };

    function addTag() {
      var ti = modalRoot.querySelector('#pm-tag-input');
      var val = ti.value.trim().toLowerCase();
      if (!val || tags.includes(val)) { ti.value = ''; return; }
      if (tags.length >= 8) { toast('Maximum 8 tags allowed.', 'warning'); return; }
      tags.push(val);
      ti.value = '';
      renderTags();
    }

    modalRoot.querySelector('#pm-add-tag').onclick = addTag;
    modalRoot.querySelector('#pm-tag-input').onkeydown = function (e) {
      if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(); }
    };
    modalRoot.querySelector('#pm-tags-list').onclick = function (e) {
      var btn = e.target.closest('[data-rm-tag]');
      if (!btn) return;
      tags = tags.filter(function (t) { return t !== btn.getAttribute('data-rm-tag'); });
      renderTags();
    };

    modalRoot.querySelector('#project-modal-form').onsubmit = function (e) {
      e.preventDefault();
      var errEl = modalRoot.querySelector('#pm-error');
      errEl.classList.add('hidden');
      try {
        var payload = {
          title: modalRoot.querySelector('#pm-title').value,
          description: modalRoot.querySelector('#pm-desc').value,
          category: modalRoot.querySelector('#pm-cat').value,
          status: statusSel.value,
          priority: modalRoot.querySelector('#pm-priority').value,
          dueDate: modalRoot.querySelector('#pm-due').value || null,
          progress: Number(progInput.value),
          tags: tags,
          isPinned: isPinned,
        };
        if (existing) {
          Store.updateProject(existing.id, payload);
          toast('Project updated successfully.', 'success');
        } else {
          Store.createProject(payload);
          toast('Project created successfully.', 'success');
        }
        closeModal();
        render();
      } catch (err) {
        errEl.textContent = err.message || 'Could not save project.';
        errEl.classList.remove('hidden');
      }
    };
  }

  function openConfirmDelete(projectId) {
    var project = Store.getProjectById(projectId);
    modalRoot.innerHTML =
      '<div class="modal-backdrop" data-close-backdrop="1"><div class="modal sm" role="dialog" aria-modal="true">' +
      '<div class="modal-body" style="padding:24px">' +
      '<h3 style="margin:0 0 8px;font-size:17px">Delete project?</h3>' +
      '<p style="margin:0;color:var(--text-secondary);font-size:14px">Are you sure you want to permanently delete <strong>' + esc(project.title) + '</strong> and its milestones? This cannot be undone.</p>' +
      '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:22px">' +
      '<button type="button" class="btn btn-secondary" data-close-modal="1">Cancel</button>' +
      '<button type="button" class="btn btn-danger" id="confirm-del-btn">Delete project</button>' +
      '</div></div></div></div>';

    modalRoot.querySelector('#confirm-del-btn').onclick = function () {
      Store.deleteProject(projectId);
      closeModal();
      toast('"' + project.title + '" was deleted.', 'success');
      if (state.route === 'detail') navigate('#/projects');
      else render();
    };
  }

  function openDeleteAccountModal() {
    modalRoot.innerHTML =
      '<div class="modal-backdrop" data-close-backdrop="1"><div class="modal sm" role="dialog" aria-modal="true">' +
      '<div class="modal-head"><div><h3>Confirm account deletion</h3><p>Enter your password to permanently delete your account.</p></div>' +
      '<button type="button" class="icon-btn" data-close-modal="1">' + ICONS.close + '</button></div>' +
      '<form id="del-acc-form"><div class="modal-body" style="display:flex;flex-direction:column;gap:12px">' +
      '<div id="del-acc-err" class="alert alert-error hidden"></div>' +
      '<div class="field"><label for="del-acc-pw">Current password</label><input id="del-acc-pw" class="input" type="password" required /></div>' +
      '</div><div class="modal-foot"><button type="button" class="btn btn-secondary" data-close-modal="1">Cancel</button>' +
      '<button type="submit" class="btn btn-danger">Permanently delete</button></div></form></div></div>';

    modalRoot.querySelector('#del-acc-form').onsubmit = async function (e) {
      e.preventDefault();
      var errEl = modalRoot.querySelector('#del-acc-err');
      errEl.classList.add('hidden');
      try {
        await Store.deleteAccount(modalRoot.querySelector('#del-acc-pw').value);
        closeModal();
        toast('Account permanently deleted.', 'success');
        navigate('#/landing');
      } catch (err) {
        errEl.textContent = err.message;
        errEl.classList.remove('hidden');
      }
    };
  }

  function openCommandPalette() {
    var actions = [
      { id: 'new', label: 'Create new project', icon: ICONS.plus, run: function () { openProjectModal(null); } },
      { id: 'dash', label: 'Go to Overview', icon: ICONS.dashboard, run: function () { navigate('#/dashboard'); } },
      { id: 'proj', label: 'Go to Projects', icon: ICONS.folder, run: function () { navigate('#/projects'); } },
      { id: 'set', label: 'Go to Settings', icon: ICONS.settings, run: function () { navigate('#/settings'); } },
      { id: 'theme', label: isDarkActive() ? 'Switch to light mode' : 'Switch to dark mode', icon: isDarkActive() ? ICONS.sun : ICONS.moon, run: toggleTheme },
    ];

    modalRoot.innerHTML =
      '<div class="modal-backdrop top" data-close-backdrop="1"><div class="modal" role="dialog" aria-modal="true">' +
      '<div style="display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid var(--border)">' +
      ICONS.search + '<input id="cmd-input" style="flex:1;border:none;background:transparent;outline:none;font-size:14px" placeholder="Type a command or jump to a page..." />' +
      '<span class="kbd">ESC</span></div>' +
      '<div class="cmd-list" id="cmd-list"></div></div></div>';

    var input = modalRoot.querySelector('#cmd-input');
    var listEl = modalRoot.querySelector('#cmd-list');

    function drawList(q) {
      var filtered = actions.filter(function (a) { return a.label.toLowerCase().includes(q.toLowerCase()); });
      listEl.innerHTML = filtered.length
        ? filtered.map(function (a) {
            return '<button type="button" class="cmd-item" data-cmd="' + a.id + '"><span class="cmd-icon">' + a.icon + '</span><span style="font-weight:500">' + esc(a.label) + '</span></button>';
          }).join('')
        : '<p style="text-align:center;color:var(--text-muted);padding:16px;margin:0">No matching commands.</p>';
    }

    drawList('');
    setTimeout(function () { input.focus(); }, 20);
    input.oninput = function () { drawList(input.value.trim()); };
    listEl.onclick = function (e) {
      var btn = e.target.closest('[data-cmd]');
      if (!btn) return;
      var target = actions.find(function (a) { return a.id === btn.getAttribute('data-cmd'); });
      closeModal();
      if (target) target.run();
    };
  }

  /* ---------------- Main Render ---------------- */
  function render() {
    var user = Store.getCurrentUser();
    var html = '';
    if (state.route === 'landing') html = renderLanding(user);
    else if (state.route === 'login') html = renderLogin();
    else if (state.route === 'register') html = renderRegister();
    else if (state.route === 'forgot') html = renderForgot();
    else if (state.route === 'reset') html = renderReset();
    else if (state.route === 'dashboard') html = renderDashboard(user);
    else if (state.route === 'projects') html = renderProjects(user);
    else if (state.route === 'detail') html = renderProjectDetail(user);
    else if (state.route === 'settings') html = renderSettings(user);

    appEl.innerHTML = html;
    bindViewEvents();
  }

  /* ---------------- Form & Control Bindings ---------------- */
  function showFormError(selector, message) {
    var el = document.querySelector(selector);
    if (!el) return;
    el.textContent = message;
    el.classList.remove('hidden');
  }

  function bindViewEvents() {
    var loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.onsubmit = async function (e) {
        e.preventDefault();
        try {
          var user = await Store.login({
            email: document.getElementById('login-email').value,
            password: document.getElementById('login-password').value,
          });
          toast('Welcome back, ' + user.name.split(' ')[0] + '!', 'success');
          navigate('#/dashboard');
        } catch (err) {
          showFormError('#login-error', err.message || 'Invalid email or password.');
        }
      };
    }

    var regForm = document.getElementById('register-form');
    if (regForm) {
      var pwInput = document.getElementById('reg-password');
      var meter = document.getElementById('pw-meter');
      pwInput.oninput = function () {
        var val = pwInput.value;
        if (!val) { meter.innerHTML = ''; return; }
        var st = pwStrength(val);
        meter.innerHTML =
          '<div class="strength-bars">' +
          [1, 2, 3, 4].map(function (i) { return '<span class="strength-seg' + (st.score >= i ? ' s' + st.score : '') + '"></span>'; }).join('') +
          '</div><div class="strength-rules">' +
          '<span class="' + (st.checks.length ? 'ok' : '') + '">✓ 8+ chars</span>' +
          '<span class="' + (st.checks.letter ? 'ok' : '') + '">✓ Letter</span>' +
          '<span class="' + (st.checks.number ? 'ok' : '') + '">✓ Number</span></div>';
      };

      regForm.onsubmit = async function (e) {
        e.preventDefault();
        try {
          await Store.register({
            name: document.getElementById('reg-name').value,
            email: document.getElementById('reg-email').value,
            password: pwInput.value,
          });
          toast('Welcome to Strata! Your workspace is ready.', 'success');
          navigate('#/dashboard');
        } catch (err) {
          showFormError('#register-error', err.message || 'Could not create account.');
        }
      };
    }

    var forgotForm = document.getElementById('forgot-form');
    if (forgotForm) {
      forgotForm.onsubmit = async function (e) {
        e.preventDefault();
        try {
          state.forgotResult = await Store.createResetToken(document.getElementById('forgot-email').value);
          render();
        } catch (err) {
          showFormError('#forgot-error', err.message || 'Could not process request.');
        }
      };
    }

    var resetForm = document.getElementById('reset-form');
    if (resetForm) {
      resetForm.onsubmit = async function (e) {
        e.preventDefault();
        var p1 = document.getElementById('reset-password').value;
        var p2 = document.getElementById('reset-confirm').value;
        if (p1 !== p2) { showFormError('#reset-error', 'Passwords do not match.'); return; }
        try {
          await Store.resetPassword(state.routeParam, p1);
          state.forgotResult = null;
          toast('Password reset successfully. You are signed in.', 'success');
          navigate('#/dashboard');
        } catch (err) {
          showFormError('#reset-error', err.message || 'Could not reset password.');
        }
      };
    }

    var searchInput = document.getElementById('proj-search');
    if (searchInput) {
      searchInput.oninput = function () {
        clearTimeout(state.searchTimer);
        state.searchTimer = setTimeout(function () {
          state.filters.search = searchInput.value;
          state.filters.page = 1;
          render();
          var el = document.getElementById('proj-search');
          if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
        }, 220);
      };
    }

    ['status', 'priority', 'category', 'sort'].forEach(function (key) {
      var el = document.getElementById('filter-' + key);
      if (el) {
        el.onchange = function () {
          state.filters[key] = el.value;
          state.filters.page = 1;
          render();
        };
      }
    });

    var msForm = document.getElementById('milestone-form');
    if (msForm) {
      msForm.onsubmit = function (e) {
        e.preventDefault();
        var inp = document.getElementById('milestone-input');
        if (!inp.value.trim()) return;
        try {
          Store.addMilestone(state.routeParam, inp.value);
          toast('Milestone added.', 'success');
          render();
        } catch (err) {
          toast(err.message, 'error');
        }
      };
    }

    var profileForm = document.getElementById('profile-form');
    if (profileForm) {
      profileForm.onsubmit = function (e) {
        e.preventDefault();
        try {
          Store.updateProfile({
            name: document.getElementById('prof-name').value,
            jobTitle: document.getElementById('prof-title').value,
            bio: document.getElementById('prof-bio').value,
            avatarColor: document.getElementById('prof-color').value,
          });
          toast('Profile updated successfully.', 'success');
          render();
        } catch (err) {
          toast(err.message, 'error');
        }
      };
    }

    var pwForm = document.getElementById('password-form');
    if (pwForm) {
      pwForm.onsubmit = async function (e) {
        e.preventDefault();
        var cur = document.getElementById('pw-cur').value;
        var nw = document.getElementById('pw-new').value;
        var cf = document.getElementById('pw-conf').value;
        if (nw !== cf) { showFormError('#pw-error', 'Passwords do not match.'); return; }
        try {
          await Store.changePassword(cur, nw);
          toast('Password updated successfully.', 'success');
          render();
        } catch (err) {
          showFormError('#pw-error', err.message || 'Could not update password.');
        }
      };
    }

    var prefsForm = document.getElementById('prefs-form');
    if (prefsForm) {
      prefsForm.onsubmit = function (e) {
        e.preventDefault();
        var nextView = document.getElementById('pref-view').value;
        Store.updateProfile({
          preferences: {
            theme: getThemePref(),
            defaultView: nextView,
            timezone: document.getElementById('pref-tz').value,
          },
        });
        state.viewMode = nextView;
        toast('Workspace preferences saved.', 'success');
      };
    }
  }

  /* ---------------- Global Event Delegation ---------------- */
  document.addEventListener('click', function (e) {
    if (e.target.hasAttribute('data-close-backdrop') || e.target.closest('[data-close-modal]')) {
      closeModal();
      return;
    }

    var btn = e.target.closest('[data-action]');
    if (!btn) return;
    var action = btn.getAttribute('data-action');
    var id = btn.getAttribute('data-id');

    if (action === 'toggle-theme') toggleTheme();
    else if (action === 'set-theme') { setTheme(btn.getAttribute('data-theme')); render(); }
    else if (action === 'open-menu') { state.mobileMenuOpen = true; render(); }
    else if (action === 'close-menu') { state.mobileMenuOpen = false; render(); }
    else if (action === 'open-cmd') openCommandPalette();
    else if (action === 'new-project') { state.mobileMenuOpen = false; openProjectModal(null); }
    else if (action === 'edit-project') openProjectModal(id);
    else if (action === 'delete-project') openConfirmDelete(id);
    else if (action === 'pin') {
      var p = Store.getProjectById(id);
      Store.updateProject(id, { isPinned: !p.isPinned });
      toast(p.isPinned ? 'Project unpinned.' : 'Project pinned.', 'success');
      render();
    } else if (action === 'seed-projects') {
      try {
        Store.seedStarterProjects();
        toast('4 starter projects created.', 'success');
        render();
      } catch (err) {
        toast(err.message, 'error');
      }
    } else if (action === 'view-table') { state.viewMode = 'table'; state.filters.page = 1; render(); }
    else if (action === 'view-grid') { state.viewMode = 'grid'; state.filters.page = 1; render(); }
    else if (action === 'reset-filters') {
      state.filters = { search: '', status: 'all', priority: 'all', category: 'all', sort: 'updatedAt:desc', page: 1 };
      render();
    } else if (action === 'prev-page') { state.filters.page = Math.max(1, state.filters.page - 1); render(); }
    else if (action === 'next-page') { state.filters.page += 1; render(); }
    else if (action === 'toggle-ms') {
      Store.toggleMilestone(btn.getAttribute('data-pid'), btn.getAttribute('data-mid'));
      render();
    } else if (action === 'delete-ms') {
      Store.deleteMilestone(btn.getAttribute('data-pid'), btn.getAttribute('data-mid'));
      toast('Milestone removed.', 'success');
      render();
    } else if (action === 'set-tab') { state.settingsTab = btn.getAttribute('data-tab'); render(); }
    else if (action === 'pick-color') {
      var color = btn.getAttribute('data-color');
      document.getElementById('prof-color').value = color;
      document.getElementById('profile-avatar-preview').style.background = color;
      document.querySelectorAll('.swatch').forEach(function (sw) {
        sw.classList.toggle('active', sw.getAttribute('data-color') === color);
      });
    } else if (action === 'export-data') {
      var data = Store.exportUserData();
      var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'strata-workspace-export.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast('Workspace export downloaded.', 'success');
    } else if (action === 'open-delete-account') openDeleteAccountModal();
    else if (action === 'logout') {
      Store.logout();
      toast('You have been signed out.', 'success');
      navigate('#/login');
    } else if (action === 'logout-all') {
      Store.logoutAll();
      toast('Signed out and session token rotated.', 'success');
      navigate('#/login');
    } else if (action === 'reset-forgot') {
      state.forgotResult = null;
      render();
    }
  });

  document.addEventListener('change', function (e) {
    var el = e.target.closest('[data-action="quick-status"]');
    if (!el) return;
    Store.updateProject(el.getAttribute('data-id'), { status: el.value });
    toast('Status updated to ' + el.value + '.', 'success');
    render();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modalRoot.innerHTML) closeModal();
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && Store.getCurrentUser()) {
      e.preventDefault();
      openCommandPalette();
    }
  });

  window.addEventListener('hashchange', function () {
    state.mobileMenuOpen = false;
    syncRoute();
  });

  syncRoute();
})();
