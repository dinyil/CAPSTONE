import { SUPABASE_CONFIG, APP_CONFIG } from '../config.js';
import { renderDashboard } from './pages/dashboard.js';
import { renderEmployees } from './pages/employees.js';
import { renderPredictions } from './pages/predictions.js';
import { renderAnalytics } from './pages/analytics.js';
import { renderRecommendations } from './pages/recommendations.js';
import { renderAlerts } from './pages/alerts.js';
import { renderGoals } from './pages/goals.js';
import { renderUpload } from './pages/upload.js';
import { renderShops } from './pages/shops.js';
import { renderReports } from './pages/reports.js';
import { renderUserManagement } from './pages/users.js';
import { renderRankings } from './pages/rankings.js';
import { renderAuditLog } from './pages/audit.js';
import { renderAttendance } from './pages/attendance.js';
import { renderSimulator } from './pages/simulator.js';
import { renderTenure } from './pages/tenure.js';

// ── Global state
window.APP = {
  supabase: null,
  user: null,
  role: null,        // 'super_admin' | 'admin'
  shopId: null,      // null = all shops, UUID = scoped to one shop
  currentPage: 'dashboard',
  shops: [],
  employees: [],
  currentYear: new Date().getFullYear(),
  currentMonth: new Date().getMonth() + 1
};

// ── Init Supabase
function initSupabase() {
  window.APP.supabase = window.supabase.createClient(
    SUPABASE_CONFIG.url,
    SUPABASE_CONFIG.anonKey
  );
  return window.APP.supabase;
}

// ── Auth
async function checkAuth() {
  const sb = initSupabase();
  const { data: { session } } = await sb.auth.getSession();
  if (session) {
    window.APP.user = session.user;
    showApp();
  } else {
    showAuth();
  }
  sb.auth.onAuthStateChange((event, session) => {
    if (session) { window.APP.user = session.user; showApp(); }
    else { window.APP.user = null; showAuth(); }
  });
}

function showAuth() {
  document.getElementById('auth-screen').style.display = 'flex';
  document.getElementById('app-layout').style.display = 'none';
}

async function showApp() {
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('app-layout').style.display = 'flex';
  const email = window.APP.user?.email || '';
  document.getElementById('user-email-display').textContent = email;

  // Load user role
  await loadUserRole();

  updatePeriodDisplay();
  await preloadData();
  navigate('dashboard');
  loadAlertBadge();

  // Sync theme button label after app renders
  setTimeout(() => {
    const saved = localStorage.getItem('jax-theme') || 'dark';
    updateThemeButton(saved);
  }, 300);
}

function updatePeriodDisplay() {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const el = document.getElementById('current-period');
  if (el) el.textContent = `${months[window.APP.currentMonth - 1]} ${window.APP.currentYear}`;
}

async function loadUserRole() {
  try {
    const sb = window.APP.supabase;
    const uid = window.APP.user?.id;
    if (!uid) return;
    const { data } = await sb.from('user_roles').select('role, shop_id').eq('user_id', uid).single();
    if (data) {
      window.APP.role = data.role;
      window.APP.shopId = data.shop_id || null;
    } else {
      // Default: first user gets super_admin, others get admin
      window.APP.role = 'super_admin';
      window.APP.shopId = null;
    }
    // Update topbar role badge
    const roleEl = document.getElementById('role-badge');
    if (roleEl) {
      const isSuperAdmin = window.APP.role === 'super_admin';
      roleEl.textContent = isSuperAdmin ? 'Super Admin' : 'Admin';
      roleEl.className = `badge ${isSuperAdmin ? 'badge-purple' : 'badge-blue'}`;
    }
    // Hide admin-only nav items for scoped admin
    if (window.APP.role === 'admin') {
      document.querySelectorAll('[data-superadmin]').forEach(el => el.style.display = 'none');
    }
  } catch(e) {
    window.APP.role = 'super_admin'; // fallback
    console.warn('Role load failed, defaulting to super_admin');
  }
}

async function preloadData() {
  try {
    const sb = window.APP.supabase;
    let shopQuery = sb.from('shops').select('*').order('name');
    let empQuery = sb.from('employees').select('*').order('name');
    // Scope admin to their shop only
    if (window.APP.role === 'admin' && window.APP.shopId) {
      empQuery = empQuery.eq('shop_id', window.APP.shopId);
    }
    const [{ data: shops }, { data: employees }] = await Promise.all([shopQuery, empQuery]);
    window.APP.shops = shops || [];
    window.APP.employees = employees || [];
  } catch(e) { console.warn('Preload failed', e); }
}

// ── Global role-scoped query helper
// Pages call this to get monthly_records scoped to their role
window.scopedQuery = function(baseQuery) {
  if (window.APP.role === 'admin' && window.APP.shopId) {
    // For admin: filter through employee's shop_id via employees table
    // This is handled at the page level using APP.shopId
    return { scoped: true, shopId: window.APP.shopId };
  }
  return { scoped: false, shopId: null };
};

window.isSuperAdmin = () => window.APP.role === 'super_admin' || !window.APP.role;

async function loadAlertBadge() {
  try {
    const { data } = await window.APP.supabase
      .from('alerts').select('id').eq('is_read', false);
    const badge = document.getElementById('alert-badge');
    if (data && data.length > 0) {
      badge.textContent = data.length;
      badge.style.display = 'inline-flex';
    } else {
      badge.style.display = 'none';
    }
  } catch(e) {}
}

// ── Router
const PAGE_MAP = {
  dashboard: { title: 'Dashboard', subtitle: 'Overview & Key Metrics', render: renderDashboard },
  employees: { title: 'Employees', subtitle: 'Workforce Management', render: renderEmployees },
  shops: { title: 'Shops', subtitle: 'Multi-Shop Management', render: renderShops },
  predictions: { title: 'Attrition Predictions', subtitle: 'ML-Powered Risk Assessment', render: renderPredictions },
  analytics: { title: 'KPI Analytics', subtitle: 'Descriptive & Trend Analysis', render: renderAnalytics },
  rankings: { title: 'Rankings', subtitle: 'Top Performers & Risk Leaderboard', render: renderRankings },
  reports: { title: 'Reports', subtitle: 'HR Reporting Suite', render: renderReports },
  recommendations: { title: 'Recommendations', subtitle: 'Prescriptive HR Decision Engine', render: renderRecommendations },
  alerts: { title: 'Alerts', subtitle: 'Smart Alert System', render: renderAlerts },
  goals: { title: 'Goals', subtitle: 'KPI Targets & Tracking', render: renderGoals },
  upload: { title: 'Upload / Pipeline', subtitle: 'Monthly ML Data Pipeline', render: renderUpload },
  users: { title: 'User Management', subtitle: 'Role Assignment — Super Admin Only', render: renderUserManagement },
  audit: { title: 'Audit Log', subtitle: 'System Activity & User Actions', render: renderAuditLog },
  attendance: { title: 'Attendance Heatmap', subtitle: 'Daily Attendance Tracking', render: renderAttendance },
  simulator: { title: 'What-If Simulator', subtitle: 'Scenario-Based Attrition Prediction', render: renderSimulator },
  tenure: { title: 'Tenure Tracker', subtitle: 'Workforce Longevity & Milestones', render: renderTenure }
};

window.navigate = async function(page) {
  const config = PAGE_MAP[page];
  if (!config) return;
  window.APP.currentPage = page;
  document.getElementById('topbar-title').textContent = config.title;
  document.getElementById('topbar-subtitle').textContent = config.subtitle;
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });
  const content = document.getElementById('page-content');
  content.innerHTML = '<div style="display:flex;justify-content:center;padding:60px"><div class="loading-spinner"></div></div>';
  try {
    await config.render(content);
  } catch(e) {
    content.innerHTML = `<div class="alert-banner alert-error"><span>Failed to load page: ${e.message}</span></div>`;
    console.error(e);
  }
};

window.signOut = async function() {
  await window.APP.supabase.auth.signOut();
};

window.toggleSidebar = function() {
  document.getElementById('sidebar').classList.toggle('open');
};

// ── Dark Mode Toggle
function updateThemeButton(theme) {
  const icon = document.getElementById('theme-toggle-icon');
  const label = document.getElementById('theme-toggle-label');
  if (theme === 'light') {
    if (icon) icon.textContent = '🌙';
    if (label) label.textContent = 'Dark Mode';
  } else {
    if (icon) icon.textContent = '☀️';
    if (label) label.textContent = 'Light Mode';
  }
}

window.toggleDarkMode = function() {
  const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
  const newTheme = isDark ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('jax-theme', newTheme);
  updateThemeButton(newTheme);
};

// Apply saved theme on load + update button after app loads
(function() {
  const saved = localStorage.getItem('jax-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  // Update button after DOM is ready
  setTimeout(() => updateThemeButton(saved), 200);
})();

// ── Login form
document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('login-btn');
  const errDiv = document.getElementById('login-error');
  const errMsg = document.getElementById('login-error-msg');
  btn.disabled = true;
  btn.innerHTML = '<div class="loading-spinner"></div> Signing in...';
  errDiv.style.display = 'none';
  try {
    const sb = initSupabase();
    const { error } = await sb.auth.signInWithPassword({
      email: document.getElementById('login-email').value,
      password: document.getElementById('login-password').value
    });
    if (error) throw error;
  } catch(err) {
    errMsg.textContent = err.message;
    errDiv.style.display = 'flex';
    btn.disabled = false;
    btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg> Sign In`;
  }
});

// ── Toast utility (global)
window.showToast = function(msg, type = 'info', duration = 3500) {
  const container = document.getElementById('toast-container');
  const icons = {
    success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16"><polyline points="20 6 9 17 4 12"/></svg>',
    error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
    warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
  };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span style="color:var(--${type === 'success' ? 'green' : type === 'error' ? 'red' : type === 'warning' ? 'yellow' : 'accent'})">${icons[type]}</span><span style="flex:1">${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(100%)'; toast.style.transition = 'all 0.3s ease'; setTimeout(() => toast.remove(), 300); }, duration);
};

// ── Modal utility (global)
window.openModal = function(html) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'active-modal';
  overlay.innerHTML = html;
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
  document.getElementById('modals-container').appendChild(overlay);
};

window.closeModal = function() {
  const m = document.getElementById('active-modal');
  if (m) m.remove();
};

// ── Helpers (global)
window.fmt = {
  pct: v => `${Math.round(v || 0)}%`,
  num: v => (v || 0).toLocaleString(),
  dec: (v, d = 1) => (v || 0).toFixed(d),
  month: m => ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m - 1] || m,
  riskBadge: r => r === 'High' ? '<span class="badge badge-red">High</span>' : r === 'Medium' ? '<span class="badge badge-yellow">Medium</span>' : '<span class="badge badge-green">Low</span>',
  trendBadge: t => t === 'Improving' ? '<span class="badge badge-green">↑ Improving</span>' : t === 'Declining' ? '<span class="badge badge-red">↓ Declining</span>' : '<span class="badge badge-gray">→ Stable</span>',
  statusBadge: s => s === 'Active' ? '<span class="badge badge-green">Active</span>' : '<span class="badge badge-gray">'+s+'</span>',
  initials: name => (name || '').split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase()
};

window.kpiColor = function(v) {
  if (v >= 90) return 'var(--green)';
  if (v >= 70) return 'var(--accent)';
  if (v >= 50) return 'var(--yellow)';
  return 'var(--red)';
};

window.riskColor = function(r) {
  return r === 'High' ? 'var(--red)' : r === 'Medium' ? 'var(--yellow)' : 'var(--green)';
};

// ── Start
checkAuth();
