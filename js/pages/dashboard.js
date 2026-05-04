// ── DASHBOARD PAGE
export async function renderDashboard(container) {
  const sb = window.APP.supabase;
  const year = window.APP.currentYear;
  const month = window.APP.currentMonth;

  // Fetch data
  const [{ data: records }, { data: alerts }, { data: recs }] = await Promise.all([
    sb.from('monthly_records')
      .select('*, employees(name, department, role, status, shops(name))')
      .eq('year', year).eq('month', month),
    sb.from('alerts').select('id').eq('is_read', false),
    sb.from('recommendations').select('id').eq('status', 'Pending')
  ]);

  const active = (records || []).filter(r => r.employees?.status === 'Active');
  const total = active.length;
  const high = active.filter(r => r.risk_level === 'High').length;
  const med = active.filter(r => r.risk_level === 'Medium').length;
  const low = active.filter(r => r.risk_level === 'Low').length;
  const avgKPI = total ? (active.reduce((s, r) => s + (r.kpi || 0), 0) / total) : 0;
  const avgRisk = total ? (active.reduce((s, r) => s + (r.attrition_risk_score || 0), 0) / total) : 0;
  const declining = active.filter(r => r.trend_status === 'Declining').length;
  const improving = active.filter(r => r.trend_status === 'Improving').length;

  // Shop breakdown
  const shopMap = {};
  active.forEach(r => {
    const s = r.employees?.shops?.name || 'Unknown';
    if (!shopMap[s]) shopMap[s] = { total: 0, high: 0, kpiSum: 0 };
    shopMap[s].total++;
    if (r.risk_level === 'High') shopMap[s].high++;
    shopMap[s].kpiSum += (r.kpi || 0);
  });

  // Top performers & high risk
  const sorted = [...active].sort((a, b) => (b.kpi || 0) - (a.kpi || 0));
  const topPerformers = sorted.slice(0, 5);
  const highRiskEmps = [...active].filter(r => r.risk_level === 'High')
    .sort((a, b) => (b.attrition_risk_score || 0) - (a.attrition_risk_score || 0)).slice(0, 5);

  const monthName = window.fmt.month(month);

  container.innerHTML = `
<div class="page-view">
  <!-- Period selector -->
  <div class="section-header" style="margin-bottom:20px">
    <div>
      <div class="section-title">Overview — ${monthName} ${year}</div>
      <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px">Monthly HR analytics snapshot</div>
    </div>
    <div class="section-actions">
      <select class="form-control" id="dash-month" style="width:auto" onchange="dashChangePeriod()">
        ${[1,2,3,4,5,6,7,8,9,10,11,12].map(m => `<option value="${m}" ${m===month?'selected':''}>${window.fmt.month(m)}</option>`).join('')}
      </select>
      <select class="form-control" id="dash-year" style="width:auto" onchange="dashChangePeriod()">
        ${[year-1,year,year+1].map(y => `<option value="${y}" ${y===year?'selected':''}>${y}</option>`).join('')}
      </select>
    </div>
  </div>

  <!-- KPI STATS -->
  <div class="stats-grid">
    <div class="stat-card accent">
      <div class="stat-icon"><svg viewBox="0 0 24 24" fill="currentColor" width="32" height="32"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/></svg></div>
      <div class="stat-label">Total Monitored</div>
      <div class="stat-value" data-target="${total}" style="">${total}</div>
      <div class="stat-meta">Active employees this month</div>
    </div>
    <div class="stat-card red">
      <div class="stat-icon"><svg viewBox="0 0 24 24" fill="currentColor" width="32" height="32"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg></div>
      <div class="stat-label">High Risk</div>
      <div class="stat-value" data-target="${high}" style="color:var(--red)">${high}</div>
      <div class="stat-meta">${total ? Math.round(high/total*100) : 0}% of workforce</div>
    </div>
    <div class="stat-card yellow">
      <div class="stat-icon"><svg viewBox="0 0 24 24" fill="currentColor" width="32" height="32"><circle cx="12" cy="12" r="10"/></svg></div>
      <div class="stat-label">Medium Risk</div>
      <div class="stat-value" data-target="${med}" style="color:var(--yellow)">${med}</div>
      <div class="stat-meta">${total ? Math.round(med/total*100) : 0}% of workforce</div>
    </div>
    <div class="stat-card green">
      <div class="stat-icon"><svg viewBox="0 0 24 24" fill="currentColor" width="32" height="32"><polyline points="20 6 9 17 4 12"/></svg></div>
      <div class="stat-label">Avg KPI Score</div>
      <div class="stat-value" data-target="${avgKPI.toFixed(1)}" data-float="true" data-suffix="%" style="color:var(--green)">${window.fmt.dec(avgKPI)}%</div>
      <div class="stat-meta">Company-wide average</div>
    </div>
    <div class="stat-card purple">
      <div class="stat-icon"><svg viewBox="0 0 24 24" fill="currentColor" width="32" height="32"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg></div>
      <div class="stat-label">Avg Attrition Risk</div>
      <div class="stat-value" data-target="${avgRisk.toFixed(1)}" data-float="true" data-suffix="%" style="color:var(--purple)">${window.fmt.dec(avgRisk)}%</div>
      <div class="stat-meta">Predicted risk score</div>
    </div>
    <div class="stat-card yellow">
      <div class="stat-icon"><svg viewBox="0 0 24 24" fill="currentColor" width="32" height="32"><line x1="12" y1="20" x2="12" y2="4"/></svg></div>
      <div class="stat-label">Declining Trend</div>
      <div class="stat-value" style="color:var(--yellow)">${declining}</div>
      <div class="stat-meta">${improving} improving this month</div>
    </div>
    <div class="stat-card red">
      <div class="stat-icon"><svg viewBox="0 0 24 24" fill="currentColor" width="32" height="32"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/></svg></div>
      <div class="stat-label">Unread Alerts</div>
      <div class="stat-value" style="color:var(--red)">${(alerts||[]).length}</div>
      <div class="stat-meta">Require attention</div>
    </div>
    <div class="stat-card accent">
      <div class="stat-icon"><svg viewBox="0 0 24 24" fill="currentColor" width="32" height="32"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></div>
      <div class="stat-label">Pending Recs</div>
      <div class="stat-value">${(recs||[]).length}</div>
      <div class="stat-meta">HR actions needed</div>
    </div>
  </div>

  <!-- CHARTS ROW -->
  <div class="grid-2" style="margin-bottom:16px">
    <div class="card">
      <div class="card-header">
        <div><div class="card-title">Risk Distribution</div><div class="card-subtitle">By risk level</div></div>
      </div>
      <div class="card-body" style="height:220px;display:flex;align-items:center;justify-content:center">
        <canvas id="risk-chart"></canvas>
      </div>
    </div>
    <div class="card">
      <div class="card-header">
        <div><div class="card-title">Shop Performance</div><div class="card-subtitle">Avg KPI by shop</div></div>
      </div>
      <div class="card-body" style="height:220px">
        <canvas id="shop-chart"></canvas>
      </div>
    </div>
  </div>

  <!-- TABLES ROW -->
  <div class="grid-2" style="margin-bottom:16px">
    <!-- Top Performers -->
    <div class="card">
      <div class="card-header">
        <div><div class="card-title">Top Performers</div><div class="card-subtitle">Highest KPI this month</div></div>
        <button class="btn btn-ghost btn-sm" onclick="navigate('employees')">View All</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Employee</th><th>KPI</th><th>Risk</th><th>Trend</th></tr></thead>
          <tbody>
            ${topPerformers.length ? topPerformers.map(r => `
              <tr>
                <td>
                  <div style="display:flex;align-items:center;gap:8px">
                    <div class="emp-avatar" style="width:30px;height:30px;font-size:0.7rem;border-radius:8px">${window.fmt.initials(r.employees?.name)}</div>
                    <div><div class="td-primary">${r.employees?.name||'—'}</div><div style="font-size:0.7rem;color:var(--text-muted)">${r.employees?.department||''}</div></div>
                  </div>
                </td>
                <td>
                  <div style="display:flex;flex-direction:column;gap:4px">
                    <span style="font-weight:600;color:${window.kpiColor(r.kpi)}">${window.fmt.pct(r.kpi)}</span>
                    <div class="progress-bar" style="width:80px"><div class="progress-fill" style="width:${r.kpi||0}%;background:${window.kpiColor(r.kpi)}"></div></div>
                  </div>
                </td>
                <td>${window.fmt.riskBadge(r.risk_level)}</td>
                <td>${window.fmt.trendBadge(r.trend_status)}</td>
              </tr>`).join('') : '<tr><td colspan="4" class="empty-state" style="padding:24px;text-align:center;color:var(--text-muted)">No data for this period</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>

    <!-- High Risk Employees -->
    <div class="card">
      <div class="card-header">
        <div><div class="card-title">High Risk Employees</div><div class="card-subtitle">Immediate attention required</div></div>
        <button class="btn btn-ghost btn-sm" onclick="navigate('predictions')">View All</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Employee</th><th>Risk Score</th><th>Shop</th><th>Trend</th></tr></thead>
          <tbody>
            ${highRiskEmps.length ? highRiskEmps.map(r => `
              <tr>
                <td>
                  <div style="display:flex;align-items:center;gap:8px">
                    <div class="risk-dot high"></div>
                    <div><div class="td-primary">${r.employees?.name||'—'}</div><div style="font-size:0.7rem;color:var(--text-muted)">${r.employees?.role||''}</div></div>
                  </div>
                </td>
                <td>
                  <div class="risk-meter">
                    <div class="risk-bar"><div class="risk-fill" style="width:${r.attrition_risk_score||0}%;background:var(--red)"></div></div>
                    <span class="risk-label" style="color:var(--red)">${r.attrition_risk_score||0}%</span>
                  </div>
                </td>
                <td style="font-size:0.78rem">${r.employees?.shops?.name||'—'}</td>
                <td>${window.fmt.trendBadge(r.trend_status)}</td>
              </tr>`).join('') : '<tr><td colspan="4" style="padding:24px;text-align:center;color:var(--text-muted);font-size:0.82rem">No high-risk employees this period</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <!-- SHOP BREAKDOWN -->
  <div class="card">
    <div class="card-header">
      <div><div class="card-title">Shop Breakdown</div><div class="card-subtitle">Performance by location</div></div>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Shop</th><th>Employees</th><th>Avg KPI</th><th>High Risk</th><th>Risk Rate</th><th>Status</th></tr></thead>
        <tbody>
          ${Object.keys(shopMap).length ? Object.entries(shopMap).map(([name, s]) => {
            const avgK = s.total ? s.kpiSum / s.total : 0;
            const rateP = s.total ? Math.round(s.high / s.total * 100) : 0;
            return `<tr>
              <td class="td-primary">${name}</td>
              <td>${s.total}</td>
              <td>
                <div style="display:flex;align-items:center;gap:8px">
                  <div class="progress-bar" style="width:60px"><div class="progress-fill" style="width:${avgK}%;background:${window.kpiColor(avgK)}"></div></div>
                  <span style="color:${window.kpiColor(avgK)};font-weight:600">${window.fmt.dec(avgK)}%</span>
                </div>
              </td>
              <td><span style="color:var(--red);font-weight:600">${s.high}</span></td>
              <td>${rateP}%</td>
              <td>${rateP > 30 ? '<span class="badge badge-red">Critical</span>' : rateP > 15 ? '<span class="badge badge-yellow">Warning</span>' : '<span class="badge badge-green">Healthy</span>'}</td>
            </tr>`;
          }).join('') : '<tr><td colspan="6" style="padding:24px;text-align:center;color:var(--text-muted);font-size:0.82rem">No shop data available for this period</td></tr>'}
        </tbody>
      </table>
    </div>
  </div>
</div>`;

  // Render charts
  setTimeout(() => {
    renderRiskChart(high, med, low);
    renderShopChart(shopMap);
    animateCounters();
  }, 50);
}

// Animated counter utility
function animateCounters() {
  document.querySelectorAll('.stat-value[data-target]').forEach(el => {
    const target = parseFloat(el.dataset.target);
    const isFloat = el.dataset.float === 'true';
    const suffix = el.dataset.suffix || '';
    const color = el.style.color;
    let start = 0;
    const duration = 900;
    const step = 16;
    const steps = duration / step;
    const increment = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = (isFloat ? current.toFixed(1) : Math.round(current)) + suffix;
      if (color) el.style.color = color;
    }, step);
  });
}


function renderRiskChart(high, med, low) {
  const ctx = document.getElementById('risk-chart');
  if (!ctx) return;
  if (ctx._chart) ctx._chart.destroy();
  ctx._chart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['High Risk', 'Medium Risk', 'Low Risk'],
      datasets: [{
        data: [high, med, low],
        backgroundColor: ['rgba(239,68,68,0.85)', 'rgba(245,158,11,0.85)', 'rgba(16,185,129,0.85)'],
        borderColor: ['#ef4444', '#f59e0b', '#10b981'],
        borderWidth: 2
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      cutout: '68%',
      plugins: {
        legend: { position: 'right', labels: { color: '#8b92a5', font: { size: 11, family: 'Inter' }, padding: 12 } }
      }
    }
  });
}

function renderShopChart(shopMap) {
  const ctx = document.getElementById('shop-chart');
  if (!ctx) return;
  if (ctx._chart) ctx._chart.destroy();
  const labels = Object.keys(shopMap);
  const data = labels.map(l => shopMap[l].total ? shopMap[l].kpiSum / shopMap[l].total : 0);
  ctx._chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Avg KPI %',
        data,
        backgroundColor: 'rgba(59,130,246,0.7)',
        borderColor: '#3b82f6',
        borderWidth: 2,
        borderRadius: 6
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { beginAtZero: true, max: 100, grid: { color: '#1e2333' }, ticks: { color: '#545d72', font: { size: 10 } } },
        x: { grid: { display: false }, ticks: { color: '#8b92a5', font: { size: 10 } } }
      }
    }
  });
}

window.dashChangePeriod = function() {
  window.APP.currentMonth = parseInt(document.getElementById('dash-month').value);
  window.APP.currentYear = parseInt(document.getElementById('dash-year').value);
  document.getElementById('current-period').textContent = `${window.fmt.month(window.APP.currentMonth)} ${window.APP.currentYear}`;
  navigate('dashboard');
};
