// ── WHAT-IF SCENARIO SIMULATOR PAGE
import { MLPipeline } from '../ml-engine.js';

export async function renderSimulator(container) {
  const sb = window.APP.supabase;
  const { data: scenarios } = await sb.from('scenarios').select('*').order('created_at', { ascending: false }).limit(20);

  container.innerHTML = `
<div class="page-view">
  <div class="section-header" style="margin-bottom:20px">
    <div>
      <div class="section-title">What-If Scenario Simulator</div>
      <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px">Predict attrition outcomes by adjusting HR parameters in real-time</div>
    </div>
  </div>

  <div class="grid-2" style="align-items:start">
    <!-- INPUT PANEL -->
    <div class="card">
      <div class="card-header">
        <div><div class="card-title">⚙️ Adjust HR Parameters</div><div class="card-subtitle">Slide to simulate changes</div></div>
        <button class="btn btn-ghost btn-sm" onclick="resetSimulator()">Reset</button>
      </div>
      <div class="card-body" style="display:flex;flex-direction:column;gap:16px">

        ${[
          ['job_satisfaction', 'Job Satisfaction', 1, 5, 3.5, 0.1],
          ['work_life_balance', 'Work-Life Balance', 1, 5, 3.5, 0.1],
          ['career_growth', 'Career Growth Opportunity', 1, 5, 3.0, 0.1],
          ['manager_rating', 'Manager Rating', 1, 5, 3.5, 0.1],
        ].map(([id, label, min, max, val, step]) => `
        <div>
          <div style="display:flex;justify-content:space-between;margin-bottom:6px">
            <label style="font-size:0.8rem;font-weight:600;color:var(--text-primary)">${label}</label>
            <span style="font-size:0.8rem;font-weight:700;color:var(--accent)" id="${id}-val">${val}</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            <span style="font-size:0.7rem;color:var(--text-muted)">${min}</span>
            <input type="range" id="sim-${id}" min="${min}" max="${max}" step="${step}" value="${val}"
              style="flex:1;accent-color:var(--accent)"
              oninput="document.getElementById('${id}-val').textContent=parseFloat(this.value).toFixed(1);runSimulation()"/>
            <span style="font-size:0.7rem;color:var(--text-muted)">${max}</span>
          </div>
          ${min === 1 && max === 5 ? `<div style="display:flex;justify-content:space-between;margin-top:2px">
            ${['Very Low','Low','Moderate','High','Very High'].map(l=>`<span style="font-size:0.58rem;color:var(--text-muted)">${l}</span>`).join('')}
          </div>` : ''}
        </div>`).join('')}

        <div style="border-top:1px solid var(--border);padding-top:14px">
          ${[
            ['overtime_hours', 'Monthly Overtime Hours', 0, 80, 20, 1],
            ['tasks_completed', 'Tasks Completed', 0, 50, 25, 1],
            ['tasks_total', 'Tasks Assigned', 10, 60, 30, 1],
          ].map(([id, label, min, max, val, step]) => `
          <div style="margin-bottom:14px">
            <div style="display:flex;justify-content:space-between;margin-bottom:6px">
              <label style="font-size:0.8rem;font-weight:600;color:var(--text-primary)">${label}</label>
              <span style="font-size:0.8rem;font-weight:700;color:var(--accent)" id="${id}-val">${val}</span>
            </div>
            <input type="range" id="sim-${id}" min="${min}" max="${max}" step="${step}" value="${val}"
              style="width:100%;accent-color:var(--accent)"
              oninput="document.getElementById('${id}-val').textContent=this.value;runSimulation()"/>
          </div>`).join('')}
        </div>

        <button class="btn btn-primary" style="width:100%;justify-content:center" onclick="saveScenario()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
          Save This Scenario
        </button>
      </div>
    </div>

    <!-- OUTPUT PANEL -->
    <div style="display:flex;flex-direction:column;gap:16px">
      <!-- Live Prediction -->
      <div class="card" id="sim-result-card">
        <div class="card-header">
          <div><div class="card-title">📊 Live Prediction</div><div class="card-subtitle">Updates as you adjust sliders</div></div>
        </div>
        <div class="card-body" id="sim-output">
          <div style="text-align:center;padding:40px;color:var(--text-muted)">
            <div style="font-size:2.5rem;margin-bottom:8px">🎛️</div>
            <div>Adjust the sliders to see attrition predictions</div>
          </div>
        </div>
      </div>

      <!-- Saved Scenarios -->
      <div class="card">
        <div class="card-header">
          <div><div class="card-title">💾 Saved Scenarios</div><div class="card-subtitle">${(scenarios||[]).length} saved</div></div>
        </div>
        <div class="card-body" id="scenarios-list" style="max-height:300px;overflow-y:auto">
          ${(scenarios||[]).length ? (scenarios||[]).map(s => {
            const r = s.results || {};
            const riskColor = r.risk_level === 'High' ? 'var(--red)' : r.risk_level === 'Medium' ? 'var(--yellow)' : 'var(--green)';
            return `
            <div style="border:1px solid var(--border);border-radius:8px;padding:10px 12px;margin-bottom:8px;cursor:pointer;transition:background 0.2s" onmouseenter="this.style.background='var(--bg-secondary)'" onmouseleave="this.style.background='transparent'" onclick="loadScenario('${s.id}')">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
                <div style="font-size:0.85rem;font-weight:600;color:var(--text-primary)">${s.name}</div>
                <span style="font-size:0.72rem;font-weight:700;color:${riskColor}">${r.risk_level||'—'} Risk</span>
              </div>
              <div style="font-size:0.72rem;color:var(--text-muted)">${s.description || ''} · ${new Date(s.created_at).toLocaleDateString()}</div>
              ${r.attrition_probability !== undefined ? `<div style="margin-top:6px;display:flex;gap:12px">
                <span style="font-size:0.7rem;color:var(--text-secondary)">Attrition Prob: <strong style="color:${riskColor}">${(r.attrition_probability*100).toFixed(1)}%</strong></span>
                <span style="font-size:0.7rem;color:var(--text-secondary)">KPI: <strong style="color:var(--accent)">${r.kpi?.toFixed(1)||'—'}%</strong></span>
              </div>` : ''}
            </div>`;
          }).join('') : '<div style="text-align:center;padding:20px;color:var(--text-muted);font-size:0.82rem">No saved scenarios yet</div>'}
        </div>
      </div>
    </div>
  </div>
</div>`;

  // Run initial simulation
  runSimulation();
}

window.runSimulation = function() {
  const get = id => parseFloat(document.getElementById(`sim-${id}`)?.value || 0);
  const input = {
    employee_id: 'sim-001', month: new Date().getMonth() + 1, year: new Date().getFullYear(),
    job_satisfaction: get('job_satisfaction'),
    work_life_balance: get('work_life_balance'),
    career_growth: get('career_growth'),
    manager_rating: get('manager_rating'),
    overtime_hours: get('overtime_hours'),
    tasks_completed: get('tasks_completed'),
    tasks_total: Math.max(get('tasks_total'), 1) // avoid division by zero
  };

  try {
    const resultArr = MLPipeline.runBatchPrediction([input], {});
    const results = (resultArr && resultArr[0]) ? resultArr[0] : {};
    window._simResults = results;

    const riskColor = results.risk_level === 'High' ? 'var(--red)' : results.risk_level === 'Medium' ? 'var(--yellow)' : 'var(--green)';
    const probPct = ((results.attrition_probability || 0) * 100).toFixed(1);
    const kpi = (results.kpi || 0).toFixed(1);
    const engagement = (results.engagement_index || 0).toFixed(1);
    const workload = (results.workload_pressure || 0).toFixed(1);
    const sat = (results.satisfaction_index || 0).toFixed(1);
    const riskLevel = results.risk_level || 'Low';

    const out = document.getElementById('sim-output');
    if (!out) return;

    out.innerHTML = `
      <div style="text-align:center;margin-bottom:20px">
        <div style="font-size:0.7rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;margin-bottom:8px">Predicted Attrition Risk</div>
        <div style="font-size:3.5rem;font-weight:900;color:${riskColor};line-height:1">${probPct}%</div>
        <div style="margin-top:8px"><span class="badge ${riskLevel === 'High' ? 'badge-red' : riskLevel === 'Medium' ? 'badge-yellow' : 'badge-green'}" style="font-size:0.85rem;padding:4px 12px">${riskLevel} Risk</span></div>
        <div style="margin-top:10px;background:var(--bg-secondary);border-radius:8px;height:8px;overflow:hidden">
          <div style="width:${probPct}%;height:100%;background:${riskColor};transition:width 0.5s ease;border-radius:8px"></div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:14px">
        ${[['KPI Score',`${kpi}%`,'var(--accent)'],['Satisfaction',`${sat}%`,'var(--purple)'],['Engagement',`${engagement}%`,'var(--green)'],['Workload',`${workload}%`,parseFloat(workload)>70?'var(--red)':'var(--yellow)']]
          .map(([l,v,c])=>`<div style="background:var(--bg-secondary);border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center"><div style="font-size:0.62rem;color:var(--text-muted);text-transform:uppercase;margin-bottom:3px">${l}</div><div style="font-size:1.2rem;font-weight:700;color:${c}">${v}</div></div>`).join('')}
      </div>
      <div style="background:${riskLevel==='High'?'rgba(239,68,68,0.08)':riskLevel==='Medium'?'rgba(245,158,11,0.08)':'rgba(16,185,129,0.08)'};border:1px solid ${riskColor};border-radius:8px;padding:12px">
        <div style="font-size:0.72rem;font-weight:700;color:${riskColor};text-transform:uppercase;margin-bottom:4px">Simulation Recommendation</div>
        <div style="font-size:0.82rem;color:var(--text-primary)">
          ${riskLevel==='High' ? '🚨 High attrition risk detected. Consider reducing overtime, improving satisfaction scores, and scheduling an HR intervention.'
            : riskLevel==='Medium' ? '⚠️ Moderate risk. Monitor closely. Improving career growth and work-life balance could reduce risk.'
            : '✅ Low attrition risk. Current parameters indicate a healthy, engaged employee. Maintain current HR practices.'}
        </div>
      </div>`;

    window._simInput = input;
  } catch(e) {
    console.error('Simulation error:', e);
    const out = document.getElementById('sim-output');
    if (out) out.innerHTML = `<div class="alert-banner alert-error"><span>Simulation error: ${e.message}</span></div>`;
  }
};


window.resetSimulator = function() {
  const defaults = {
    'job_satisfaction': 3.5, 'work_life_balance': 3.5, 'career_growth': 3.0,
    'manager_rating': 3.5, 'overtime_hours': 20, 'tasks_completed': 25, 'tasks_total': 30
  };
  Object.entries(defaults).forEach(([id, val]) => {
    const el = document.getElementById(`sim-${id}`);
    const valEl = document.getElementById(`${id}-val`);
    if (el) el.value = val;
    if (valEl) valEl.textContent = typeof val === 'number' && val % 1 !== 0 ? val.toFixed(1) : val;
  });
  runSimulation();
};

window.saveScenario = async function() {
  const name = prompt('Scenario name:', `Scenario ${new Date().toLocaleDateString()}`);
  if (!name) return;
  const desc = prompt('Description (optional):', '') || '';
  try {
    await window.APP.supabase.from('scenarios').insert([{
      name, description: desc,
      created_by: window.APP.user?.email || 'hr',
      inputs: window._simInput || {},
      results: window._simResults || {}
    }]);
    window.showToast('Scenario saved!', 'success');
    navigate('simulator');
  } catch(e) { window.showToast(e.message, 'error'); }
};

window.loadScenario = async function(id) {
  const { data } = await window.APP.supabase.from('scenarios').select('*').eq('id', id).single();
  if (!data?.inputs) return;
  const inp = data.inputs;
  const map = { 'job_satisfaction': inp.job_satisfaction, 'work_life_balance': inp.work_life_balance,
    'career_growth': inp.career_growth, 'manager_rating': inp.manager_rating,
    'overtime_hours': inp.overtime_hours, 'tasks_completed': inp.tasks_completed, 'tasks_total': inp.tasks_total };
  Object.entries(map).forEach(([id, val]) => {
    const el = document.getElementById(`sim-${id}`);
    const valEl = document.getElementById(`${id}-val`);
    if (el && val !== undefined) { el.value = val; }
    if (valEl && val !== undefined) valEl.textContent = typeof val === 'number' && val % 1 !== 0 ? parseFloat(val).toFixed(1) : val;
  });
  runSimulation();
  window.showToast(`Loaded: ${data.name}`, 'info');
};
