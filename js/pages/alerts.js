// ── ALERTS PAGE
export async function renderAlerts(container) {
  const sb = window.APP.supabase;
  const { data: alerts } = await sb.from('alerts')
    .select('*, employees(name, department, shops(name))')
    .order('created_at', { ascending: false });

  const all = alerts || [];
  const unread = all.filter(a => !a.is_read);

  const sevColor = { Critical: 'var(--red)', High: 'var(--red)', Medium: 'var(--yellow)', Low: 'var(--green)' };
  const sevBadge = { Critical: 'badge-red', High: 'badge-red', Medium: 'badge-yellow', Low: 'badge-green' };
  const typeIcon = { risk: '🔴', performance: '📉', workload: '⏰', satisfaction: '💔' };

  container.innerHTML = `
<div class="page-view">
  <div class="section-header">
    <div class="section-title">Smart Alerts</div>
    <div class="section-actions">
      <select class="form-control" id="alert-sev-filter" style="width:auto" onchange="filterAlerts()">
        <option value="">All Severities</option>
        <option value="Critical">Critical</option>
        <option value="High">High</option>
        <option value="Medium">Medium</option>
        <option value="Low">Low</option>
      </select>
      <select class="form-control" id="alert-type-filter" style="width:auto" onchange="filterAlerts()">
        <option value="">All Types</option>
        <option value="risk">Attrition Risk</option>
        <option value="performance">Performance</option>
        <option value="workload">Workload</option>
        <option value="satisfaction">Satisfaction</option>
      </select>
      ${unread.length ? `<button class="btn btn-secondary" onclick="markAllRead()">Mark All Read</button>` : ''}
    </div>
  </div>

  <div class="stats-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:16px">
    <div class="stat-card red"><div class="stat-label">Unread</div><div class="stat-value" style="color:var(--red)">${unread.length}</div><div class="stat-meta">Need attention</div></div>
    <div class="stat-card red"><div class="stat-label">Critical</div><div class="stat-value">${all.filter(a=>a.severity==='Critical').length}</div><div class="stat-meta">Immediate action</div></div>
    <div class="stat-card yellow"><div class="stat-label">High</div><div class="stat-value">${all.filter(a=>a.severity==='High').length}</div><div class="stat-meta">Priority alerts</div></div>
    <div class="stat-card accent"><div class="stat-label">Total</div><div class="stat-value">${all.length}</div><div class="stat-meta">All alerts</div></div>
  </div>

  <div id="alerts-container"></div>
</div>`;

  window._allAlerts = all;
  window._sevColor = sevColor;
  window._sevBadge = sevBadge;
  window._typeIcon = typeIcon;
  renderAlertCards(all);
}

function renderAlertCards(list) {
  const container = document.getElementById('alerts-container');
  if (!container) return;
  if (!list.length) {
    container.innerHTML = `<div class="card"><div class="empty-state" style="padding:48px">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
      <h3>No alerts</h3><p>All clear! Alerts are generated automatically when ML predictions detect risks.</p>
    </div></div>`;
    return;
  }
  const sevColor = window._sevColor || {};
  const sevBadge = window._sevBadge || {};
  const typeIcon = window._typeIcon || {};
  container.innerHTML = list.map(a => `
    <div class="card" style="margin-bottom:8px;opacity:${a.is_read?0.6:1};border-left:3px solid ${sevColor[a.severity]||'var(--border)'}">
      <div class="card-body" style="padding:14px 16px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px">
          <div style="display:flex;align-items:center;gap:12px;flex:1">
            <div style="font-size:1.2rem;flex-shrink:0">${typeIcon[a.type]||'⚠️'}</div>
            <div style="flex:1">
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;flex-wrap:wrap">
                <span class="badge ${sevBadge[a.severity]||'badge-gray'}">${a.severity}</span>
                <span class="badge badge-gray" style="font-size:0.65rem;text-transform:capitalize">${a.type}</span>
                ${!a.is_read ? '<span class="badge badge-blue" style="font-size:0.65rem">New</span>' : ''}
              </div>
              <div style="font-size:0.83rem;color:var(--text-primary);line-height:1.4">${a.message}</div>
              <div style="font-size:0.72rem;color:var(--text-muted);margin-top:5px">
                ${a.employees?.name||'Unknown'} · ${a.employees?.department||''} · ${a.employees?.shops?.name||''}
                · ${new Date(a.created_at).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
              </div>
            </div>
          </div>
          ${!a.is_read ? `<button class="btn btn-ghost btn-sm" style="flex-shrink:0" onclick="markAlertRead('${a.id}')">Mark Read</button>` : ''}
        </div>
      </div>
    </div>`).join('');
}

window.filterAlerts = function() {
  const sev = document.getElementById('alert-sev-filter')?.value || '';
  const type = document.getElementById('alert-type-filter')?.value || '';
  const filtered = (window._allAlerts || []).filter(a =>
    (!sev || a.severity === sev) && (!type || a.type === type)
  );
  renderAlertCards(filtered);
};

window.markAlertRead = async function(id) {
  try {
    await window.APP.supabase.from('alerts').update({ is_read: true }).eq('id', id);
    const a = window._allAlerts?.find(x => x.id === id);
    if (a) a.is_read = true;
    filterAlerts();
    // Update badge
    const unread = (window._allAlerts||[]).filter(x=>!x.is_read).length;
    const badge = document.getElementById('alert-badge');
    if (badge) { badge.textContent = unread; badge.style.display = unread ? 'inline-flex' : 'none'; }
  } catch(e) { window.showToast(e.message, 'error'); }
};

window.markAllRead = async function() {
  try {
    await window.APP.supabase.from('alerts').update({ is_read: true }).eq('is_read', false);
    (window._allAlerts||[]).forEach(a => a.is_read = true);
    renderAlertCards(window._allAlerts || []);
    const badge = document.getElementById('alert-badge');
    if (badge) badge.style.display = 'none';
    window.showToast('All alerts marked as read', 'success');
  } catch(e) { window.showToast(e.message, 'error'); }
};
