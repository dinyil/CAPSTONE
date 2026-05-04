// ── ATTENDANCE HEATMAP PAGE
export async function renderAttendance(container) {
  const sb = window.APP.supabase;

  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth(); // 0-indexed

  const startDate = new Date(year, month - 2, 1).toISOString().slice(0, 10);
  const endDate = new Date(year, month + 1, 0).toISOString().slice(0, 10);

  const [{ data: records }, { data: employees }] = await Promise.all([
    sb.from('attendance_records').select('*, employees(name, department, shop_id, shops(name))')
      .gte('date', startDate).lte('date', endDate).order('date'),
    sb.from('employees').select('id, name, department, shop_id, shops(name)').eq('status', 'Active').order('name')
  ]);

  // Build date map
  const dateMap = {};
  (records || []).forEach(r => {
    if (!dateMap[r.date]) dateMap[r.date] = {};
    dateMap[r.date][r.employee_id] = r.status;
  });

  // Build months array (last 3 months)
  const months = [];
  for (let i = 2; i >= 0; i--) {
    const d = new Date(year, month - i, 1);
    months.push({ year: d.getFullYear(), month: d.getMonth(), name: d.toLocaleString('default', { month: 'long', year: 'numeric' }) });
  }

  // Stats
  const totalRecords = (records || []).length;
  const presentCount = (records || []).filter(r => r.status === 'Present').length;
  const absentCount = (records || []).filter(r => r.status === 'Absent').length;
  const lateCount = (records || []).filter(r => r.status === 'Late').length;
  const attendanceRate = totalRecords > 0 ? Math.round(presentCount / totalRecords * 100) : 0;

  container.innerHTML = `
<div class="page-view">
  <div class="section-header" style="margin-bottom:20px">
    <div>
      <div class="section-title">Attendance Heatmap</div>
      <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px">Daily attendance tracking — last 3 months</div>
    </div>
    <div class="section-actions">
      <select class="form-control" id="att-dept-filter" style="width:auto" onchange="filterAttendance()">
        <option value="">All Departments</option>
        ${[...new Set((employees||[]).map(e => e.department))].map(d => `<option value="${d}">${d}</option>`).join('')}
      </select>
      <button class="btn btn-primary" onclick="openLogAttendanceModal()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        Log Attendance
      </button>
    </div>
  </div>

  <!-- Stats -->
  <div class="stats-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:20px">
    <div class="stat-card green">
      <div class="stat-label">Attendance Rate</div>
      <div class="stat-value" style="color:var(--green)">${attendanceRate}%</div>
      <div class="stat-meta">Last 3 months</div>
    </div>
    <div class="stat-card accent">
      <div class="stat-label">Present Days</div>
      <div class="stat-value">${presentCount}</div>
      <div class="stat-meta">Total records</div>
    </div>
    <div class="stat-card red">
      <div class="stat-label">Absences</div>
      <div class="stat-value" style="color:var(--red)">${absentCount}</div>
      <div class="stat-meta">Employee-days absent</div>
    </div>
    <div class="stat-card yellow">
      <div class="stat-label">Late Arrivals</div>
      <div class="stat-value" style="color:var(--yellow)">${lateCount}</div>
      <div class="stat-meta">This period</div>
    </div>
  </div>

  <!-- Legend -->
  <div style="display:flex;align-items:center;gap:16px;margin-bottom:16px;padding:12px 16px;background:var(--bg-card);border-radius:10px;border:1px solid var(--border)">
    <span style="font-size:0.78rem;color:var(--text-muted);font-weight:600">Legend:</span>
    ${[['Present','#10b981'],['Absent','#ef4444'],['Late','#f59e0b'],['Half-Day','#3b82f6'],['Leave','#8b5cf6'],['No Data','#1e2333']].map(([l,c]) =>
      `<div style="display:flex;align-items:center;gap:5px"><div style="width:14px;height:14px;border-radius:3px;background:${c}"></div><span style="font-size:0.72rem;color:var(--text-secondary)">${l}</span></div>`
    ).join('')}
  </div>

  <!-- Heatmap per Month -->
  ${months.map(m => renderMonthHeatmap(m, employees || [], dateMap)).join('')}
</div>`;

  window._attendanceEmployees = employees || [];
  window._attendanceDateMap = dateMap;
}

function statusColor(s) {
  if (!s) return '#1a1f2e';
  switch(s) {
    case 'Present': return '#10b981';
    case 'Absent': return '#ef4444';
    case 'Late': return '#f59e0b';
    case 'Half-Day': return '#3b82f6';
    case 'Leave': return '#8b5cf6';
    default: return '#1e2333';
  }
}

function renderMonthHeatmap({ year, month, name }, employees, dateMap) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => {
    const d = new Date(year, month, i + 1);
    return { day: i + 1, date: d.toISOString().slice(0, 10), dow: d.getDay() };
  });

  return `
  <div class="card" style="margin-bottom:16px">
    <div class="card-header">
      <div><div class="card-title">${name}</div><div class="card-subtitle">${daysInMonth} days · ${employees.length} employees</div></div>
    </div>
    <div class="card-body" style="overflow-x:auto">
      <div style="min-width:max-content">
        <!-- Day headers -->
        <div style="display:flex;gap:2px;margin-bottom:6px;padding-left:160px">
          ${days.map(d => `
            <div style="width:22px;text-align:center;flex-shrink:0">
              <div style="font-size:0.55rem;color:var(--text-muted)">${['S','M','T','W','T','F','S'][d.dow]}</div>
              <div style="font-size:0.6rem;color:${d.dow===0||d.dow===6?'var(--text-muted)':'var(--text-secondary)'};font-weight:${d.day===new Date().getDate()&&month===new Date().getMonth()&&year===new Date().getFullYear()?700:400}">${d.day}</div>
            </div>`).join('')}
        </div>
        <!-- Employee rows -->
        ${employees.slice(0, 30).map(emp => `
        <div style="display:flex;align-items:center;gap:2px;margin-bottom:3px">
          <div style="width:155px;flex-shrink:0;display:flex;align-items:center;gap:6px;padding-right:6px">
            <div class="emp-avatar" style="width:20px;height:20px;font-size:0.5rem;border-radius:5px;flex-shrink:0">${window.fmt.initials(emp.name)}</div>
            <div style="font-size:0.68rem;color:var(--text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:130px">${emp.name}</div>
          </div>
          ${days.map(d => {
            const status = (dateMap[d.date] || {})[emp.id];
            const bg = statusColor(status);
            return `<div style="width:22px;height:22px;border-radius:4px;background:${bg};flex-shrink:0;cursor:pointer;transition:transform 0.15s" title="${emp.name} · ${d.date} · ${status||'No data'}" onmouseenter="this.style.transform='scale(1.3)'" onmouseleave="this.style.transform='scale(1)'"></div>`;
          }).join('')}
        </div>`).join('')}
        ${employees.length > 30 ? `<div style="font-size:0.75rem;color:var(--text-muted);padding:8px 0 4px 160px">+${employees.length - 30} more employees…</div>` : ''}
      </div>
    </div>
  </div>`;
}

window.filterAttendance = function() {
  const dept = document.getElementById('att-dept-filter')?.value || '';
  const allEmps = window._attendanceEmployees || [];
  const filtered = dept ? allEmps.filter(e => e.department === dept) : allEmps;
  // Re-render just updates — for simplicity navigate
  navigate('attendance');
};

window.openLogAttendanceModal = function() {
  const employees = window._attendanceEmployees || [];
  const today = new Date().toISOString().slice(0,10);
  window.openModal(`
    <div class="modal">
      <div class="modal-header"><span class="modal-title">Log Attendance</span><button class="btn btn-ghost btn-icon" onclick="closeModal()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div>
      <div class="modal-body">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Employee *</label>
            <select class="form-control" id="att-emp-id">
              <option value="">— Select Employee —</option>
              ${employees.map(e => `<option value="${e.id}">${e.name}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Date *</label>
            <input class="form-control" id="att-date" type="date" value="${today}"/>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Status *</label>
          <select class="form-control" id="att-status">
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
            <option value="Late">Late</option>
            <option value="Half-Day">Half-Day</option>
            <option value="Leave">Leave</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Notes</label>
          <input class="form-control" id="att-notes" placeholder="Optional notes…"/>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="saveAttendance()">Save Record</button>
      </div>
    </div>`);
};

window.saveAttendance = async function() {
  const sb = window.APP.supabase;
  const emp_id = document.getElementById('att-emp-id').value;
  const date = document.getElementById('att-date').value;
  const status = document.getElementById('att-status').value;
  const notes = document.getElementById('att-notes').value;
  if (!emp_id || !date) { window.showToast('Employee and date are required', 'error'); return; }
  try {
    await sb.from('attendance_records').upsert([{ employee_id: emp_id, date, status, notes: notes || null }], { onConflict: 'employee_id,date' });
    if (window.logAudit) window.logAudit('log_attendance', 'attendance_records', null, { date, status });
    window.showToast('Attendance logged successfully', 'success');
    window.closeModal();
    navigate('attendance');
  } catch(e) { window.showToast(e.message, 'error'); }
};
