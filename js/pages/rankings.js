// ── RANKINGS PAGE (Top Performers + High-Risk Leaderboard)
export async function renderRankings(container) {
  const sb = window.APP.supabase;
  const year = window.APP.currentYear;
  const month = window.APP.currentMonth;

  const { data: records } = await sb.from('monthly_records')
    .select('*, employees(name, department, role, status, shop_id, shops(name))')
    .eq('year', year).eq('month', month);

  const active = (records || []).filter(r => r.employees?.status === 'Active');
  const topKPI = [...active].sort((a, b) => (b.kpi || 0) - (a.kpi || 0)).slice(0, 10);
  const highRisk = [...active].sort((a, b) => (b.attrition_risk_score || 0) - (a.attrition_risk_score || 0)).filter(r => r.risk_level === 'High' || r.risk_level === 'Medium').slice(0, 10);
  const mostImproved = [...active].filter(r => r.trend_status === 'Improving').sort((a, b) => (b.kpi || 0) - (a.kpi || 0)).slice(0, 5);
  const declining = [...active].filter(r => r.trend_status === 'Declining').sort((a, b) => (a.kpi || 0) - (b.kpi || 0)).slice(0, 5);

  container.innerHTML = `
<div class="page-view">
  <div class="section-header">
    <div>
      <div class="section-title">Rankings & Leaderboard</div>
      <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px">${window.fmt.month(month)} ${year} · ${active.length} employees</div>
    </div>
    <div class="section-actions">
      <select class="form-control" id="rank-month" style="width:auto" onchange="rankChangePeriod()">
        ${[1,2,3,4,5,6,7,8,9,10,11,12].map(m=>`<option value="${m}" ${m===month?'selected':''}>${window.fmt.month(m)}</option>`).join('')}
      </select>
      <select class="form-control" id="rank-year" style="width:auto" onchange="rankChangePeriod()">
        ${[year-1,year,year+1].map(y=>`<option value="${y}" ${y===year?'selected':''}>${y}</option>`).join('')}
      </select>
    </div>
  </div>

  <div class="grid-2" style="margin-bottom:16px">
    <!-- Top Performers -->
    <div class="card">
      <div class="card-header">
        <div><div class="card-title">🏆 Top Performers</div><div class="card-subtitle">Highest KPI this month</div></div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>#</th><th>Employee</th><th>Shop</th><th>KPI</th><th>Trend</th></tr></thead>
          <tbody>
            ${topKPI.map((r, i) => `<tr>
              <td>
                <div style="width:24px;height:24px;border-radius:50%;background:${i===0?'#f59e0b':i===1?'#94a3b8':i===2?'#cd7c2f':'var(--bg-secondary)'};color:${i<3?'#fff':'var(--text-muted)'};display:flex;align-items:center;justify-content:center;font-size:0.72rem;font-weight:700">${i+1}</div>
              </td>
              <td>
                <div class="td-primary">${r.employees?.name||'—'}</div>
                <div style="font-size:0.7rem;color:var(--text-muted)">${r.employees?.department||''}</div>
              </td>
              <td style="font-size:0.78rem">${r.employees?.shops?.name||'—'}</td>
              <td>
                <div style="display:flex;align-items:center;gap:6px">
                  <div class="progress-bar" style="width:50px"><div class="progress-fill" style="width:${r.kpi||0}%;background:${window.kpiColor(r.kpi)}"></div></div>
                  <span style="font-weight:700;color:${window.kpiColor(r.kpi)};font-size:0.85rem">${window.fmt.dec(r.kpi)}%</span>
                </div>
              </td>
              <td>${window.fmt.trendBadge(r.trend_status)}</td>
            </tr>`).join('')}
            ${!topKPI.length ? `<tr><td colspan="5" style="padding:24px;text-align:center;color:var(--text-muted)">No data for this period</td></tr>` : ''}
          </tbody>
        </table>
      </div>
    </div>

    <!-- High Risk Ranking -->
    <div class="card">
      <div class="card-header">
        <div><div class="card-title">🔴 Attrition Risk Ranking</div><div class="card-subtitle">Highest attrition probability</div></div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>#</th><th>Employee</th><th>Shop</th><th>Risk Score</th><th>Level</th></tr></thead>
          <tbody>
            ${highRisk.map((r, i) => `<tr>
              <td><span style="font-weight:700;color:${window.riskColor(r.risk_level)};font-size:0.85rem">${i+1}</span></td>
              <td>
                <div class="td-primary">${r.employees?.name||'—'}</div>
                <div style="font-size:0.7rem;color:var(--text-muted)">${r.employees?.role||''}</div>
              </td>
              <td style="font-size:0.78rem">${r.employees?.shops?.name||'—'}</td>
              <td>
                <div style="display:flex;align-items:center;gap:6px">
                  <div class="risk-meter">
                    <div class="risk-bar"><div class="risk-fill" style="width:${r.attrition_risk_score||0}%;background:${window.riskColor(r.risk_level)}"></div></div>
                  </div>
                  <span style="font-weight:700;color:${window.riskColor(r.risk_level)};font-size:0.85rem">${r.attrition_risk_score||0}</span>
                </div>
              </td>
              <td>${window.fmt.riskBadge(r.risk_level)}</td>
            </tr>`).join('')}
            ${!highRisk.length ? `<tr><td colspan="5" style="padding:24px;text-align:center;color:var(--text-muted)">No high/medium risk employees this period</td></tr>` : ''}
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="grid-2">
    <!-- Most Improved -->
    <div class="card">
      <div class="card-header"><div class="card-title">📈 Most Improved</div><div class="card-subtitle">Improving trend · top KPI</div></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Employee</th><th>Dept</th><th>KPI</th></tr></thead>
          <tbody>
            ${mostImproved.map(r=>`<tr>
              <td><div class="td-primary">${r.employees?.name||'—'}</div></td>
              <td style="font-size:0.78rem">${r.employees?.department||'—'}</td>
              <td><span style="color:var(--green);font-weight:700">${window.fmt.dec(r.kpi)}%</span></td>
            </tr>`).join('')}
            ${!mostImproved.length?`<tr><td colspan="3" style="padding:16px;text-align:center;color:var(--text-muted)">No improving employees this period</td></tr>`:''}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Declining Performers -->
    <div class="card">
      <div class="card-header"><div class="card-title">📉 Needs Attention</div><div class="card-subtitle">Declining trend · low KPI</div></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Employee</th><th>Dept</th><th>KPI</th><th>Risk</th></tr></thead>
          <tbody>
            ${declining.map(r=>`<tr>
              <td><div class="td-primary">${r.employees?.name||'—'}</div></td>
              <td style="font-size:0.78rem">${r.employees?.department||'—'}</td>
              <td><span style="color:${window.kpiColor(r.kpi)};font-weight:700">${window.fmt.dec(r.kpi)}%</span></td>
              <td>${window.fmt.riskBadge(r.risk_level)}</td>
            </tr>`).join('')}
            ${!declining.length?`<tr><td colspan="4" style="padding:16px;text-align:center;color:var(--text-muted)">No declining employees this period</td></tr>`:''}
          </tbody>
        </table>
      </div>
    </div>
  </div>
</div>`;
}

window.rankChangePeriod = function() {
  window.APP.currentMonth = parseInt(document.getElementById('rank-month').value);
  window.APP.currentYear = parseInt(document.getElementById('rank-year').value);
  navigate('rankings');
};
