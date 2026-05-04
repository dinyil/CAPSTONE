// ── PREDICTIONS PAGE (ML Results)
export async function renderPredictions(container) {
  const sb = window.APP.supabase;
  const year = window.APP.currentYear;
  const month = window.APP.currentMonth;

  const { data: records } = await sb.from('monthly_records')
    .select('*, employees(name, department, role, status, shop_id, shops(name))')
    .eq('year', year).eq('month', month)
    .order('attrition_risk_score', { ascending: false });

  const active = (records || []).filter(r => r.employees?.status === 'Active');
  const high = active.filter(r => r.risk_level === 'High');
  const med = active.filter(r => r.risk_level === 'Medium');
  const low = active.filter(r => r.risk_level === 'Low');

  container.innerHTML = `
<div class="page-view">
  <div class="section-header">
    <div>
      <div class="section-title">Attrition Predictions</div>
      <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px">ML-powered risk assessment — ${window.fmt.month(month)} ${year}</div>
    </div>
    <div class="section-actions">
      <select class="form-control" id="pred-month" style="width:auto" onchange="predChangePeriod()">
        ${[1,2,3,4,5,6,7,8,9,10,11,12].map(m=>`<option value="${m}" ${m===month?'selected':''}>${window.fmt.month(m)}</option>`).join('')}
      </select>
      <select class="form-control" id="pred-year" style="width:auto" onchange="predChangePeriod()">
        ${[year-1,year,year+1].map(y=>`<option value="${y}" ${y===year?'selected':''}>${y}</option>`).join('')}
      </select>
      <select class="form-control" id="pred-risk-filter" style="width:auto" onchange="filterPredictions()">
        <option value="">All Risk Levels</option>
        <option value="High">High Risk</option>
        <option value="Medium">Medium Risk</option>
        <option value="Low">Low Risk</option>
      </select>
    </div>
  </div>

  <!-- Summary cards -->
  <div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
    <div class="stat-card red">
      <div class="stat-label">High Risk</div>
      <div class="stat-value" style="color:var(--red)">${high.length}</div>
      <div class="stat-meta">Probability ≥ 70%</div>
    </div>
    <div class="stat-card yellow">
      <div class="stat-label">Medium Risk</div>
      <div class="stat-value" style="color:var(--yellow)">${med.length}</div>
      <div class="stat-meta">Probability 40–69%</div>
    </div>
    <div class="stat-card green">
      <div class="stat-label">Low Risk</div>
      <div class="stat-value" style="color:var(--green)">${low.length}</div>
      <div class="stat-meta">Probability &lt; 40%</div>
    </div>
    <div class="stat-card accent">
      <div class="stat-label">Predicted to Leave</div>
      <div class="stat-value">${active.filter(r=>r.predicted_label===1).length}</div>
      <div class="stat-meta">Based on ML model</div>
    </div>
  </div>

  <!-- Charts -->
  <div class="grid-2" style="margin-bottom:16px">
    <div class="card">
      <div class="card-header"><div class="card-title">Risk Distribution</div></div>
      <div class="card-body" style="height:200px"><canvas id="pred-dist-chart"></canvas></div>
    </div>
    <div class="card">
      <div class="card-header"><div class="card-title">Attrition Probability Distribution</div></div>
      <div class="card-body" style="height:200px"><canvas id="pred-prob-chart"></canvas></div>
    </div>
  </div>

  <!-- ML Models info banner -->
  <div class="alert-banner alert-info" style="margin-bottom:16px">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
    <span><strong>ML Ensemble Model:</strong> Predictions combine Logistic Regression (baseline), Random Forest (classification), and XGBoost (gradient boosting) for final risk scores. Time series analysis detects performance trend direction.</span>
  </div>

  <!-- Full predictions table -->
  <div class="card">
    <div class="card-header">
      <div><div class="card-title">Prediction Results</div><div class="card-subtitle" id="pred-count">${active.length} employees</div></div>
      <div style="display:flex;gap:8px">
        <div class="search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" id="pred-search" placeholder="Search…" oninput="filterPredictions()"/>
        </div>
      </div>
    </div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Employee</th><th>Department</th><th>Shop</th>
            <th>KPI</th><th>Attrition Prob.</th><th>Risk Score</th>
            <th>Risk Level</th><th>Trend</th><th>LR Prob.</th><th>Predicted Label</th>
          </tr>
        </thead>
        <tbody id="pred-tbody"></tbody>
      </table>
    </div>
  </div>
</div>`;

  window._predRecords = active;
  renderPredRows(active);

  setTimeout(() => {
    renderPredDistChart(high.length, med.length, low.length);
    renderPredProbChart(active);
  }, 50);
}

function renderPredRows(list) {
  const tbody = document.getElementById('pred-tbody');
  if (!tbody) return;
  const cnt = document.getElementById('pred-count');
  if (cnt) cnt.textContent = `${list.length} employees`;
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="10" style="padding:32px;text-align:center;color:var(--text-muted)">No prediction data for this period. Upload monthly records to generate predictions.</td></tr>`;
    return;
  }
  tbody.innerHTML = list.map(r => `
    <tr>
      <td>
        <div style="display:flex;align-items:center;gap:8px">
          <div class="risk-dot ${(r.risk_level||'low').toLowerCase()}"></div>
          <div><div class="td-primary">${r.employees?.name||'—'}</div><div style="font-size:0.7rem;color:var(--text-muted)">${r.employees?.role||''}</div></div>
        </div>
      </td>
      <td>${r.employees?.department||'—'}</td>
      <td style="font-size:0.78rem">${r.employees?.shops?.name||'—'}</td>
      <td>
        <div style="display:flex;align-items:center;gap:6px">
          <div class="progress-bar" style="width:50px"><div class="progress-fill" style="width:${r.kpi||0}%;background:${window.kpiColor(r.kpi)}"></div></div>
          <span style="font-weight:600;color:${window.kpiColor(r.kpi)};font-size:0.8rem">${window.fmt.dec(r.kpi)}%</span>
        </div>
      </td>
      <td>
        <div class="risk-meter">
          <div class="risk-bar"><div class="risk-fill" style="width:${Math.round((r.attrition_probability||0)*100)}%;background:${window.riskColor(r.risk_level)}"></div></div>
          <span style="color:${window.riskColor(r.risk_level)};font-weight:600;font-size:0.8rem">${((r.attrition_probability||0)*100).toFixed(1)}%</span>
        </div>
      </td>
      <td><span style="font-size:1.1rem;font-weight:800;color:${window.riskColor(r.risk_level)}">${r.attrition_risk_score||0}</span><span style="font-size:0.7rem;color:var(--text-muted)">/100</span></td>
      <td>${window.fmt.riskBadge(r.risk_level)}</td>
      <td>${window.fmt.trendBadge(r.trend_status)}</td>
      <td style="font-size:0.78rem;color:var(--text-secondary)">${((r.attrition_probability||0)*100).toFixed(1)}%</td>
      <td>${r.predicted_label === 1 ? '<span class="badge badge-red">Will Leave</span>' : '<span class="badge badge-green">Will Stay</span>'}</td>
    </tr>`).join('');
}

window.filterPredictions = function() {
  const q = (document.getElementById('pred-search')?.value || '').toLowerCase();
  const risk = document.getElementById('pred-risk-filter')?.value || '';
  const list = (window._predRecords || []).filter(r =>
    (!q || (r.employees?.name||'').toLowerCase().includes(q) || (r.employees?.department||'').toLowerCase().includes(q)) &&
    (!risk || r.risk_level === risk)
  );
  renderPredRows(list);
};

window.predChangePeriod = function() {
  window.APP.currentMonth = parseInt(document.getElementById('pred-month').value);
  window.APP.currentYear = parseInt(document.getElementById('pred-year').value);
  navigate('predictions');
};

function renderPredDistChart(h, m, l) {
  const ctx = document.getElementById('pred-dist-chart');
  if (!ctx) return;
  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['High', 'Medium', 'Low'],
      datasets: [{ data: [h, m, l], backgroundColor: ['rgba(239,68,68,0.85)','rgba(245,158,11,0.85)','rgba(16,185,129,0.85)'], borderWidth: 2 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '65%',
      plugins: { legend: { position: 'right', labels: { color: '#8b92a5', font: { size: 11 } } } }
    }
  });
}

function renderPredProbChart(records) {
  const ctx = document.getElementById('pred-prob-chart');
  if (!ctx) return;
  const buckets = { '0-20': 0, '21-40': 0, '41-60': 0, '61-80': 0, '81-100': 0 };
  records.forEach(r => {
    const p = (r.attrition_probability || 0) * 100;
    if (p <= 20) buckets['0-20']++;
    else if (p <= 40) buckets['21-40']++;
    else if (p <= 60) buckets['41-60']++;
    else if (p <= 80) buckets['61-80']++;
    else buckets['81-100']++;
  });
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: Object.keys(buckets),
      datasets: [{ label: 'Employees', data: Object.values(buckets), backgroundColor: ['rgba(16,185,129,0.7)','rgba(16,185,129,0.7)','rgba(245,158,11,0.7)','rgba(239,68,68,0.7)','rgba(239,68,68,0.9)'], borderRadius: 6 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { beginAtZero: true, grid: { color: '#1e2333' }, ticks: { color: '#545d72', font: { size: 10 } } },
        x: { grid: { display: false }, ticks: { color: '#8b92a5', font: { size: 10 }, callback: v => v + '%' } }
      }
    }
  });
}
