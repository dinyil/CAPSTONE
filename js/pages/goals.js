// ── GOALS PAGE
export async function renderGoals(container) {
  const sb = window.APP.supabase;
  const [{ data: goals }, { data: employees }] = await Promise.all([
    sb.from('goals').select('*, employees(name, department, shops(name))').order('created_at', { ascending: false }),
    sb.from('employees').select('id, name, employee_code').eq('status', 'Active').order('name')
  ]);

  const all = goals || [];
  const active = all.filter(g => g.status === 'Active');
  const achieved = all.filter(g => g.status === 'Achieved');
  const missed = all.filter(g => g.status === 'Missed');

  container.innerHTML = `
<div class="page-view">
  <div class="section-header">
    <div class="section-title">KPI Goals & Targets</div>
    <button class="btn btn-primary" onclick="openAddGoalModal()">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      Set Goal
    </button>
  </div>

  <div class="stats-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:16px">
    <div class="stat-card accent"><div class="stat-label">Active Goals</div><div class="stat-value">${active.length}</div><div class="stat-meta">In progress</div></div>
    <div class="stat-card green"><div class="stat-label">Achieved</div><div class="stat-value" style="color:var(--green)">${achieved.length}</div><div class="stat-meta">Targets met</div></div>
    <div class="stat-card red"><div class="stat-label">Missed</div><div class="stat-value" style="color:var(--red)">${missed.length}</div><div class="stat-meta">Targets not met</div></div>
    <div class="stat-card purple"><div class="stat-label">Success Rate</div><div class="stat-value" style="color:var(--purple)">${achieved.length+missed.length ? Math.round(achieved.length/(achieved.length+missed.length)*100) : 0}%</div><div class="stat-meta">Achievement rate</div></div>
  </div>

  <div class="card">
    <div class="card-header">
      <div class="card-title">Goal Tracker</div>
      <select class="form-control" id="goal-status-filter" style="width:auto" onchange="filterGoals()">
        <option value="">All Status</option>
        <option value="Active">Active</option>
        <option value="Achieved">Achieved</option>
        <option value="Missed">Missed</option>
      </select>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Employee</th><th>Department</th><th>KPI Target</th><th>Period</th><th>Status</th><th>Notes</th><th>Actions</th></tr></thead>
        <tbody id="goals-tbody"></tbody>
      </table>
    </div>
  </div>
</div>`;

  window._allGoals = all;
  window._goalEmployees = employees || [];
  renderGoalRows(all);
}

function renderGoalRows(list) {
  const tbody = document.getElementById('goals-tbody');
  if (!tbody) return;
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state" style="padding:32px">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
      <h3>No goals set</h3><p>Set KPI targets for employees to track performance</p>
    </div></td></tr>`;
    return;
  }
  tbody.innerHTML = list.map(g => {
    const sBadge = g.status === 'Achieved' ? 'badge-green' : g.status === 'Missed' ? 'badge-red' : 'badge-blue';
    return `<tr>
      <td class="td-primary">${g.employees?.name||'—'}</td>
      <td>${g.employees?.department||'—'}</td>
      <td><span style="font-size:1.1rem;font-weight:700;color:var(--accent)">${g.kpi_target}%</span></td>
      <td>${window.fmt.month(g.month)} ${g.year}</td>
      <td><span class="badge ${sBadge}">${g.status}</span></td>
      <td style="font-size:0.78rem;color:var(--text-muted);max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${g.notes||'—'}</td>
      <td>
        <div style="display:flex;gap:4px">
          ${g.status === 'Active' ? `
            <button class="btn btn-success btn-sm" onclick="updateGoalStatus('${g.id}','Achieved')">Achieved</button>
            <button class="btn btn-danger btn-sm" onclick="updateGoalStatus('${g.id}','Missed')">Missed</button>` : ''}
          <button class="btn btn-danger btn-sm btn-icon" onclick="deleteGoal('${g.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg>
          </button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

window.filterGoals = function() {
  const status = document.getElementById('goal-status-filter')?.value || '';
  const filtered = (window._allGoals||[]).filter(g => !status || g.status === status);
  renderGoalRows(filtered);
};

window.openAddGoalModal = function() {
  const emps = window._goalEmployees || [];
  const now = new Date();
  window.openModal(`
    <div class="modal">
      <div class="modal-header"><span class="modal-title">Set KPI Goal</span><button class="btn btn-ghost btn-icon" onclick="closeModal()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div>
      <div class="modal-body">
        <div class="form-group">
          <label class="form-label">Employee *</label>
          <select class="form-control" id="gf-emp">
            <option value="">Select employee…</option>
            ${emps.map(e=>`<option value="${e.id}">${e.name} (${e.employee_code})</option>`).join('')}
          </select>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">KPI Target (%) *</label><input class="form-control" id="gf-target" type="number" min="1" max="100" placeholder="80"/></div>
          <div class="form-group"><label class="form-label">Month *</label>
            <select class="form-control" id="gf-month">
              ${[1,2,3,4,5,6,7,8,9,10,11,12].map(m=>`<option value="${m}" ${m===now.getMonth()+1?'selected':''}>${window.fmt.month(m)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-group"><label class="form-label">Year *</label><input class="form-control" id="gf-year" type="number" value="${now.getFullYear()}"/></div>
        <div class="form-group"><label class="form-label">Notes</label><textarea class="form-control" id="gf-notes" rows="2" placeholder="Context or expectations…" style="resize:vertical"></textarea></div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="saveGoal()">Set Goal</button>
      </div>
    </div>`);
};

window.saveGoal = async function() {
  const payload = {
    employee_id: document.getElementById('gf-emp').value,
    kpi_target: parseFloat(document.getElementById('gf-target').value),
    month: parseInt(document.getElementById('gf-month').value),
    year: parseInt(document.getElementById('gf-year').value),
    notes: document.getElementById('gf-notes').value.trim() || null,
    status: 'Active'
  };
  if (!payload.employee_id || !payload.kpi_target) { window.showToast('Employee and KPI target required', 'error'); return; }
  try {
    await window.APP.supabase.from('goals').insert([payload]);
    window.showToast('Goal set successfully', 'success');
    window.closeModal();
    navigate('goals');
  } catch(e) { window.showToast(e.message, 'error'); }
};

window.updateGoalStatus = async function(id, status) {
  try {
    await window.APP.supabase.from('goals').update({ status }).eq('id', id);
    const g = window._allGoals?.find(x => x.id === id);
    if (g) g.status = status;
    filterGoals();
    window.showToast(`Goal marked as ${status}`, 'success');
  } catch(e) { window.showToast(e.message, 'error'); }
};

window.deleteGoal = async function(id) {
  if (!confirm('Delete this goal?')) return;
  try {
    await window.APP.supabase.from('goals').delete().eq('id', id);
    window._allGoals = (window._allGoals||[]).filter(g=>g.id!==id);
    filterGoals();
    window.showToast('Goal deleted', 'success');
  } catch(e) { window.showToast(e.message, 'error'); }
};
