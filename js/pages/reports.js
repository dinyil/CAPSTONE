// ── REPORTS PAGE
export async function renderReports(container) {
  const sb = window.APP.supabase;
  const year = window.APP.currentYear;
  const month = window.APP.currentMonth;

  const [{ data: records }, { data: employees }, { data: shops }] = await Promise.all([
    sb.from('monthly_records')
      .select('*, employees(name, department, role, status, shop_id, shops(name))')
      .eq('year', year).eq('month', month),
    sb.from('employees').select('id, status, department, shop_id'),
    sb.from('shops').select('id, name')
  ]);

  const active = (records || []).filter(r => r.employees?.status === 'Active');
  const total = active.length;
  const avgKPI = total ? active.reduce((s,r)=>(s+(r.kpi||0)),0)/total : 0;
  const avgRisk = total ? active.reduce((s,r)=>(s+(r.attrition_risk_score||0)),0)/total : 0;
  const avgSat = total ? active.reduce((s,r)=>(s+(r.satisfaction_index||0)),0)/total : 0;
  const highRisk = active.filter(r=>r.risk_level==='High').length;
  const declining = active.filter(r=>r.trend_status==='Declining').length;

  container.innerHTML = `
<div class="page-view">
  <div class="section-header">
    <div class="section-title">HR Reports</div>
    <div class="section-actions">
      <select class="form-control" id="rpt-month" style="width:auto" onchange="rptChangePeriod()">
        ${[1,2,3,4,5,6,7,8,9,10,11,12].map(m=>`<option value="${m}" ${m===month?'selected':''}>${window.fmt.month(m)}</option>`).join('')}
      </select>
      <select class="form-control" id="rpt-year" style="width:auto" onchange="rptChangePeriod()">
        ${[year-1,year,year+1].map(y=>`<option value="${y}" ${y===year?'selected':''}>${y}</option>`).join('')}
      </select>
      <button class="btn btn-secondary" onclick="exportCSV()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        Export CSV
      </button>
    </div>
  </div>

  <!-- Executive Summary -->
  <div class="card" style="margin-bottom:16px">
    <div class="card-header">
      <div><div class="card-title">Executive Summary — ${window.fmt.month(month)} ${year}</div><div class="card-subtitle">Auto-generated HR report</div></div>
    </div>
    <div class="card-body">
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:16px">
        ${[
          ['Total Monitored', total, '', 'var(--accent)'],
          ['Avg KPI', `${window.fmt.dec(avgKPI)}%`, '', window.kpiColor(avgKPI)],
          ['Avg Attrition Risk', `${window.fmt.dec(avgRisk)}%`, '', avgRisk > 60 ? 'var(--red)' : avgRisk > 40 ? 'var(--yellow)' : 'var(--green)'],
          ['Avg Satisfaction', `${Math.round(avgSat)}%`, '', 'var(--purple)'],
          ['High Risk Count', highRisk, `${total?Math.round(highRisk/total*100):0}% of workforce`, 'var(--red)'],
          ['Declining Trend', declining, `${total?Math.round(declining/total*100):0}% of workforce`, 'var(--yellow)']
        ].map(([l,v,m,c])=>`
          <div style="background:var(--bg-secondary);border-radius:8px;padding:14px;border:1px solid var(--border)">
            <div style="font-size:0.68rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px">${l}</div>
            <div style="font-size:1.6rem;font-weight:800;color:${c};margin:6px 0 2px;line-height:1">${v}</div>
            ${m?`<div style="font-size:0.72rem;color:var(--text-muted)">${m}</div>`:''}
          </div>`).join('')}
      </div>

      <!-- Summary text -->
      <div style="background:var(--bg-secondary);border-radius:8px;padding:16px;border:1px solid var(--border);font-size:0.83rem;line-height:1.7;color:var(--text-secondary)">
        ${generateSummaryText(total, avgKPI, avgRisk, highRisk, declining, total-highRisk-active.filter(r=>r.risk_level==='Medium').length, month, year)}
      </div>
    </div>
  </div>

  <!-- Full Report Table -->
  <div class="card" style="margin-bottom:16px">
    <div class="card-header">
      <div class="card-title">Full Monthly HR Report</div>
      <div class="search-box">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input type="text" id="rpt-search" placeholder="Search…" oninput="filterReport()"/>
      </div>
    </div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Employee</th><th>Dept</th><th>Shop</th><th>KPI</th>
            <th>Satisfaction</th><th>Engagement</th><th>Workload</th>
            <th>Risk Score</th><th>Risk Level</th><th>Trend</th><th>Label</th>
          </tr>
        </thead>
        <tbody id="rpt-tbody"></tbody>
      </table>
    </div>
  </div>

  <!-- Shop Summary -->
  <div class="card">
    <div class="card-header"><div class="card-title">Shop-Level Summary</div></div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Shop</th><th>Employees</th><th>Avg KPI</th><th>Avg Risk</th><th>High Risk</th><th>Declining</th><th>Health</th></tr></thead>
        <tbody>
          ${generateShopRows(active, shops||[])}
        </tbody>
      </table>
    </div>
  </div>
</div>`;

  window._rptRecords = active;
  renderReportRows(active);
}

function generateSummaryText(total, avgKPI, avgRisk, highRisk, declining, low, month, year) {
  if (!total) return `No data available for ${window.fmt.month(month)} ${year}. Please upload monthly records to generate a report.`;
  const kpiStatus = avgKPI >= 80 ? 'strong' : avgKPI >= 65 ? 'moderate' : 'below target';
  const riskStatus = highRisk > total * 0.2 ? 'concerning' : highRisk > total * 0.1 ? 'manageable' : 'low';
  return `For <strong style="color:var(--text-primary)">${window.fmt.month(month)} ${year}</strong>, JAX Lighting Industries monitored 
    <strong style="color:var(--text-primary)">${total} active employees</strong> across all shops. 
    Overall workforce KPI performance is <strong style="color:var(--text-primary)">${kpiStatus}</strong> at an average of 
    <strong style="color:var(--text-primary)">${window.fmt.dec(avgKPI)}%</strong>. 
    Attrition risk levels are <strong style="color:var(--text-primary)">${riskStatus}</strong>, with 
    <strong style="color:var(--red)">${highRisk} high-risk employees</strong> (${total?Math.round(highRisk/total*100):0}% of workforce) requiring immediate HR intervention. 
    <strong style="color:var(--yellow)">${declining} employees</strong> show a declining performance trend. 
    <strong style="color:var(--green)">${low} employees</strong> are classified as low-risk and performing within acceptable thresholds. 
    It is recommended that HR prioritize high-risk intervention cases and review workload distribution for employees showing overtime patterns.`;
}

function generateShopRows(active, shops) {
  const shopMap = {};
  shops.forEach(s => { shopMap[s.id] = { name: s.name, total: 0, kpiSum: 0, riskSum: 0, high: 0, declining: 0 }; });
  active.forEach(r => {
    const sid = r.employees?.shop_id;
    if (!sid || !shopMap[sid]) return;
    shopMap[sid].total++;
    shopMap[sid].kpiSum += (r.kpi||0);
    shopMap[sid].riskSum += (r.attrition_risk_score||0);
    if (r.risk_level==='High') shopMap[sid].high++;
    if (r.trend_status==='Declining') shopMap[sid].declining++;
  });
  return Object.values(shopMap).filter(s=>s.total>0).map(s=>{
    const avgK = s.total?s.kpiSum/s.total:0;
    const avgR = s.total?s.riskSum/s.total:0;
    const health = avgK>=75&&avgR<40 ? 'Healthy' : avgK>=55||avgR<60 ? 'Warning' : 'Critical';
    const hBadge = health==='Healthy'?'badge-green':health==='Warning'?'badge-yellow':'badge-red';
    return `<tr>
      <td class="td-primary">${s.name}</td>
      <td>${s.total}</td>
      <td><span style="color:${window.kpiColor(avgK)};font-weight:600">${window.fmt.dec(avgK)}%</span></td>
      <td><span style="color:${avgR>60?'var(--red)':avgR>40?'var(--yellow)':'var(--green)'};font-weight:600">${window.fmt.dec(avgR)}%</span></td>
      <td><span style="color:var(--red)">${s.high}</span></td>
      <td><span style="color:var(--yellow)">${s.declining}</span></td>
      <td><span class="badge ${hBadge}">${health}</span></td>
    </tr>`;
  }).join('') || '<tr><td colspan="7" style="padding:16px;text-align:center;color:var(--text-muted)">No shop data available</td></tr>';
}

function renderReportRows(list) {
  const tbody = document.getElementById('rpt-tbody');
  if (!tbody) return;
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="11" style="padding:24px;text-align:center;color:var(--text-muted)">No report data for this period</td></tr>`;
    return;
  }
  tbody.innerHTML = list.map(r=>`
    <tr>
      <td class="td-primary" style="white-space:nowrap">${r.employees?.name||'—'}</td>
      <td style="font-size:0.78rem">${r.employees?.department||'—'}</td>
      <td style="font-size:0.78rem">${r.employees?.shops?.name||'—'}</td>
      <td><span style="color:${window.kpiColor(r.kpi)};font-weight:600">${window.fmt.dec(r.kpi)}%</span></td>
      <td>${Math.round(r.satisfaction_index||0)}%</td>
      <td>${Math.round(r.engagement_index||0)}%</td>
      <td>${Math.round(r.workload_pressure||0)}%</td>
      <td><span style="font-weight:700;color:${window.riskColor(r.risk_level)}">${r.attrition_risk_score||0}</span></td>
      <td>${window.fmt.riskBadge(r.risk_level)}</td>
      <td>${window.fmt.trendBadge(r.trend_status)}</td>
      <td>${r.predicted_label===1?'<span class="badge badge-red">Leave</span>':'<span class="badge badge-green">Stay</span>'}</td>
    </tr>`).join('');
}

window.filterReport = function() {
  const q = (document.getElementById('rpt-search')?.value||'').toLowerCase();
  const filtered = (window._rptRecords||[]).filter(r =>
    !q || (r.employees?.name||'').toLowerCase().includes(q) ||
    (r.employees?.department||'').toLowerCase().includes(q) ||
    (r.employees?.shops?.name||'').toLowerCase().includes(q)
  );
  renderReportRows(filtered);
};

window.rptChangePeriod = function() {
  window.APP.currentMonth = parseInt(document.getElementById('rpt-month').value);
  window.APP.currentYear = parseInt(document.getElementById('rpt-year').value);
  navigate('reports');
};

window.exportCSV = function() {
  const records = window._rptRecords || [];
  if (!records.length) { window.showToast('No data to export', 'warning'); return; }
  const headers = ['Name','Department','Shop','KPI','Satisfaction','Engagement','Workload','Risk Score','Risk Level','Trend','Predicted Label'];
  const rows = records.map(r => [
    r.employees?.name||'', r.employees?.department||'', r.employees?.shops?.name||'',
    r.kpi||0, Math.round(r.satisfaction_index||0), Math.round(r.engagement_index||0),
    Math.round(r.workload_pressure||0), r.attrition_risk_score||0,
    r.risk_level||'', r.trend_status||'', r.predicted_label===1?'Will Leave':'Will Stay'
  ]);
  const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `JAX_Report_${window.APP.currentYear}_${String(window.APP.currentMonth).padStart(2,'0')}.csv`;
  a.click();
  window.showToast('Report exported as CSV', 'success');
};
