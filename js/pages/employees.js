// ── EMPLOYEES PAGE
export async function renderEmployees(container) {
  const sb = window.APP.supabase;
  const { data: employees } = await sb.from('employees')
    .select('*, shops(name)').order('name');
  const { data: shops } = await sb.from('shops').select('*').order('name');
  window.APP.employees = employees || [];
  window.APP.shops = shops || [];

  container.innerHTML = `
<div class="page-view">
  <div class="section-header">
    <div class="section-title">Employee Directory</div>
    <div class="section-actions">
      <div class="search-box">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input type="text" id="emp-search" placeholder="Search employees…" oninput="filterEmployees()"/>
      </div>
      <select class="form-control" id="emp-shop-filter" style="width:auto" onchange="filterEmployees()">
        <option value="">All Shops</option>
        ${(shops||[]).map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
      </select>
      <select class="form-control" id="emp-status-filter" style="width:auto" onchange="filterEmployees()">
        <option value="">All Status</option>
        <option value="Active">Active</option>
        <option value="Inactive">Inactive</option>
        <option value="Resigned">Resigned</option>
      </select>
      <button class="btn btn-primary" onclick="openAddEmployeeModal()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        Add Employee
      </button>
    </div>
  </div>

  <div class="card">
    <div class="card-header">
      <div><div class="card-title">All Employees</div><div class="card-subtitle" id="emp-count">${(employees||[]).length} total</div></div>
    </div>
    <div class="table-wrap">
      <table id="emp-table">
        <thead>
          <tr>
            <th>Employee</th><th>Code</th><th>Department</th><th>Role</th>
            <th>Shop</th><th>Status</th><th>Hire Date</th><th>Actions</th>
          </tr>
        </thead>
        <tbody id="emp-tbody"></tbody>
      </table>
    </div>
  </div>
</div>`;

  renderEmployeeRows(employees || []);
}

function renderEmployeeRows(list) {
  const tbody = document.getElementById('emp-tbody');
  if (!tbody) return;
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state" style="padding:40px">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
      <h3>No employees found</h3><p>Try adjusting filters or add a new employee</p>
    </div></td></tr>`;
    return;
  }
  tbody.innerHTML = list.map(e => `
    <tr>
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          ${e.photo_url
            ? `<img src="${e.photo_url}" alt="${e.name}" style="width:34px;height:34px;border-radius:8px;object-fit:cover;border:1px solid var(--border)"/>`
            : `<div class="emp-avatar" style="width:34px;height:34px;font-size:0.75rem;border-radius:8px">${window.fmt.initials(e.name)}</div>`}
          <div><div class="td-primary">${e.name}</div><div style="font-size:0.7rem;color:var(--text-muted)">${e.gender||''}</div></div>
        </div>
      </td>
      <td><code style="font-size:0.75rem;color:var(--accent)">${e.employee_code}</code></td>
      <td>${e.department}</td>
      <td style="color:var(--text-secondary)">${e.role}</td>
      <td>${e.shops?.name||'—'}</td>
      <td>${window.fmt.statusBadge(e.status)}</td>
      <td style="font-size:0.78rem">${e.hire_date||'—'}</td>
      <td>
        <div style="display:flex;gap:4px">
          <button class="btn btn-ghost btn-sm btn-icon" title="View Profile" onclick="viewEmployeeProfile('${e.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
          <button class="btn btn-ghost btn-sm btn-icon" title="Edit" onclick="openEditEmployeeModal('${e.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn btn-danger btn-sm btn-icon" title="Delete" onclick="deleteEmployee('${e.id}','${e.name}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>
          </button>
        </div>
      </td>
    </tr>`).join('');
}

window.filterEmployees = function() {
  const q = document.getElementById('emp-search')?.value.toLowerCase() || '';
  const shop = document.getElementById('emp-shop-filter')?.value || '';
  const status = document.getElementById('emp-status-filter')?.value || '';
  const filtered = window.APP.employees.filter(e =>
    (!q || e.name.toLowerCase().includes(q) || e.employee_code.toLowerCase().includes(q) || (e.department||'').toLowerCase().includes(q)) &&
    (!shop || e.shop_id === shop) &&
    (!status || e.status === status)
  );
  document.getElementById('emp-count').textContent = `${filtered.length} of ${window.APP.employees.length}`;
  renderEmployeeRows(filtered);
};

function empFormHTML(e = {}) {
  const shops = window.APP.shops;
  return `
    <div class="form-row">
      <div class="form-group"><label class="form-label">Full Name *</label><input class="form-control" id="ef-name" value="${e.name||''}" placeholder="Juan dela Cruz" required/></div>
      <div class="form-group"><label class="form-label">Employee Code *</label><input class="form-control" id="ef-code" value="${e.employee_code||''}" placeholder="EMP-001" required/></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Department *</label>
        <select class="form-control" id="ef-dept">
          ${['Sales','Operations','Warehouse','Accounting','HR','Logistics','Technical','Admin'].map(d=>`<option value="${d}" ${e.department===d?'selected':''}>${d}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label class="form-label">Role *</label><input class="form-control" id="ef-role" value="${e.role||''}" placeholder="Sales Associate"/></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Shop</label>
        <select class="form-control" id="ef-shop">
          <option value="">— No Shop —</option>
          ${shops.map(s=>`<option value="${s.id}" ${e.shop_id===s.id?'selected':''}>${s.name}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label class="form-label">Status</label>
        <select class="form-control" id="ef-status">
          ${['Active','Inactive','Resigned','Terminated'].map(s=>`<option value="${s}" ${(e.status||'Active')===s?'selected':''}>${s}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Age</label><input class="form-control" id="ef-age" type="number" value="${e.age||''}" min="18" max="65"/></div>
      <div class="form-group"><label class="form-label">Gender</label>
        <select class="form-control" id="ef-gender">
          <option value="">— Select —</option>
          ${['Male','Female','Other'].map(g=>`<option value="${g}" ${e.gender===g?'selected':''}>${g}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="form-group"><label class="form-label">Hire Date</label><input class="form-control" id="ef-hire" type="date" value="${e.hire_date||''}"/></div>`;
}

window.openAddEmployeeModal = function() {
  window.openModal(`
    <div class="modal">
      <div class="modal-header"><span class="modal-title">Add Employee</span><button class="btn btn-ghost btn-icon" onclick="closeModal()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div>
      <div class="modal-body">${empFormHTML()}</div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="saveEmployee(null)">Add Employee</button>
      </div>
    </div>`);
};

window.openEditEmployeeModal = function(id) {
  const e = window.APP.employees.find(x => x.id === id);
  if (!e) return;
  window.openModal(`
    <div class="modal">
      <div class="modal-header"><span class="modal-title">Edit Employee</span><button class="btn btn-ghost btn-icon" onclick="closeModal()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div>
      <div class="modal-body">${empFormHTML(e)}</div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="saveEmployee('${id}')">Save Changes</button>
      </div>
    </div>`);
};

window.saveEmployee = async function(id) {
  const payload = {
    name: document.getElementById('ef-name').value.trim(),
    employee_code: document.getElementById('ef-code').value.trim(),
    department: document.getElementById('ef-dept').value,
    role: document.getElementById('ef-role').value.trim(),
    shop_id: document.getElementById('ef-shop').value || null,
    status: document.getElementById('ef-status').value,
    age: parseInt(document.getElementById('ef-age').value) || null,
    gender: document.getElementById('ef-gender').value || null,
    hire_date: document.getElementById('ef-hire').value || null
  };
  if (!payload.name || !payload.employee_code) { window.showToast('Name and Employee Code are required', 'error'); return; }
  try {
    const sb = window.APP.supabase;
    if (id) {
      await sb.from('employees').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', id);
      if (window.logAudit) window.logAudit('update_employee', 'employees', id, { name: payload.name });
      window.showToast('Employee updated successfully', 'success');
    } else {
      const { data: newEmp } = await sb.from('employees').insert([payload]).select().single();
      if (window.logAudit) window.logAudit('create_employee', 'employees', newEmp?.id, { name: payload.name });
      window.showToast('Employee added successfully', 'success');
    }
    window.closeModal();
    navigate('employees');
  } catch(e) { window.showToast(e.message, 'error'); }
};

window.deleteEmployee = async function(id, name) {
  if (!confirm(`Delete employee "${name}"? This will also remove all their records.`)) return;
  try {
    await window.APP.supabase.from('employees').delete().eq('id', id);
    if (window.logAudit) window.logAudit('delete_employee', 'employees', id, { name });
    window.showToast('Employee deleted', 'success');
    navigate('employees');
  } catch(e) { window.showToast(e.message, 'error'); }
};

window.viewEmployeeProfile = async function(id) {
  const sb = window.APP.supabase;
  const [{ data: emp }, { data: records }, { data: empRecs }] = await Promise.all([
    sb.from('employees').select('*, shops(name)').eq('id', id).single(),
    sb.from('monthly_records').select('*').eq('employee_id', id).order('year').order('month'),
    sb.from('recommendations').select('*').eq('employee_id', id).order('created_at', { ascending: false }).limit(10)
  ]);
  if (!emp) return;
  const latest = records?.length ? records[records.length - 1] : null;

  // Health Score
  const kpiVal = latest?.kpi || 0;
  const satVal = latest?.satisfaction_index || 0;
  const wlbVal = latest ? ((latest.work_life_balance || 3) / 5 * 100) : 0;
  const health = Math.round((kpiVal + satVal + wlbVal) / 3);
  const healthColor = health >= 70 ? 'var(--green)' : health >= 50 ? 'var(--yellow)' : 'var(--red)';
  const healthLabel = health >= 70 ? '🟢 Healthy' : health >= 50 ? '🟡 Warning' : '🔴 Critical';
  const circumference = 2 * Math.PI * 28;
  const dashOffset = circumference * (1 - health / 100);

  // Sentiment Score
  const sentiment = latest ? Math.round((
    ((latest.job_satisfaction||3)/5*100) * 0.3 +
    ((latest.work_life_balance||3)/5*100) * 0.25 +
    ((latest.career_growth||3)/5*100) * 0.25 +
    ((latest.manager_rating||3)/5*100) * 0.2
  )) : 0;
  const sentimentColor = sentiment >= 70 ? 'var(--green)' : sentiment >= 50 ? 'var(--yellow)' : 'var(--red)';
  const sentimentLabel = sentiment >= 70 ? '😊 Positive' : sentiment >= 50 ? '😐 Neutral' : '😟 Negative';

  // Tenure
  const hireDate = emp.hire_date ? new Date(emp.hire_date) : null;
  const tenureYears = hireDate ? Math.floor((Date.now() - hireDate) / (365.25*24*3600*1000)) : null;
  const tenureMonths = hireDate ? Math.floor(((Date.now() - hireDate) % (365.25*24*3600*1000)) / (30.44*24*3600*1000)) : null;

  const typeLabels = { intervention:'🚨 HR Intervention', training:'📚 Training', workload_redistribution:'⚖️ Workload', engagement:'💬 Engagement', performance_review:'📋 Perf Review', recognition:'🏆 Recognition' };

  window.openModal(`
    <div class="modal modal-xl">
      <div class="modal-header">
        <span class="modal-title">Employee Profile — ${emp.name}</span>
        <div style="display:flex;gap:6px">
          <button class="btn btn-ghost btn-sm" onclick="openPhotoUpload('${emp.id}')" title="Upload Photo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
            Photo
          </button>
          <button class="btn btn-ghost btn-sm" onclick="printEmployeeReport('${emp.id}')" title="Print Report">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
            Print Report
          </button>
          <button class="btn btn-ghost btn-icon" onclick="closeModal()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
        </div>
      </div>
      <div class="modal-body">
        <!-- Header -->
        <div style="display:flex;gap:14px;align-items:flex-start;padding:16px;background:var(--bg-secondary);border-radius:10px;margin-bottom:16px">
          <div class="emp-avatar" style="width:52px;height:52px;font-size:1.2rem;border-radius:12px;flex-shrink:0">${window.fmt.initials(emp.name)}</div>
          <div style="flex:1">
            <div style="font-size:1.05rem;font-weight:700;color:var(--text-primary)">${emp.name}</div>
            <div style="font-size:0.78rem;color:var(--text-secondary);margin-top:2px">${emp.role} · ${emp.department} · ${emp.shops?.name||'No Shop'}</div>
            <div style="font-size:0.72rem;color:var(--text-muted);margin-top:2px">${emp.employee_code} · Hired: ${emp.hire_date||'N/A'}</div>
            <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
              ${window.fmt.statusBadge(emp.status)}
              ${latest ? window.fmt.riskBadge(latest.risk_level) : ''}
              ${latest ? window.fmt.trendBadge(latest.trend_status) : ''}
            </div>
          </div>
          <!-- Health Score SVG Ring -->
          <div style="text-align:center;flex-shrink:0;background:var(--bg-card);border:1px solid var(--border);border-radius:10px;padding:10px 14px">
            <div style="font-size:0.6rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:5px">Health Score</div>
            <div style="position:relative;width:66px;height:66px;margin:0 auto">
              <svg width="66" height="66" style="transform:rotate(-90deg)">
                <circle cx="33" cy="33" r="26" fill="none" stroke="var(--border)" stroke-width="5"/>
                <circle cx="33" cy="33" r="26" fill="none" stroke="${healthColor}" stroke-width="5"
                  stroke-dasharray="${circumference.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}"
                  stroke-linecap="round"/>
              </svg>
              <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center">
                <div style="font-size:1rem;font-weight:800;color:${healthColor};line-height:1">${health}</div>
                <div style="font-size:0.5rem;color:var(--text-muted);text-transform:uppercase">/100</div>
              </div>
            </div>
            <div style="font-size:0.7rem;font-weight:600;color:${healthColor};margin-top:5px">${healthLabel}</div>
          </div>
          ${latest ? `
          <div style="text-align:center;flex-shrink:0;background:var(--bg-card);border:1px solid var(--border);border-radius:10px;padding:10px 14px">
            <div style="font-size:0.6rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:5px">Attrition Risk</div>
            <div style="font-size:1.8rem;font-weight:800;color:${window.riskColor(latest.risk_level)};line-height:1">${latest.attrition_risk_score||0}%</div>
            <div style="font-size:0.7rem;color:var(--text-muted);margin-top:4px">Prob: ${((latest.attrition_probability||0)*100).toFixed(1)}%</div>
            <div style="margin-top:6px">${window.fmt.riskBadge(latest.risk_level)}</div>
          </div>` : ''}
        </div>

        <!-- Stats -->
        ${latest ? `
        <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:14px">
          ${[['KPI',`${window.fmt.dec(latest.kpi)}%`,window.kpiColor(latest.kpi)],['Satisfaction',`${Math.round(latest.satisfaction_index||0)}%`,'var(--purple)'],['Engagement',`${Math.round(latest.engagement_index||0)}%`,'var(--accent)'],['Workload',`${Math.round(latest.workload_pressure||0)}%`,latest.workload_pressure>70?'var(--red)':'var(--yellow)'],['Overtime',`${latest.overtime_hours||0}h`,'var(--text-secondary)']].map(([l,v,c])=>`
          <div style="background:var(--bg-secondary);border-radius:8px;padding:10px;border:1px solid var(--border);text-align:center">
            <div style="font-size:0.62rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px">${l}</div>
            <div style="font-size:1.1rem;font-weight:700;color:${c};margin-top:3px">${v}</div>
          </div>`).join('')}
        </div>` : ''}

        <!-- Tabs -->
        <div class="tabs" style="margin-bottom:12px">
          <button class="tab-btn active" id="ptab-trend" onclick="switchProfileTab('trend')">KPI & Risk</button>
          <button class="tab-btn" id="ptab-prob" onclick="switchProfileTab('prob')">Attrition Probability</button>
          <button class="tab-btn" id="ptab-history" onclick="switchProfileTab('history')">Record History</button>
          <button class="tab-btn" id="ptab-recs" onclick="switchProfileTab('recs')">Recommendations (${(empRecs||[]).length})</button>
        </div>

        <!-- Trend Tab -->
        <div id="ptab-content-trend">
          ${records?.length ? `<div style="background:var(--bg-secondary);border-radius:10px;padding:14px;border:1px solid var(--border)"><canvas id="profile-chart" height="130"></canvas></div>` : '<div class="empty-state"><h3>No trend data</h3><p>Upload monthly records to see KPI trends</p></div>'}
        </div>

        <!-- Probability Tab -->
        <div id="ptab-content-prob" style="display:none">
          ${records?.length ? `
          <div style="background:var(--bg-secondary);border-radius:10px;padding:14px;border:1px solid var(--border);margin-bottom:12px"><canvas id="prob-chart" height="130"></canvas></div>
          <div style="font-size:0.8rem;font-weight:600;color:var(--text-primary);margin-bottom:8px">Risk Evolution Timeline</div>
          <div style="display:flex;align-items:center;gap:0;overflow-x:auto;padding-bottom:8px">
            ${records.map((r,i)=>{
              const c=r.risk_level==='High'?'#ef4444':r.risk_level==='Medium'?'#f59e0b':'#10b981';
              return `<div style="text-align:center;flex-shrink:0;width:54px">
                <div style="font-size:0.6rem;color:var(--text-muted);margin-bottom:3px">${window.fmt.month(r.month).slice(0,3)} ${String(r.year).slice(2)}</div>
                <div style="width:38px;height:38px;border-radius:50%;background:${c}22;border:2px solid ${c};display:flex;align-items:center;justify-content:center;margin:0 auto;font-size:0.68rem;font-weight:700;color:${c}">${r.attrition_risk_score||0}</div>
                <div style="font-size:0.58rem;color:${c};margin-top:2px;font-weight:600">${r.risk_level?.toUpperCase().slice(0,3)||'—'}</div>
              </div>${i<records.length-1?`<div style="flex:1;height:2px;background:${c};min-width:6px;margin-bottom:18px;opacity:0.5"></div>`:''}`;
            }).join('')}
          </div>` : '<div class="empty-state"><h3>No probability data</h3></div>'}
        </div>

        <!-- History Tab -->
        <div id="ptab-content-history" style="display:none">
          <div class="card">
            <div class="table-wrap">
              <table>
                <thead><tr><th>Period</th><th>KPI</th><th>Risk Score</th><th>Level</th><th>Trend</th><th>Satisfaction</th><th>Workload</th><th>Overtime</th></tr></thead>
                <tbody>
                  ${(records||[]).slice().reverse().map(r=>`<tr>
                    <td class="td-primary">${window.fmt.month(r.month)} ${r.year}</td>
                    <td><span style="color:${window.kpiColor(r.kpi)};font-weight:600">${window.fmt.dec(r.kpi)}%</span></td>
                    <td><span style="color:${window.riskColor(r.risk_level)};font-weight:700">${r.attrition_risk_score||0}</span></td>
                    <td>${window.fmt.riskBadge(r.risk_level)}</td>
                    <td>${window.fmt.trendBadge(r.trend_status)}</td>
                    <td>${Math.round(r.satisfaction_index||0)}%</td>
                    <td>${Math.round(r.workload_pressure||0)}%</td>
                    <td>${r.overtime_hours||0}h</td>
                  </tr>`).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Recommendations Tab -->
        <div id="ptab-content-recs" style="display:none">
          ${(empRecs||[]).length ? empRecs.map(r=>{
            const priColor=r.priority==='High'?'var(--red)':r.priority==='Medium'?'var(--yellow)':'var(--green)';
            const priBadge=r.priority==='High'?'badge-red':r.priority==='Medium'?'badge-yellow':'badge-green';
            const stBadge=r.status==='Completed'?'badge-green':r.status==='In Progress'?'badge-blue':r.status==='Dismissed'?'badge-gray':'badge-yellow';
            return `<div style="border:1px solid var(--border);border-left:3px solid ${priColor};border-radius:8px;padding:12px;margin-bottom:8px;background:var(--bg-secondary)">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:5px">
                <span class="badge ${priBadge}">${r.priority}</span>
                <span class="badge badge-gray" style="font-size:0.65rem">${typeLabels[r.recommendation_type]||r.recommendation_type}</span>
                <span class="badge ${stBadge}">${r.status}</span>
                <span style="font-size:0.7rem;color:var(--text-muted);margin-left:auto">${window.fmt.month(r.month)} ${r.year}</span>
              </div>
              <div style="font-size:0.82rem;color:var(--text-primary);line-height:1.4">${r.message}</div>
              ${r.action?`<div style="font-size:0.75rem;color:var(--text-muted);margin-top:5px">→ ${r.action}</div>`:''}
            </div>`;
          }).join('') : '<div class="empty-state" style="padding:32px"><h3>No recommendations yet</h3><p>Run ML pipeline to generate recommendations</p></div>'}
        </div>
      </div>
    </div>`);

  setTimeout(() => {
    const ctx1 = document.getElementById('profile-chart');
    if (ctx1 && records?.length) {
      const labels = records.map(r=>`${window.fmt.month(r.month).slice(0,3)} ${r.year}`);
      new Chart(ctx1, { type: 'line', data: { labels, datasets: [
        { label: 'KPI %', data: records.map(r=>r.kpi||0), borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.08)', tension: 0.4, fill: true, borderWidth: 2 },
        { label: 'Risk Score', data: records.map(r=>r.attrition_risk_score||0), borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,0.05)', tension: 0.4, fill: false, borderWidth: 2 }
      ]}, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#8b92a5', font: { size: 11 } } } }, scales: { y: { beginAtZero: true, max: 100, grid: { color: '#1e2333' }, ticks: { color: '#545d72', font: { size: 10 } } }, x: { grid: { display: false }, ticks: { color: '#8b92a5', font: { size: 10 } } } } } });
    }
    window._profileRecords = records;
  }, 100);
};

window.switchProfileTab = function(tab) {
  ['trend','prob','history','recs'].forEach(t => {
    const el = document.getElementById(`ptab-content-${t}`);
    const btn = document.getElementById(`ptab-${t}`);
    if (el) el.style.display = t === tab ? 'block' : 'none';
    if (btn) btn.classList.toggle('active', t === tab);
  });
  if (tab === 'prob') {
    setTimeout(() => {
      const ctx = document.getElementById('prob-chart');
      if (!ctx || ctx._rendered) return;
      ctx._rendered = true;
      const records = window._profileRecords || [];
      if (!records.length) return;
      new Chart(ctx, { type: 'line', data: { labels: records.map(r=>`${window.fmt.month(r.month).slice(0,3)} ${r.year}`), datasets: [
        { label: 'Attrition Probability %', data: records.map(r=>+(((r.attrition_probability||0)*100).toFixed(1))), borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,0.1)', tension: 0.4, fill: true, borderWidth: 2, pointRadius: 5, pointBackgroundColor: records.map(r=>r.risk_level==='High'?'#ef4444':r.risk_level==='Medium'?'#f59e0b':'#10b981') },
        { label: 'Health Score', data: records.map(r=>Math.round(((r.kpi||0)+(r.satisfaction_index||0)+((r.work_life_balance||3)/5*100))/3)), borderColor: '#10b981', tension: 0.4, fill: false, borderWidth: 2, borderDash: [5,5] }
      ]}, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#8b92a5', font: { size: 11 } } } }, scales: { y: { beginAtZero: true, max: 100, grid: { color: '#1e2333' }, ticks: { color: '#545d72', font: { size: 10 }, callback: v=>v+'%' } }, x: { grid: { display: false }, ticks: { color: '#8b92a5', font: { size: 10 } } } } } });
    }, 50);
  }
};


// ── PHOTO UPLOAD
window.openPhotoUpload = function(empId) {
  window.openModal(`
    <div class="modal">
      <div class="modal-header"><span class="modal-title">Upload Employee Photo</span><button class="btn btn-ghost btn-icon" onclick="closeModal()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div>
      <div class="modal-body">
        <div class="form-group">
          <label class="form-label">Select Photo</label>
          <input class="form-control" id="photo-file" type="file" accept="image/png,image/jpeg,image/webp" style="padding:6px"/>
          <div class="form-hint">PNG, JPG or WebP · Max 2MB · Will be cropped to square</div>
        </div>
        <div id="photo-preview" style="margin-top:12px;text-align:center;display:none">
          <img id="photo-preview-img" style="width:80px;height:80px;border-radius:12px;object-fit:cover;border:2px solid var(--accent)"/>
        </div>
        <div id="photo-progress" style="display:none;margin-top:10px">
          <div class="progress-bar"><div class="progress-fill" id="photo-prog-fill" style="width:0%;background:var(--accent);transition:width 0.3s"></div></div>
          <div style="font-size:0.75rem;color:var(--text-muted);margin-top:4px" id="photo-prog-text">Uploading…</div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="uploadEmployeePhoto('${empId}')">Upload Photo</button>
      </div>
    </div>`);

  document.getElementById('photo-file').addEventListener('change', function() {
    const file = this.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      document.getElementById('photo-preview').style.display = 'block';
      document.getElementById('photo-preview-img').src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
};

window.uploadEmployeePhoto = async function(empId) {
  const fileInput = document.getElementById('photo-file');
  const file = fileInput?.files?.[0];
  if (!file) { window.showToast('Please select a photo first', 'error'); return; }
  if (file.size > 2 * 1024 * 1024) { window.showToast('Photo must be under 2MB', 'error'); return; }

  const progDiv = document.getElementById('photo-progress');
  const progFill = document.getElementById('photo-prog-fill');
  const progText = document.getElementById('photo-prog-text');
  if (progDiv) progDiv.style.display = 'block';
  if (progFill) progFill.style.width = '30%';
  if (progText) progText.textContent = 'Uploading to storage…';

  try {
    const sb = window.APP.supabase;
    const ext = file.name.split('.').pop();
    const path = `${empId}/photo_${Date.now()}.${ext}`;
    const { data: uploadData, error: uploadError } = await sb.storage
      .from('employee-photos').upload(path, file, { upsert: true });
    if (uploadError) throw uploadError;

    if (progFill) progFill.style.width = '70%';
    if (progText) progText.textContent = 'Saving URL to profile…';

    const { data: urlData } = sb.storage.from('employee-photos').getPublicUrl(path);
    const photoUrl = urlData?.publicUrl;

    await sb.from('employees').update({ photo_url: photoUrl, updated_at: new Date().toISOString() }).eq('id', empId);
    if (window.logAudit) window.logAudit('upload_photo', 'employees', empId, { path });

    if (progFill) progFill.style.width = '100%';
    if (progText) progText.textContent = 'Done!';

    setTimeout(() => {
      window.showToast('Photo uploaded successfully!', 'success');
      window.closeModal();
      navigate('employees');
    }, 500);
  } catch(e) {
    window.showToast(e.message || 'Upload failed', 'error');
    if (progDiv) progDiv.style.display = 'none';
  }
};

// ── PRINT / PDF REPORT
window.printEmployeeReport = async function(empId) {
  const sb = window.APP.supabase;
  const [{ data: emp }, { data: records }, { data: recs }] = await Promise.all([
    sb.from('employees').select('*, shops(name)').eq('id', empId).single(),
    sb.from('monthly_records').select('*').eq('employee_id', empId).order('year').order('month'),
    sb.from('recommendations').select('*').eq('employee_id', empId).order('created_at', { ascending: false }).limit(5)
  ]);
  if (!emp) return;

  const latest = records?.length ? records[records.length - 1] : null;
  const kpi = latest?.kpi?.toFixed(1) || '—';
  const risk = latest?.risk_level || '—';
  const riskScore = latest?.attrition_risk_score || '—';
  const trend = latest?.trend_status || '—';
  const prob = latest ? ((latest.attrition_probability||0)*100).toFixed(1) : '—';
  const hireDate = emp.hire_date ? new Date(emp.hire_date) : null;
  const tenureYrs = hireDate ? Math.floor((Date.now() - hireDate) / (365.25*24*3600*1000)) : '—';

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>HR Report — ${emp.name}</title>
<style>
  body { font-family: Arial, sans-serif; color: #1a2a1a; max-width: 800px; margin: 0 auto; padding: 30px; }
  h1 { color: #1db31d; margin-bottom: 4px; }
  .sub { color: #666; font-size: 12px; margin-bottom: 24px; }
  .section { margin-bottom: 24px; }
  .section h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 1px; color: #1db31d; border-bottom: 2px solid #1db31d; padding-bottom: 4px; margin-bottom: 12px; }
  .grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 12px; margin-bottom: 16px; }
  .box { border: 1px solid #ccc; border-radius: 6px; padding: 10px; text-align: center; }
  .box .label { font-size: 10px; color: #888; text-transform: uppercase; }
  .box .val { font-size: 20px; font-weight: 700; margin-top: 4px; color: #1a2a1a; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  th { background: #f0f4f0; padding: 8px; text-align: left; font-size: 10px; text-transform: uppercase; color: #666; }
  td { padding: 8px; border-bottom: 1px solid #eee; }
  .rec { border-left: 3px solid #1db31d; padding: 8px 12px; margin-bottom: 8px; background: #f9fff9; font-size: 12px; }
  .footer { margin-top: 40px; font-size: 10px; color: #999; text-align: center; border-top: 1px solid #eee; padding-top: 12px; }
  @media print { body { padding: 15px; } }
</style></head><body>
<h1>JAX Lighting Industries</h1>
<div class="sub">HR Analytics & Decision Support System — Employee Report<br>Generated: ${new Date().toLocaleDateString('en-PH', {dateStyle:'long'})} · Confidential</div>

<div class="section">
  <h2>Employee Information</h2>
  <table>
    <tr><td><strong>Name</strong></td><td>${emp.name}</td><td><strong>Code</strong></td><td>${emp.employee_code}</td></tr>
    <tr><td><strong>Department</strong></td><td>${emp.department}</td><td><strong>Role</strong></td><td>${emp.role}</td></tr>
    <tr><td><strong>Shop</strong></td><td>${emp.shops?.name||'—'}</td><td><strong>Status</strong></td><td>${emp.status}</td></tr>
    <tr><td><strong>Hire Date</strong></td><td>${emp.hire_date||'—'}</td><td><strong>Tenure</strong></td><td>${tenureYrs !== '—' ? tenureYrs + ' year(s)' : '—'}</td></tr>
    <tr><td><strong>Age</strong></td><td>${emp.age||'—'}</td><td><strong>Gender</strong></td><td>${emp.gender||'—'}</td></tr>
  </table>
</div>

<div class="section">
  <h2>Latest ML Predictions (${latest ? window.fmt.month(latest.month)+' '+latest.year : 'N/A'})</h2>
  <div class="grid">
    <div class="box"><div class="label">KPI Score</div><div class="val">${kpi}%</div></div>
    <div class="box"><div class="label">Attrition Risk</div><div class="val">${riskScore}%</div></div>
    <div class="box"><div class="label">Risk Level</div><div class="val">${risk}</div></div>
    <div class="box"><div class="label">KPI Trend</div><div class="val" style="font-size:14px">${trend}</div></div>
  </div>
  ${latest ? `
  <table>
    <tr><th>Job Satisfaction</th><th>Work-Life Balance</th><th>Career Growth</th><th>Manager Rating</th><th>Overtime</th></tr>
    <tr>
      <td>${latest.job_satisfaction||'—'}/5</td><td>${latest.work_life_balance||'—'}/5</td>
      <td>${latest.career_growth||'—'}/5</td><td>${latest.manager_rating||'—'}/5</td>
      <td>${latest.overtime_hours||0}h</td>
    </tr>
  </table>` : '<p style="color:#888;font-size:12px">No ML data available. Run the monthly pipeline first.</p>'}
</div>

${(recs||[]).length ? `
<div class="section">
  <h2>Recent HR Recommendations</h2>
  ${recs.map(r => `<div class="rec"><strong>[${r.priority}]</strong> ${r.message}${r.action ? `<br><em>→ ${r.action}</em>` : ''}</div>`).join('')}
</div>` : ''}

${(records||[]).length > 1 ? `
<div class="section">
  <h2>KPI History (Last ${Math.min(6, records.length)} Months)</h2>
  <table>
    <tr><th>Period</th><th>KPI</th><th>Risk Score</th><th>Level</th><th>Trend</th><th>Satisfaction</th><th>Overtime</th></tr>
    ${records.slice(-6).reverse().map(r => `<tr>
      <td>${window.fmt.month(r.month)} ${r.year}</td>
      <td>${r.kpi?.toFixed(1)||'—'}%</td>
      <td>${r.attrition_risk_score||'—'}%</td>
      <td>${r.risk_level||'—'}</td>
      <td>${r.trend_status||'—'}</td>
      <td>${r.satisfaction_index?.toFixed(0)||'—'}%</td>
      <td>${r.overtime_hours||0}h</td>
    </tr>`).join('')}
  </table>
</div>` : ''}

<div class="footer">JAX Lighting Industries · HR Analytics DSS v1.0 · This report is confidential and for HR use only</div>
</body></html>`;

  const win = window.open('', '_blank');
  win.document.write(html);
  win.document.close();
  setTimeout(() => win.print(), 500);
  if (window.logAudit) window.logAudit('print_employee_report', 'employees', empId, { name: emp.name });
};
