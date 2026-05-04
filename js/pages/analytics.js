// ── ANALYTICS PAGE (KPI & Descriptive Analytics)
export async function renderAnalytics(container) {
  const sb = window.APP.supabase;
  const year = window.APP.currentYear;
  const month = window.APP.currentMonth;

  const [{ data: records }, { data: allRecords }] = await Promise.all([
    sb.from('monthly_records')
      .select('*, employees(name, department, role, status, shop_id, shops(name))')
      .eq('year', year).eq('month', month),
    sb.from('monthly_records')
      .select('month, year, kpi, performance_score, satisfaction_index, engagement_index, attrition_risk_score, employees(status)')
      .eq('year', year).order('month')
  ]);

  const active = (records || []).filter(r => r.employees?.status === 'Active');

  // Monthly trends
  const monthlyMap = {};
  (allRecords || []).filter(r => r.employees?.status === 'Active').forEach(r => {
    const k = r.month;
    if (!monthlyMap[k]) monthlyMap[k] = { kpiSum: 0, riskSum: 0, satSum: 0, count: 0 };
    monthlyMap[k].kpiSum += (r.kpi || 0);
    monthlyMap[k].riskSum += (r.attrition_risk_score || 0);
    monthlyMap[k].satSum += (r.satisfaction_index || 0);
    monthlyMap[k].count++;
  });
  const trendMonths = Object.keys(monthlyMap).sort((a,b)=>a-b);

  // Department breakdown
  const deptMap = {};
  active.forEach(r => {
    const d = r.employees?.department || 'Unknown';
    if (!deptMap[d]) deptMap[d] = { kpiSum: 0, count: 0, high: 0, declining: 0 };
    deptMap[d].kpiSum += (r.kpi || 0);
    deptMap[d].count++;
    if (r.risk_level === 'High') deptMap[d].high++;
    if (r.trend_status === 'Declining') deptMap[d].declining++;
  });

  container.innerHTML = `
<div class="page-view">
  <div class="section-header">
    <div>
      <div class="section-title">KPI Analytics</div>
      <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px">Descriptive & Trend Analysis — ${year}</div>
    </div>
    <div class="section-actions">
      <div class="tabs" style="margin-bottom:0">
        <button class="tab-btn active" id="tab-overview" onclick="switchAnalyticsTab('overview')">Overview</button>
        <button class="tab-btn" id="tab-dept" onclick="switchAnalyticsTab('dept')">By Department</button>
        <button class="tab-btn" id="tab-shop" onclick="switchAnalyticsTab('shop')">Shop vs Shop</button>
        <button class="tab-btn" id="tab-comparison" onclick="switchAnalyticsTab('comparison')">Employee Compare</button>
      </div>
    </div>
  </div>

  <!-- OVERVIEW TAB -->
  <div id="analytics-overview">
    <!-- Monthly KPI Trend -->
    <div class="card" style="margin-bottom:16px">
      <div class="card-header">
        <div><div class="card-title">Monthly KPI Trend — ${year}</div><div class="card-subtitle">Average KPI, Satisfaction & Risk Score</div></div>
      </div>
      <div class="card-body" style="height:260px"><canvas id="kpi-trend-chart"></canvas></div>
    </div>

    <div class="grid-2" style="margin-bottom:16px">
      <!-- KPI Distribution -->
      <div class="card">
        <div class="card-header"><div class="card-title">KPI Score Distribution</div><div class="card-subtitle">${window.fmt.month(month)} ${year}</div></div>
        <div class="card-body" style="height:200px"><canvas id="kpi-dist-chart"></canvas></div>
      </div>
      <!-- Engagement vs KPI -->
      <div class="card">
        <div class="card-header"><div class="card-title">Engagement vs KPI</div><div class="card-subtitle">Scatter analysis</div></div>
        <div class="card-body" style="height:200px"><canvas id="scatter-chart"></canvas></div>
      </div>
    </div>

    <!-- Overtime & Workload -->
    <div class="card" style="margin-bottom:16px">
      <div class="card-header"><div class="card-title">Workload Pressure Distribution</div><div class="card-subtitle">${window.fmt.month(month)} ${year}</div></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Employee</th><th>Shop</th><th>Overtime Hours</th><th>Workload Pressure</th><th>KPI</th><th>Risk</th></tr></thead>
          <tbody>
            ${[...active].sort((a,b)=>(b.workload_pressure||0)-(a.workload_pressure||0)).slice(0,10).map(r=>`
            <tr>
              <td class="td-primary">${r.employees?.name||'—'}</td>
              <td style="font-size:0.78rem">${r.employees?.shops?.name||'—'}</td>
              <td>${r.overtime_hours||0}h</td>
              <td>
                <div style="display:flex;align-items:center;gap:8px">
                  <div class="progress-bar" style="width:80px"><div class="progress-fill" style="width:${r.workload_pressure||0}%;background:${(r.workload_pressure||0)>70?'var(--red)':'var(--yellow)'}"></div></div>
                  <span style="font-weight:600;font-size:0.8rem;color:${(r.workload_pressure||0)>70?'var(--red)':'var(--text-secondary)'}">${Math.round(r.workload_pressure||0)}%</span>
                </div>
              </td>
              <td><span style="color:${window.kpiColor(r.kpi)};font-weight:600">${window.fmt.dec(r.kpi)}%</span></td>
              <td>${window.fmt.riskBadge(r.risk_level)}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <!-- DEPARTMENT TAB -->
  <div id="analytics-dept" style="display:none">
    <div class="grid-2" style="margin-bottom:16px">
      <div class="card">
        <div class="card-header"><div class="card-title">Avg KPI by Department</div></div>
        <div class="card-body" style="height:220px"><canvas id="dept-kpi-chart"></canvas></div>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">High Risk by Department</div></div>
        <div class="card-body" style="height:220px"><canvas id="dept-risk-chart"></canvas></div>
      </div>
    </div>
    <div class="card">
      <div class="card-header"><div class="card-title">Department Breakdown</div></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Department</th><th>Headcount</th><th>Avg KPI</th><th>High Risk</th><th>Declining</th><th>Health</th></tr></thead>
          <tbody>
            ${Object.entries(deptMap).sort((a,b)=>b[1].kpiSum/b[1].count - a[1].kpiSum/a[1].count).map(([d,s])=>{
              const avg = s.count ? s.kpiSum/s.count : 0;
              const health = avg >= 75 ? 'Healthy' : avg >= 55 ? 'Warning' : 'Critical';
              const hColor = avg >= 75 ? 'badge-green' : avg >= 55 ? 'badge-yellow' : 'badge-red';
              return `<tr>
                <td class="td-primary">${d}</td>
                <td>${s.count}</td>
                <td><span style="color:${window.kpiColor(avg)};font-weight:600">${window.fmt.dec(avg)}%</span></td>
                <td><span style="color:var(--red)">${s.high}</span></td>
                <td><span style="color:var(--yellow)">${s.declining}</span></td>
                <td><span class="badge ${hColor}">${health}</span></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <!-- SHOP TAB -->
  <div id="analytics-shop" style="display:none">
    <div class="grid-2" style="margin-bottom:16px">
      <div class="card">
        <div class="card-header"><div class="card-title">Avg KPI by Shop</div></div>
        <div class="card-body" style="height:220px"><canvas id="shop-kpi-chart"></canvas></div>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">High Risk by Shop</div></div>
        <div class="card-body" style="height:220px"><canvas id="shop-risk-chart"></canvas></div>
      </div>
    </div>
    <div class="card">
      <div class="card-header"><div class="card-title">Shop vs Shop Summary</div></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Shop</th><th>Employees</th><th>Avg KPI</th><th>Avg Risk</th><th>High Risk</th><th>Declining</th><th>Overtime Avg</th><th>Health</th></tr></thead>
          <tbody id="shop-compare-tbody"></tbody>
        </table>
      </div>
    </div>
  </div>

  <!-- COMPARE TAB -->
  <div id="analytics-comparison" style="display:none">
    <div class="card" style="margin-bottom:16px">
      <div class="card-body">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Employee A</label>
            <select class="form-control" id="cmp-emp-a" onchange="updateComparison()">
              <option value="">Select employee…</option>
              ${active.map(r=>`<option value="${r.employee_id}">${r.employees?.name||r.employee_id}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Employee B</label>
            <select class="form-control" id="cmp-emp-b" onchange="updateComparison()">
              <option value="">Select employee…</option>
              ${active.map(r=>`<option value="${r.employee_id}">${r.employees?.name||r.employee_id}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>
    </div>
    <div id="comparison-result" style="display:none">
      <div class="card">
        <div class="card-header"><div class="card-title">Side-by-Side Comparison</div></div>
        <div class="card-body" style="height:280px"><canvas id="cmp-chart"></canvas></div>
      </div>
    </div>
  </div>
</div>`;

  window._analyticsActive = active;
  window._deptMap = deptMap;
  window._trendMonths = trendMonths;
  window._monthlyMap = monthlyMap;

  setTimeout(() => {
    renderKPITrendChart(trendMonths, monthlyMap);
    renderKPIDistChart(active);
    renderScatterChart(active);
  }, 50);
}

window.switchAnalyticsTab = function(tab) {
  ['overview','dept','shop','comparison'].forEach(t => {
    const el = document.getElementById(`analytics-${t}`);
    const btn = document.getElementById(`tab-${t}`);
    if (el) el.style.display = t === tab ? 'block' : 'none';
    if (btn) btn.classList.toggle('active', t === tab);
  });
  if (tab === 'dept') setTimeout(() => { renderDeptCharts(window._deptMap); }, 50);
  if (tab === 'shop') setTimeout(() => { renderShopCharts(window._analyticsActive || []); }, 50);
};

window.updateComparison = function() {
  const idA = document.getElementById('cmp-emp-a').value;
  const idB = document.getElementById('cmp-emp-b').value;
  if (!idA || !idB || idA === idB) return;
  const active = window._analyticsActive || [];
  const a = active.find(r => r.employee_id === idA);
  const b = active.find(r => r.employee_id === idB);
  if (!a || !b) return;
  document.getElementById('comparison-result').style.display = 'block';
  setTimeout(() => {
    const ctx = document.getElementById('cmp-chart');
    if (!ctx) return;
    if (ctx._chart) ctx._chart.destroy();
    const metrics = ['KPI', 'Satisfaction', 'Engagement', 'Perf Score', 'Risk Score'];
    const aVals = [a.kpi||0, a.satisfaction_index||0, a.engagement_index||0, a.performance_score||0, a.attrition_risk_score||0];
    const bVals = [b.kpi||0, b.satisfaction_index||0, b.engagement_index||0, b.performance_score||0, b.attrition_risk_score||0];
    ctx._chart = new Chart(ctx, {
      type: 'radar',
      data: {
        labels: metrics,
        datasets: [
          { label: a.employees?.name||'A', data: aVals, borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.12)', borderWidth: 2, pointRadius: 4 },
          { label: b.employees?.name||'B', data: bVals, borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,0.12)', borderWidth: 2, pointRadius: 4 }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        scales: { r: { min: 0, max: 100, grid: { color: '#1e2333' }, ticks: { color: '#545d72', font: { size: 9 } }, pointLabels: { color: '#8b92a5', font: { size: 11 } } } },
        plugins: { legend: { labels: { color: '#8b92a5' } } }
      }
    });
  }, 100);
};

function renderKPITrendChart(months, map) {
  const ctx = document.getElementById('kpi-trend-chart');
  if (!ctx) return;
  const labels = months.map(m => window.fmt.month(parseInt(m)).slice(0,3));
  new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label: 'Avg KPI %', data: months.map(m => map[m].count ? map[m].kpiSum/map[m].count : 0), borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.06)', tension: 0.4, fill: true, borderWidth: 2 },
        { label: 'Avg Satisfaction', data: months.map(m => map[m].count ? map[m].satSum/map[m].count : 0), borderColor: '#8b5cf6', backgroundColor: 'rgba(139,92,246,0.06)', tension: 0.4, fill: false, borderWidth: 2 },
        { label: 'Avg Risk Score', data: months.map(m => map[m].count ? map[m].riskSum/map[m].count : 0), borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,0.06)', tension: 0.4, fill: false, borderWidth: 2, borderDash: [4,4] }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { labels: { color: '#8b92a5', font: { size: 11 } } } },
      scales: {
        y: { beginAtZero: true, max: 100, grid: { color: '#1e2333' }, ticks: { color: '#545d72', font: { size: 10 } } },
        x: { grid: { display: false }, ticks: { color: '#8b92a5', font: { size: 10 } } }
      }
    }
  });
}

function renderKPIDistChart(records) {
  const ctx = document.getElementById('kpi-dist-chart');
  if (!ctx) return;
  const buckets = { 'Excellent (90+)': 0, 'Good (75-89)': 0, 'Average (60-74)': 0, 'Below (45-59)': 0, 'Critical (<45)': 0 };
  records.forEach(r => {
    const k = r.kpi || 0;
    if (k >= 90) buckets['Excellent (90+)']++;
    else if (k >= 75) buckets['Good (75-89)']++;
    else if (k >= 60) buckets['Average (60-74)']++;
    else if (k >= 45) buckets['Below (45-59)']++;
    else buckets['Critical (<45)']++;
  });
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: Object.keys(buckets),
      datasets: [{ data: Object.values(buckets), backgroundColor: ['rgba(16,185,129,0.8)','rgba(59,130,246,0.8)','rgba(245,158,11,0.8)','rgba(239,68,68,0.7)','rgba(239,68,68,0.9)'], borderRadius: 6, borderWidth: 0 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { beginAtZero: true, grid: { color: '#1e2333' }, ticks: { color: '#545d72', font: { size: 9 } } },
        x: { grid: { display: false }, ticks: { color: '#8b92a5', font: { size: 9 } } }
      }
    }
  });
}

function renderScatterChart(records) {
  const ctx = document.getElementById('scatter-chart');
  if (!ctx) return;
  new Chart(ctx, {
    type: 'scatter',
    data: {
      datasets: [{
        label: 'Employees',
        data: records.map(r => ({ x: r.engagement_index||0, y: r.kpi||0 })),
        backgroundColor: records.map(r => r.risk_level === 'High' ? 'rgba(239,68,68,0.7)' : r.risk_level === 'Medium' ? 'rgba(245,158,11,0.7)' : 'rgba(16,185,129,0.7)'),
        pointRadius: 5
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (ctx) => `Engagement: ${ctx.raw.x.toFixed(0)}% | KPI: ${ctx.raw.y.toFixed(0)}%` } } },
      scales: {
        x: { title: { display: true, text: 'Engagement Index', color: '#545d72', font: { size: 10 } }, grid: { color: '#1e2333' }, ticks: { color: '#545d72', font: { size: 9 } } },
        y: { title: { display: true, text: 'KPI %', color: '#545d72', font: { size: 10 } }, grid: { color: '#1e2333' }, ticks: { color: '#545d72', font: { size: 9 } } }
      }
    }
  });
}

function renderDeptCharts(deptMap) {
  const depts = Object.keys(deptMap);
  const avgKPIs = depts.map(d => deptMap[d].count ? deptMap[d].kpiSum / deptMap[d].count : 0);
  const highRisks = depts.map(d => deptMap[d].high);
  const c1 = document.getElementById('dept-kpi-chart');
  const c2 = document.getElementById('dept-risk-chart');
  if (!c1 || !c2) return;
  [c1, c2].forEach(c => { if (c._chart) c._chart.destroy(); });
  c1._chart = new Chart(c1, {
    type: 'bar',
    data: { labels: depts, datasets: [{ data: avgKPIs, backgroundColor: 'rgba(59,130,246,0.7)', borderRadius: 6 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, max: 100, grid: { color: '#1e2333' }, ticks: { color: '#545d72', font: { size: 9 } } }, x: { grid: { display: false }, ticks: { color: '#8b92a5', font: { size: 9 } } } } }
  });
  c2._chart = new Chart(c2, {
    type: 'bar',
    data: { labels: depts, datasets: [{ data: highRisks, backgroundColor: 'rgba(239,68,68,0.7)', borderRadius: 6 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: '#1e2333' }, ticks: { color: '#545d72', font: { size: 9 } } }, x: { grid: { display: false }, ticks: { color: '#8b92a5', font: { size: 9 } } } } }
  });
}

function renderShopCharts(active) {
  const shopMap = {};
  active.forEach(r => {
    const name = r.employees?.shops?.name || 'Unknown';
    if (!shopMap[name]) shopMap[name] = { kpiSum:0, riskSum:0, otSum:0, count:0, high:0, declining:0 };
    shopMap[name].kpiSum += (r.kpi||0);
    shopMap[name].riskSum += (r.attrition_risk_score||0);
    shopMap[name].otSum += (r.overtime_hours||0);
    shopMap[name].count++;
    if (r.risk_level==='High') shopMap[name].high++;
    if (r.trend_status==='Declining') shopMap[name].declining++;
  });
  const shops = Object.keys(shopMap);
  if (!shops.length) return;

  const c1 = document.getElementById('shop-kpi-chart');
  const c2 = document.getElementById('shop-risk-chart');
  const tbody = document.getElementById('shop-compare-tbody');
  if (!c1 || !c2) return;
  [c1,c2].forEach(c => { if (c._chart) c._chart.destroy(); });

  const avgKPIs = shops.map(s => shopMap[s].count ? shopMap[s].kpiSum/shopMap[s].count : 0);
  const highRisks = shops.map(s => shopMap[s].high);
  const colors = ['rgba(59,130,246,0.7)','rgba(139,92,246,0.7)','rgba(16,185,129,0.7)','rgba(245,158,11,0.7)','rgba(239,68,68,0.7)'];

  c1._chart = new Chart(c1, { type:'bar', data:{ labels:shops, datasets:[{ data:avgKPIs, backgroundColor:colors.slice(0,shops.length), borderRadius:6 }] }, options:{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{display:false} }, scales:{ y:{ beginAtZero:true, max:100, grid:{color:'#1e2333'}, ticks:{color:'#545d72',font:{size:9}} }, x:{ grid:{display:false}, ticks:{color:'#8b92a5',font:{size:9}} } } } });
  c2._chart = new Chart(c2, { type:'bar', data:{ labels:shops, datasets:[{ data:highRisks, backgroundColor:'rgba(239,68,68,0.7)', borderRadius:6 }] }, options:{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{display:false} }, scales:{ y:{ beginAtZero:true, grid:{color:'#1e2333'}, ticks:{color:'#545d72',font:{size:9}} }, x:{ grid:{display:false}, ticks:{color:'#8b92a5',font:{size:9}} } } } });

  if (tbody) {
    tbody.innerHTML = shops.map(s => {
      const d = shopMap[s];
      const avgK = d.count ? d.kpiSum/d.count : 0;
      const avgR = d.count ? d.riskSum/d.count : 0;
      const avgOT = d.count ? d.otSum/d.count : 0;
      const health = avgK>=75&&avgR<40?'Healthy':avgK>=55||avgR<60?'Warning':'Critical';
      const hBadge = health==='Healthy'?'badge-green':health==='Warning'?'badge-yellow':'badge-red';
      return `<tr>
        <td class="td-primary">${s}</td>
        <td>${d.count}</td>
        <td><span style="color:${window.kpiColor(avgK)};font-weight:600">${window.fmt.dec(avgK)}%</span></td>
        <td><span style="color:${avgR>60?'var(--red)':avgR>40?'var(--yellow)':'var(--green)'};font-weight:600">${window.fmt.dec(avgR)}</span></td>
        <td><span style="color:var(--red)">${d.high}</span></td>
        <td><span style="color:var(--yellow)">${d.declining}</span></td>
        <td>${window.fmt.dec(avgOT)}h</td>
        <td><span class="badge ${hBadge}">${health}</span></td>
      </tr>`;
    }).join('');
  }
}
