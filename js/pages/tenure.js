// ── TENURE TRACKER PAGE
export async function renderTenure(container) {
  const sb = window.APP.supabase;
  const today = new Date();

  const { data: employees } = await sb.from('employees')
    .select('*, shops(name)').not('hire_date', 'is', null).order('hire_date');

  // Compute tenure for each employee
  const enriched = (employees || []).map(e => {
    const hireDate = new Date(e.hire_date);
    const diffMs = today - hireDate;
    const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const years = Math.floor(totalDays / 365.25);
    const months = Math.floor((totalDays % 365.25) / 30.44);
    const nextMilestone = [1, 2, 3, 5, 7, 10, 15, 20].find(m => m > years) || null;
    const daysToNext = nextMilestone ? Math.ceil((new Date(hireDate.getFullYear() + nextMilestone, hireDate.getMonth(), hireDate.getDate()) - today) / (1000 * 60 * 60 * 24)) : null;
    return { ...e, years, months, totalDays, nextMilestone, daysToNext };
  });

  // Sort by tenure descending
  enriched.sort((a, b) => b.totalDays - a.totalDays);

  // Stats
  const avgTenureYears = enriched.length ? (enriched.reduce((s, e) => s + e.years + e.months / 12, 0) / enriched.length).toFixed(1) : 0;
  const veterans = enriched.filter(e => e.years >= 5).length;
  const upcoming = enriched.filter(e => e.daysToNext !== null && e.daysToNext <= 90).sort((a, b) => a.daysToNext - b.daysToNext);
  const newHires = enriched.filter(e => e.totalDays <= 365);

  // Distribution
  const dist = { '<1yr': 0, '1-3yr': 0, '3-5yr': 0, '5-10yr': 0, '10+yr': 0 };
  enriched.forEach(e => {
    if (e.years < 1) dist['<1yr']++;
    else if (e.years < 3) dist['1-3yr']++;
    else if (e.years < 5) dist['3-5yr']++;
    else if (e.years < 10) dist['5-10yr']++;
    else dist['10+yr']++;
  });

  container.innerHTML = `
<div class="page-view">
  <div class="section-header" style="margin-bottom:20px">
    <div>
      <div class="section-title">Employee Tenure Tracker</div>
      <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px">Workforce longevity & milestone management</div>
    </div>
    <div class="section-actions">
      <select class="form-control" id="tenure-sort" style="width:auto" onchange="sortTenure()">
        <option value="desc">Longest First</option>
        <option value="asc">Newest First</option>
        <option value="upcoming">Upcoming Milestones</option>
      </select>
    </div>
  </div>

  <!-- Stats -->
  <div class="stats-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:20px">
    <div class="stat-card accent">
      <div class="stat-label">Avg Tenure</div>
      <div class="stat-value">${avgTenureYears}<span style="font-size:1rem">yr</span></div>
      <div class="stat-meta">Company average</div>
    </div>
    <div class="stat-card purple">
      <div class="stat-label">Veterans (5yr+)</div>
      <div class="stat-value" style="color:var(--purple)">${veterans}</div>
      <div class="stat-meta">${enriched.length ? Math.round(veterans/enriched.length*100) : 0}% of workforce</div>
    </div>
    <div class="stat-card yellow">
      <div class="stat-label">Upcoming Milestones</div>
      <div class="stat-value" style="color:var(--yellow)">${upcoming.length}</div>
      <div class="stat-meta">Within 90 days</div>
    </div>
    <div class="stat-card green">
      <div class="stat-label">New Hires</div>
      <div class="stat-value" style="color:var(--green)">${newHires.length}</div>
      <div class="stat-meta">Less than 1 year</div>
    </div>
  </div>

  <div class="grid-2" style="align-items:start;margin-bottom:16px">
    <!-- Tenure Distribution -->
    <div class="card">
      <div class="card-header"><div><div class="card-title">Tenure Distribution</div><div class="card-subtitle">Workforce by years of service</div></div></div>
      <div class="card-body" style="height:200px"><canvas id="tenure-chart"></canvas></div>
    </div>

    <!-- Upcoming Milestones -->
    <div class="card">
      <div class="card-header"><div><div class="card-title">🏆 Upcoming Milestones</div><div class="card-subtitle">Within next 90 days</div></div></div>
      <div class="card-body" style="max-height:200px;overflow-y:auto">
        ${upcoming.length ? upcoming.slice(0,8).map(e => `
          <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border)">
            <div style="display:flex;align-items:center;gap:8px">
              <div class="emp-avatar" style="width:28px;height:28px;font-size:0.65rem;border-radius:7px">${window.fmt.initials(e.name)}</div>
              <div>
                <div style="font-size:0.82rem;font-weight:600;color:var(--text-primary)">${e.name}</div>
                <div style="font-size:0.7rem;color:var(--text-muted)">${e.shops?.name||'—'}</div>
              </div>
            </div>
            <div style="text-align:right">
              <div style="font-size:0.78rem;font-weight:700;color:var(--yellow)">${e.nextMilestone} Year${e.nextMilestone > 1 ? 's' : ''}</div>
              <div style="font-size:0.68rem;color:var(--text-muted)">in ${e.daysToNext} day${e.daysToNext !== 1 ? 's' : ''}</div>
            </div>
          </div>`).join('')
        : '<div style="text-align:center;padding:20px;color:var(--text-muted);font-size:0.82rem">No milestones in the next 90 days</div>'}
      </div>
    </div>
  </div>

  <!-- Full Employee Tenure Table -->
  <div class="card">
    <div class="card-header">
      <div><div class="card-title">Employee Tenure Directory</div><div class="card-subtitle">${enriched.length} employees with hire dates</div></div>
    </div>
    <div class="table-wrap">
      <table id="tenure-table">
        <thead>
          <tr>
            <th>Employee</th>
            <th>Shop</th>
            <th>Hire Date</th>
            <th>Tenure</th>
            <th>Progress</th>
            <th>Next Milestone</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody id="tenure-tbody">
          ${enriched.map(e => {
            const pct = Math.min(100, e.nextMilestone ? (e.years / e.nextMilestone * 100) : 100);
            const badge = e.years >= 10 ? '<span class="badge badge-purple">🏅 10yr+</span>' :
              e.years >= 5 ? '<span class="badge badge-blue">⭐ Veteran</span>' :
              e.years >= 3 ? '<span class="badge badge-green">✅ Established</span>' :
              e.totalDays <= 365 ? '<span class="badge badge-yellow">🌱 New Hire</span>' :
              '<span class="badge badge-gray">Growing</span>';
            return `<tr>
              <td>
                <div style="display:flex;align-items:center;gap:8px">
                  <div class="emp-avatar" style="width:32px;height:32px;font-size:0.72rem;border-radius:8px">${window.fmt.initials(e.name)}</div>
                  <div><div class="td-primary">${e.name}</div><div style="font-size:0.7rem;color:var(--text-muted)">${e.role||''} · ${e.department||''}</div></div>
                </div>
              </td>
              <td style="font-size:0.78rem">${e.shops?.name||'—'}</td>
              <td style="font-size:0.78rem">${e.hire_date}</td>
              <td>
                <div style="font-weight:700;color:var(--accent)">${e.years}y ${e.months}m</div>
                <div style="font-size:0.68rem;color:var(--text-muted)">${e.totalDays} days</div>
              </td>
              <td>
                <div style="width:80px">
                  <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:var(--accent)"></div></div>
                  <div style="font-size:0.6rem;color:var(--text-muted);margin-top:2px">${pct.toFixed(0)}% to ${e.nextMilestone||'max'}yr</div>
                </div>
              </td>
              <td>${e.nextMilestone ? `<span style="font-size:0.78rem;color:var(--yellow)">${e.nextMilestone}yr · ${e.daysToNext}d away</span>` : '<span style="font-size:0.72rem;color:var(--text-muted)">Long-tenured</span>'}</td>
              <td>${badge}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  </div>
</div>`;

  window._tenureData = enriched;

  setTimeout(() => {
    const ctx = document.getElementById('tenure-chart');
    if (!ctx) return;
    const labels = Object.keys(dist);
    const data = Object.values(dist);
    new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{ label: 'Employees', data, backgroundColor: ['#f59e0b','#3b82f6','#10b981','#8b5cf6','#1db31d'], borderRadius: 6, borderWidth: 0 }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, ticks: { color: '#545d72', font: { size: 10 } }, grid: { color: '#1e2333' } },
          x: { ticks: { color: '#8b92a5', font: { size: 10 } }, grid: { display: false } }
        }
      }
    });
  }, 100);
}

window.sortTenure = function() {
  const val = document.getElementById('tenure-sort')?.value;
  let sorted = [...(window._tenureData || [])];
  if (val === 'asc') sorted.sort((a, b) => a.totalDays - b.totalDays);
  else if (val === 'desc') sorted.sort((a, b) => b.totalDays - a.totalDays);
  else if (val === 'upcoming') sorted.sort((a, b) => (a.daysToNext||9999) - (b.daysToNext||9999));

  const tbody = document.getElementById('tenure-tbody');
  if (!tbody) return;
  tbody.innerHTML = sorted.map(e => {
    const pct = Math.min(100, e.nextMilestone ? (e.years / e.nextMilestone * 100) : 100);
    const badge = e.years >= 10 ? '<span class="badge badge-purple">🏅 10yr+</span>' :
      e.years >= 5 ? '<span class="badge badge-blue">⭐ Veteran</span>' :
      e.years >= 3 ? '<span class="badge badge-green">✅ Established</span>' :
      e.totalDays <= 365 ? '<span class="badge badge-yellow">🌱 New Hire</span>' :
      '<span class="badge badge-gray">Growing</span>';
    return `<tr>
      <td>
        <div style="display:flex;align-items:center;gap:8px">
          <div class="emp-avatar" style="width:32px;height:32px;font-size:0.72rem;border-radius:8px">${window.fmt.initials(e.name)}</div>
          <div><div class="td-primary">${e.name}</div><div style="font-size:0.7rem;color:var(--text-muted)">${e.role||''}</div></div>
        </div>
      </td>
      <td style="font-size:0.78rem">${e.shops?.name||'—'}</td>
      <td style="font-size:0.78rem">${e.hire_date}</td>
      <td><div style="font-weight:700;color:var(--accent)">${e.years}y ${e.months}m</div><div style="font-size:0.68rem;color:var(--text-muted)">${e.totalDays} days</div></td>
      <td><div style="width:80px"><div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:var(--accent)"></div></div><div style="font-size:0.6rem;color:var(--text-muted);margin-top:2px">${pct.toFixed(0)}% to ${e.nextMilestone||'max'}yr</div></div></td>
      <td>${e.nextMilestone ? `<span style="font-size:0.78rem;color:var(--yellow)">${e.nextMilestone}yr · ${e.daysToNext}d away</span>` : '<span style="font-size:0.72rem;color:var(--text-muted)">Long-tenured</span>'}</td>
      <td>${badge}</td>
    </tr>`;
  }).join('');
};
