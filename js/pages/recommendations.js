// ── RECOMMENDATIONS PAGE
export async function renderRecommendations(container) {
  const sb = window.APP.supabase;
  const { data: recs } = await sb.from('recommendations')
    .select('*, employees(name, department, shop_id, shops(name))')
    .order('created_at', { ascending: false });

  const all = recs || [];
  const pending = all.filter(r => r.status === 'Pending');
  const inProgress = all.filter(r => r.status === 'In Progress');
  const completed = all.filter(r => r.status === 'Completed');

  const typeIcons = {
    intervention: '🚨', training: '📚', workload_redistribution: '⚖️',
    engagement: '💬', performance_review: '📋', recognition: '🏆'
  };
  const typeLabels = {
    intervention: 'HR Intervention', training: 'Training', workload_redistribution: 'Workload Relief',
    engagement: 'Engagement', performance_review: 'Performance Review', recognition: 'Recognition'
  };

  container.innerHTML = `
<div class="page-view">
  <div class="section-header">
    <div class="section-title">HR Recommendations</div>
    <div class="section-actions">
      <select class="form-control" id="rec-priority-filter" style="width:auto" onchange="filterRecs()">
        <option value="">All Priorities</option>
        <option value="High">High</option>
        <option value="Medium">Medium</option>
        <option value="Low">Low</option>
      </select>
      <select class="form-control" id="rec-type-filter" style="width:auto" onchange="filterRecs()">
        <option value="">All Types</option>
        ${Object.entries(typeLabels).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}
      </select>
      <select class="form-control" id="rec-status-filter" style="width:auto" onchange="filterRecs()">
        <option value="">All Status</option>
        <option value="Pending">Pending</option>
        <option value="In Progress">In Progress</option>
        <option value="Completed">Completed</option>
        <option value="Dismissed">Dismissed</option>
      </select>
    </div>
  </div>

  <!-- Stats -->
  <div class="stats-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:16px">
    <div class="stat-card red"><div class="stat-label">Pending</div><div class="stat-value" style="color:var(--red)">${pending.length}</div><div class="stat-meta">Require action</div></div>
    <div class="stat-card yellow"><div class="stat-label">In Progress</div><div class="stat-value" style="color:var(--yellow)">${inProgress.length}</div><div class="stat-meta">Being addressed</div></div>
    <div class="stat-card green"><div class="stat-label">Completed</div><div class="stat-value" style="color:var(--green)">${completed.length}</div><div class="stat-meta">Resolved</div></div>
    <div class="stat-card accent"><div class="stat-label">Total</div><div class="stat-value">${all.length}</div><div class="stat-meta">All recommendations</div></div>
  </div>

  <!-- Recommendations list -->
  <div id="recs-container">
    ${all.length ? '' : `<div class="card"><div class="empty-state" style="padding:48px">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
      <h3>No recommendations yet</h3>
      <p>Upload monthly records and run the ML pipeline to generate recommendations automatically</p>
    </div></div>`}
  </div>
</div>`;

  window._allRecs = all;
  window._recTypeIcons = typeIcons;
  window._recTypeLabels = typeLabels;
  renderRecCards(all);
}

function renderRecCards(list) {
  const container = document.getElementById('recs-container');
  if (!container) return;
  const typeIcons = window._recTypeIcons || {};
  const typeLabels = window._recTypeLabels || {};
  if (!list.length) {
    container.innerHTML = `<div class="card"><div style="padding:24px;text-align:center;color:var(--text-muted);font-size:0.82rem">No recommendations match the selected filters</div></div>`;
    return;
  }
  container.innerHTML = list.map(r => {
    const priColor = r.priority === 'High' ? 'var(--red)' : r.priority === 'Medium' ? 'var(--yellow)' : 'var(--green)';
    const priBadge = r.priority === 'High' ? 'badge-red' : r.priority === 'Medium' ? 'badge-yellow' : 'badge-green';
    const statusBadge = r.status === 'Completed' ? 'badge-green' : r.status === 'In Progress' ? 'badge-blue' : r.status === 'Dismissed' ? 'badge-gray' : 'badge-yellow';
    return `
    <div class="card" style="margin-bottom:10px;border-left:3px solid ${priColor}">
      <div class="card-body" style="padding:16px">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px">
          <div style="display:flex;align-items:flex-start;gap:12px;flex:1">
            <div style="font-size:1.4rem;flex-shrink:0;margin-top:2px">${typeIcons[r.recommendation_type]||'📌'}</div>
            <div style="flex:1">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
                <span class="badge ${priBadge}">${r.priority} Priority</span>
                <span class="badge badge-gray" style="font-size:0.65rem">${typeLabels[r.recommendation_type]||r.recommendation_type}</span>
                <span class="badge ${statusBadge}">${r.status}</span>
              </div>
              <div style="font-size:0.85rem;color:var(--text-primary);margin-bottom:6px;line-height:1.4">${r.message}</div>
              ${r.action ? `<div style="font-size:0.78rem;color:var(--text-muted);background:var(--bg-secondary);padding:8px 10px;border-radius:6px;border-left:2px solid var(--border-light)">
                <strong style="color:var(--text-secondary)">Recommended Action:</strong> ${r.action}
              </div>` : ''}
              <div style="font-size:0.72rem;color:var(--text-muted);margin-top:8px">
                Employee: <strong style="color:var(--text-secondary)">${r.employees?.name||'—'}</strong>
                · ${r.employees?.department||''} · ${r.employees?.shops?.name||''}
                · ${window.fmt.month(r.month)} ${r.year}
              </div>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:4px;flex-shrink:0">
            ${r.status === 'Pending' ? `<button class="btn btn-sm btn-secondary" onclick="updateRecStatus('${r.id}','In Progress')">Start</button>` : ''}
            ${r.status === 'In Progress' ? `<button class="btn btn-sm btn-success" onclick="updateRecStatus('${r.id}','Completed')">Complete</button>` : ''}
            ${r.status !== 'Completed' && r.status !== 'Dismissed' ? `<button class="btn btn-sm btn-ghost" onclick="updateRecStatus('${r.id}','Dismissed')">Dismiss</button>` : ''}
          </div>
        </div>
      </div>
    </div>`;
  }).join('');
}

window.filterRecs = function() {
  const priority = document.getElementById('rec-priority-filter')?.value || '';
  const type = document.getElementById('rec-type-filter')?.value || '';
  const status = document.getElementById('rec-status-filter')?.value || '';
  const filtered = (window._allRecs || []).filter(r =>
    (!priority || r.priority === priority) &&
    (!type || r.recommendation_type === type) &&
    (!status || r.status === status)
  );
  renderRecCards(filtered);
};

window.updateRecStatus = async function(id, status) {
  try {
    await window.APP.supabase.from('recommendations').update({ status }).eq('id', id);
    const rec = window._allRecs?.find(r => r.id === id);
    if (rec) rec.status = status;
    filterRecs();
    window.showToast(`Recommendation marked as ${status}`, 'success');
  } catch(e) { window.showToast(e.message, 'error'); }
};
