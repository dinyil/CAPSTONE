// ── AUDIT LOG PAGE
export async function renderAuditLog(container) {
  const sb = window.APP.supabase;

  // Fetch audit logs
  const { data: logs, error } = await sb.from('audit_log')
    .select('*').order('created_at', { ascending: false }).limit(200);

  const actions = [...new Set((logs||[]).map(l => l.action))];

  container.innerHTML = `
<div class="page-view">
  <div class="section-header" style="margin-bottom:20px">
    <div>
      <div class="section-title">Audit Log</div>
      <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px">System activity & user action history</div>
    </div>
    <div class="section-actions">
      <div class="search-box">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input type="text" id="audit-search" placeholder="Search logs…" oninput="filterAuditLogs()"/>
      </div>
      <select class="form-control" id="audit-action-filter" style="width:auto" onchange="filterAuditLogs()">
        <option value="">All Actions</option>
        ${actions.map(a => `<option value="${a}">${a}</option>`).join('')}
      </select>
      <button class="btn btn-ghost btn-sm" onclick="exportAuditCSV()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        Export CSV
      </button>
    </div>
  </div>

  <!-- Stats -->
  <div class="stats-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:20px">
    <div class="stat-card accent">
      <div class="stat-label">Total Events</div>
      <div class="stat-value">${(logs||[]).length}</div>
      <div class="stat-meta">All time</div>
    </div>
    <div class="stat-card green">
      <div class="stat-label">Today</div>
      <div class="stat-value">${(logs||[]).filter(l => new Date(l.created_at).toDateString() === new Date().toDateString()).length}</div>
      <div class="stat-meta">Events today</div>
    </div>
    <div class="stat-card yellow">
      <div class="stat-label">Unique Users</div>
      <div class="stat-value">${new Set((logs||[]).map(l => l.performed_by)).size}</div>
      <div class="stat-meta">Active users</div>
    </div>
    <div class="stat-card purple">
      <div class="stat-label">Action Types</div>
      <div class="stat-value">${actions.length}</div>
      <div class="stat-meta">Distinct actions</div>
    </div>
  </div>

  <div class="card">
    <div class="card-header">
      <div><div class="card-title">Activity Timeline</div><div class="card-subtitle" id="audit-count">${(logs||[]).length} events</div></div>
    </div>
    <div class="table-wrap">
      <table id="audit-table">
        <thead>
          <tr>
            <th>Timestamp</th>
            <th>Action</th>
            <th>Table</th>
            <th>Performed By</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody id="audit-tbody"></tbody>
      </table>
    </div>
  </div>
</div>`;

  window._auditLogs = logs || [];
  renderAuditRows(logs || []);
}

function actionColor(action) {
  if (!action) return 'var(--text-muted)';
  const a = action.toLowerCase();
  if (a.includes('delete') || a.includes('remove')) return 'var(--red)';
  if (a.includes('create') || a.includes('add') || a.includes('insert')) return 'var(--green)';
  if (a.includes('update') || a.includes('edit')) return 'var(--yellow)';
  if (a.includes('login') || a.includes('auth')) return 'var(--purple)';
  if (a.includes('pipeline') || a.includes('ml')) return 'var(--accent)';
  return 'var(--text-secondary)';
}

function actionBadgeClass(action) {
  if (!action) return 'badge-gray';
  const a = action.toLowerCase();
  if (a.includes('delete') || a.includes('remove')) return 'badge-red';
  if (a.includes('create') || a.includes('add') || a.includes('insert')) return 'badge-green';
  if (a.includes('update') || a.includes('edit')) return 'badge-yellow';
  if (a.includes('login') || a.includes('auth')) return 'badge-purple';
  if (a.includes('pipeline') || a.includes('ml')) return 'badge-blue';
  return 'badge-gray';
}

function renderAuditRows(list) {
  const tbody = document.getElementById('audit-tbody');
  if (!tbody) return;
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state" style="padding:40px">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg>
      <h3>No audit events found</h3><p>System events will appear here as users interact with the platform</p>
    </div></td></tr>`;
    return;
  }
  tbody.innerHTML = list.map(l => {
    const ts = new Date(l.created_at);
    const timeAgo = getTimeAgo(ts);
    const details = l.details ? JSON.stringify(l.details).slice(0, 80) + (JSON.stringify(l.details).length > 80 ? '…' : '') : '—';
    return `<tr>
      <td>
        <div style="font-size:0.8rem;color:var(--text-primary);font-weight:500">${ts.toLocaleDateString('en-PH', {month:'short',day:'numeric',year:'numeric'})}</div>
        <div style="font-size:0.7rem;color:var(--text-muted)">${ts.toLocaleTimeString('en-PH',{hour:'2-digit',minute:'2-digit'})} · ${timeAgo}</div>
      </td>
      <td><span class="badge ${actionBadgeClass(l.action)}">${l.action || '—'}</span></td>
      <td style="font-size:0.78rem;color:var(--text-secondary)">${l.table_name || '—'}</td>
      <td>
        <div style="display:flex;align-items:center;gap:6px">
          <div class="emp-avatar" style="width:24px;height:24px;font-size:0.6rem;border-radius:6px">${(l.user_email || l.performed_by || 'SYS').slice(0,2).toUpperCase()}</div>
          <span style="font-size:0.78rem;color:var(--text-secondary)">${l.user_email || l.performed_by || 'system'}</span>
        </div>
      </td>
      <td style="font-size:0.72rem;color:var(--text-muted);max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${l.details ? JSON.stringify(l.details) : ''}">${details}</td>
    </tr>`;
  }).join('');
}

function getTimeAgo(date) {
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

window.filterAuditLogs = function() {
  const q = (document.getElementById('audit-search')?.value || '').toLowerCase();
  const action = document.getElementById('audit-action-filter')?.value || '';
  const filtered = (window._auditLogs || []).filter(l =>
    (!q || (l.action||'').toLowerCase().includes(q) ||
      (l.performed_by||'').toLowerCase().includes(q) ||
      (l.user_email||'').toLowerCase().includes(q) ||
      (l.table_name||'').toLowerCase().includes(q)) &&
    (!action || l.action === action)
  );
  document.getElementById('audit-count').textContent = `${filtered.length} events`;
  renderAuditRows(filtered);
};

window.exportAuditCSV = function() {
  const logs = window._auditLogs || [];
  const rows = [['Timestamp','Action','Table','Performed By','Details']];
  logs.forEach(l => rows.push([
    new Date(l.created_at).toISOString(),
    l.action || '',
    l.table_name || '',
    l.user_email || l.performed_by || '',
    l.details ? JSON.stringify(l.details) : ''
  ]));
  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `audit_log_${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  window.showToast('Audit log exported', 'success');
};

// Global helper: write an audit log entry
window.logAudit = async function(action, tableName, recordId = null, details = null) {
  try {
    const user = window.APP.user;
    await window.APP.supabase.from('audit_log').insert([{
      action,
      table_name: tableName,
      record_id: recordId,
      performed_by: user?.id || 'system',
      user_email: user?.email || 'system',
      details
    }]);
  } catch(e) { /* silent fail */ }
};
