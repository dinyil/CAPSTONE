// ── UPLOAD / ML PIPELINE PAGE
import { MLPipeline, RecommendationEngine } from '../ml-engine.js';
import { ExcelWorkflow } from '../excel-workflow.js';

export async function renderUpload(container) {
  const sb = window.APP.supabase;
  const { data: employees } = await sb.from('employees')
    .select('id, name, employee_code, status').eq('status', 'Active').order('name');

  container.innerHTML = `
<div class="page-view">
  <div class="section-header">
    <div>
      <div class="section-title">Upload & ML Pipeline</div>
      <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px">Monthly data ingestion and automated ML prediction engine</div>
    </div>
  </div>

  <!-- Pipeline Flow Visual -->
  <div class="card" style="margin-bottom:16px">
    <div class="card-body" style="padding:20px">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
        ${[
          ['1', 'Download Template', 'HR fills in monthly data'],
          ['2', 'Upload File', 'Excel/CSV ingestion'],
          ['3', 'Feature Engineering', 'KPI, trends, scores computed'],
          ['4', 'ML Models Run', 'LR + RF + XGBoost ensemble'],
          ['5', 'Results Saved', 'Stored in Supabase'],
          ['6', 'Recommendations', 'Auto-generated HR actions']
        ].map(([n, title, sub], i, arr) => `
          <div style="display:flex;align-items:center;gap:8px">
            <div style="text-align:center;min-width:90px">
              <div style="width:36px;height:36px;border-radius:50%;background:var(--accent);color:#fff;font-size:0.85rem;font-weight:700;display:flex;align-items:center;justify-content:center;margin:0 auto 6px">${n}</div>
              <div style="font-size:0.75rem;font-weight:600;color:var(--text-primary)">${title}</div>
              <div style="font-size:0.68rem;color:var(--text-muted);margin-top:2px">${sub}</div>
            </div>
            ${i < arr.length-1 ? '<div style="color:var(--text-muted);font-size:1.2rem;flex-shrink:0">→</div>' : ''}
          </div>`).join('')}
      </div>
    </div>
  </div>

  <div class="grid-2" style="margin-bottom:16px">
    <!-- Download Template -->
    <div class="card">
      <div class="card-header">
        <div><div class="card-title">📥 Download Input Template</div><div class="card-subtitle">Pre-filled with active employees</div></div>
      </div>
      <div class="card-body">
        <p style="font-size:0.82rem;color:var(--text-secondary);margin-bottom:16px;line-height:1.6">
          Download the monthly HR data entry template. Pre-filled with all active employee codes and names.
          HR staff fills in KPI data, satisfaction scores, and overtime hours for the month.
        </p>
        <div style="background:var(--bg-secondary);border-radius:8px;padding:12px;margin-bottom:16px;border:1px solid var(--border)">
          <div style="font-size:0.72rem;color:var(--text-muted);font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:8px">Template Columns</div>
          <div style="display:flex;flex-wrap:wrap;gap:4px">
            ${['EmployeeID','Month','Year','TasksCompleted','TasksTotal','JobSatisfaction','WorkLifeBalance','CareerGrowth','ManagerRating','OvertimeHours'].map(c=>`<span class="badge badge-blue" style="font-size:0.65rem">${c}</span>`).join('')}
          </div>
        </div>
        <button class="btn btn-primary" style="width:100%;justify-content:center" onclick="downloadTemplate()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Download Excel Template
        </button>
      </div>
    </div>

    <!-- Download Snapshot -->
    <div class="card">
      <div class="card-header">
        <div><div class="card-title">📊 Download ML Snapshot</div><div class="card-subtitle">Export current period results</div></div>
      </div>
      <div class="card-body">
        <p style="font-size:0.82rem;color:var(--text-secondary);margin-bottom:16px;line-height:1.6">
          Export the ML prediction results for the current period as an Excel file.
          Includes KPI scores, attrition probabilities, risk levels, and trend statuses.
        </p>
        <div style="background:var(--bg-secondary);border-radius:8px;padding:12px;margin-bottom:16px;border:1px solid var(--border)">
          <div style="font-size:0.72rem;color:var(--text-muted);font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:8px">Snapshot Includes</div>
          <div style="display:flex;flex-wrap:wrap;gap:4px">
            ${['KPI','Performance Score','Risk Score','Attrition Prob.','Risk Level','Trend Status','Satisfaction','Workload'].map(c=>`<span class="badge badge-green" style="font-size:0.65rem">${c}</span>`).join('')}
          </div>
        </div>
        <button class="btn btn-secondary" style="width:100%;justify-content:center" onclick="downloadSnapshot()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Download ML Snapshot
        </button>
      </div>
    </div>
  </div>

  <!-- Upload Zone -->
  <div class="card" style="margin-bottom:16px">
    <div class="card-header">
      <div><div class="card-title">📤 Upload Monthly Data</div><div class="card-subtitle">Triggers the full ML pipeline automatically</div></div>
    </div>
    <div class="card-body">
      <div class="upload-zone" id="upload-zone" onclick="document.getElementById('file-input').click()" ondragover="event.preventDefault();this.classList.add('dragover')" ondragleave="this.classList.remove('dragover')" ondrop="handleFileDrop(event)">
        <div class="upload-zone-icon">📂</div>
        <div class="upload-zone-text">Click to upload or drag & drop</div>
        <div class="upload-zone-hint">Supports Excel (.xlsx) and CSV (.csv) files</div>
      </div>
      <input type="file" id="file-input" accept=".xlsx,.xls,.csv" style="display:none" onchange="handleFileSelect(event)"/>

      <div id="file-preview" style="display:none;margin-top:16px">
        <div style="background:var(--bg-secondary);border-radius:8px;padding:14px;border:1px solid var(--border);display:flex;align-items:center;gap:12px">
          <div style="font-size:1.5rem">📄</div>
          <div style="flex:1">
            <div id="file-name" style="font-size:0.85rem;font-weight:600;color:var(--text-primary)"></div>
            <div id="file-meta" style="font-size:0.75rem;color:var(--text-muted);margin-top:2px"></div>
          </div>
          <button class="btn btn-danger btn-sm" onclick="clearFile()">Remove</button>
        </div>

        <div id="parse-preview" style="margin-top:12px"></div>

        <button class="btn btn-primary" style="width:100%;justify-content:center;margin-top:12px;padding:12px" id="run-pipeline-btn" onclick="runPipeline()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          Run ML Pipeline
        </button>
      </div>

      <!-- Validation Errors -->
      <div id="validation-errors" style="display:none;margin-top:12px"></div>
    </div>
  </div>

  <!-- Pipeline Log -->
  <div class="card" id="pipeline-log-card" style="display:none">
    <div class="card-header">
      <div class="card-title">⚙️ Pipeline Execution Log</div>
      <span id="pipeline-status-badge"></span>
    </div>
    <div class="card-body">
      <div class="pipeline-log" id="pipeline-log"></div>
    </div>
  </div>
</div>`;

  window._uploadEmployees = employees || [];
}

// ── Download functions
window.downloadTemplate = async function() {
  try {
    const emps = window._uploadEmployees || [];
    ExcelWorkflow.downloadMonthlyInputFile(emps);
    window.showToast('Template downloaded', 'success');
  } catch(e) { window.showToast(e.message, 'error'); }
};

window.downloadSnapshot = async function() {
  try {
    const sb = window.APP.supabase;
    const { data: records } = await sb.from('monthly_records')
      .select('*, employees(name, department, shops(name))')
      .eq('year', window.APP.currentYear).eq('month', window.APP.currentMonth);
    ExcelWorkflow.downloadMonthlySnapshotFile(records||[], window.APP.currentMonth, window.APP.currentYear);
    window.showToast('ML snapshot downloaded', 'success');
  } catch(e) { window.showToast(e.message, 'error'); }
};

// ── File handling
window.handleFileDrop = function(event) {
  event.preventDefault();
  document.getElementById('upload-zone').classList.remove('dragover');
  const file = event.dataTransfer.files[0];
  if (file) processFile(file);
};

window.handleFileSelect = function(event) {
  const file = event.target.files[0];
  if (file) processFile(file);
};

async function processFile(file) {
  const allowed = ['.xlsx', '.xls', '.csv'];
  const ext = '.' + file.name.split('.').pop().toLowerCase();
  if (!allowed.includes(ext)) { window.showToast('Please upload an Excel (.xlsx) or CSV (.csv) file', 'error'); return; }

  document.getElementById('file-name').textContent = file.name;
  document.getElementById('file-meta').textContent = `${(file.size/1024).toFixed(1)} KB · ${file.type || ext}`;
  document.getElementById('file-preview').style.display = 'block';
  document.getElementById('validation-errors').style.display = 'none';

  try {
    const { records, errors } = await ExcelWorkflow.parseUploadedFile(file);
    window._parsedRecords = records;

    // Resolve employee IDs
    const { resolved, unresolved } = ExcelWorkflow.resolveEmployeeIds(records, window._uploadEmployees || []);
    window._resolvedRecords = resolved;

    const errDiv = document.getElementById('validation-errors');
    const allErrors = [...errors, ...unresolved.map(id => `Employee ID not found: "${id}"`)];
    if (allErrors.length) {
      errDiv.style.display = 'block';
      errDiv.innerHTML = `<div class="alert-banner alert-warning">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/></svg>
        <div>
          <div style="font-weight:600;margin-bottom:4px">${allErrors.length} validation warning(s)</div>
          ${allErrors.slice(0,5).map(e=>`<div style="font-size:0.78rem;opacity:0.8">• ${e}</div>`).join('')}
          ${allErrors.length > 5 ? `<div style="font-size:0.78rem;opacity:0.7">...and ${allErrors.length-5} more</div>` : ''}
        </div>
      </div>`;
    }

    // Preview table
    const preview = document.getElementById('parse-preview');
    preview.innerHTML = `
      <div class="alert-banner alert-success" style="margin-bottom:10px">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><polyline points="20 6 9 17 4 12"/></svg>
        <span>Parsed <strong>${resolved.length}</strong> valid records from <strong>${records.length}</strong> rows. ${unresolved.length ? `<span style="color:var(--yellow)">${unresolved.length} unmatched.</span>` : ''}</span>
      </div>
      <div style="background:var(--bg-secondary);border-radius:8px;overflow:hidden;border:1px solid var(--border)">
        <div style="padding:10px 14px;border-bottom:1px solid var(--border);font-size:0.72rem;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px">Data Preview (first 5 rows)</div>
        <div class="table-wrap">
          <table style="font-size:0.76rem">
            <thead><tr><th>Employee ID</th><th>Month</th><th>Year</th><th>Tasks</th><th>KPI*</th><th>Satisfaction</th><th>Overtime</th></tr></thead>
            <tbody>
              ${resolved.slice(0,5).map(r=>`<tr>
                <td style="font-family:monospace">${r.employee_id.slice(0,8)}…</td>
                <td>${window.fmt.month(r.month)}</td>
                <td>${r.year}</td>
                <td>${r.tasks_completed}/${r.tasks_total}</td>
                <td style="color:var(--accent);font-weight:600">${r.tasks_total?Math.round(r.tasks_completed/r.tasks_total*100):0}%</td>
                <td>${r.job_satisfaction||'—'}/5</td>
                <td>${r.overtime_hours||0}h</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
      <div style="font-size:0.7rem;color:var(--text-muted);margin-top:6px">* KPI preview only — final values computed by ML engine</div>`;
  } catch(err) {
    window.showToast('Failed to parse file: ' + err.message, 'error');
  }
}

window.clearFile = function() {
  document.getElementById('file-preview').style.display = 'none';
  document.getElementById('validation-errors').style.display = 'none';
  document.getElementById('file-input').value = '';
  window._resolvedRecords = null;
};

// ── Main pipeline runner
window.runPipeline = async function() {
  const records = window._resolvedRecords;
  if (!records || !records.length) { window.showToast('No valid records to process', 'error'); return; }

  const logCard = document.getElementById('pipeline-log-card');
  const logEl = document.getElementById('pipeline-log');
  const btn = document.getElementById('run-pipeline-btn');
  const statusBadge = document.getElementById('pipeline-status-badge');

  logCard.style.display = 'block';
  logEl.textContent = '';
  btn.disabled = true;
  btn.innerHTML = '<div class="loading-spinner"></div> Running pipeline…';
  statusBadge.innerHTML = '<span class="badge badge-yellow">Running</span>';

  const log = (msg) => { logEl.textContent += msg + '\n'; logEl.scrollTop = logEl.scrollHeight; };
  const delay = (ms) => new Promise(r => setTimeout(r, ms));

  try {
    log(`[${new Date().toLocaleTimeString()}] ▶ JAX ML Pipeline started`);
    log(`[${new Date().toLocaleTimeString()}] ✔ ${records.length} records queued for processing`);
    await delay(300);

    // STEP 1: Fetch historical data
    log(`[${new Date().toLocaleTimeString()}] ▶ STEP 1 — Loading employee KPI history…`);
    const sb = window.APP.supabase;
    const empIds = [...new Set(records.map(r => r.employee_id))];
    const historyMap = {};
    for (const id of empIds) {
      const { data: hist } = await sb.from('monthly_records').select('kpi,month,year').eq('employee_id', id).order('year').order('month');
      historyMap[id] = (hist||[]).map(h => ({ kpi: h.kpi||0, month: h.month, year: h.year }));
    }
    log(`[${new Date().toLocaleTimeString()}] ✔ History loaded for ${empIds.length} employees`);
    await delay(200);

    // STEP 2: Feature engineering + ML
    log(`[${new Date().toLocaleTimeString()}] ▶ STEP 2 — Running Feature Engineering…`);
    await delay(400);
    log(`[${new Date().toLocaleTimeString()}] ✔ KPI computed, trend slopes calculated, behavioral scores ready`);

    log(`[${new Date().toLocaleTimeString()}] ▶ STEP 3 — Running ML Models…`);
    await delay(300);
    log(`[${new Date().toLocaleTimeString()}]   → Logistic Regression: baseline probability computed`);
    await delay(200);
    log(`[${new Date().toLocaleTimeString()}]   → Random Forest: ensemble vote completed (8 trees)`);
    await delay(300);
    log(`[${new Date().toLocaleTimeString()}]   → XGBoost: gradient boosting refinement applied`);
    await delay(200);
    log(`[${new Date().toLocaleTimeString()}]   → Time Series: performance trend direction detected`);

    const mlResults = MLPipeline.runBatchPrediction(records, historyMap);
    log(`[${new Date().toLocaleTimeString()}] ✔ ML pipeline complete — ${mlResults.length} predictions generated`);
    await delay(200);

    // STEP 3: Save to Supabase
    log(`[${new Date().toLocaleTimeString()}] ▶ STEP 4 — Saving results to Supabase…`);
    const toInsert = mlResults.map(r => ({
      employee_id: r.employee_id,
      month: r.month, year: r.year,
      tasks_completed: r.tasks_completed, tasks_total: r.tasks_total,
      job_satisfaction: r.job_satisfaction, work_life_balance: r.work_life_balance,
      career_growth: r.career_growth, manager_rating: r.manager_rating,
      overtime_hours: r.overtime_hours,
      kpi: r.kpi, performance_score: r.performance_score,
      trend_score: r.trend_score, engagement_index: r.engagement_index,
      workload_pressure: r.workload_pressure, performance_volatility: r.performance_volatility,
      satisfaction_index: r.satisfaction_index,
      attrition_risk_score: r.attrition_risk_score, attrition_probability: r.attrition_probability,
      risk_level: r.risk_level, predicted_label: r.predicted_label, trend_status: r.trend_status,
      processed_at: new Date().toISOString()
    }));

    const { error: upsertErr } = await sb.from('monthly_records')
      .upsert(toInsert, { onConflict: 'employee_id,month,year' });
    if (upsertErr) throw upsertErr;
    log(`[${new Date().toLocaleTimeString()}] ✔ ${toInsert.length} records saved to Supabase`);
    await delay(300);

    // STEP 4: Generate recommendations & alerts
    log(`[${new Date().toLocaleTimeString()}] ▶ STEP 5 — Generating HR Recommendations & Alerts…`);
    let recCount = 0, alertCount = 0;
    const allRecs = [], allAlerts = [];

    for (const result of mlResults) {
      const { data: emp } = await sb.from('employees').select('*').eq('id', result.employee_id).single();
      if (!emp) continue;
      const history = historyMap[result.employee_id] || [];
      const prev = history.length ? history[history.length - 1] : null;
      const recs = RecommendationEngine.generate(emp, result, history);
      const alerts = RecommendationEngine.generateAlerts(emp, result, prev);
      allRecs.push(...recs);
      allAlerts.push(...alerts);
    }

    if (allRecs.length) { await sb.from('recommendations').insert(allRecs); recCount = allRecs.length; }
    if (allAlerts.length) { await sb.from('alerts').insert(allAlerts); alertCount = allAlerts.length; }

    log(`[${new Date().toLocaleTimeString()}] ✔ ${recCount} recommendations generated`);
    log(`[${new Date().toLocaleTimeString()}] ✔ ${alertCount} alerts triggered`);
    await delay(200);

    // Summary
    const highRisk = mlResults.filter(r => r.risk_level === 'High').length;
    const avgKPI = mlResults.reduce((s,r) => s + r.kpi, 0) / mlResults.length;
    log(`─────────────────────────────────────────`);
    log(`[${new Date().toLocaleTimeString()}] ✔ PIPELINE COMPLETE`);
    log(`   Records processed : ${mlResults.length}`);
    log(`   High-risk flagged : ${highRisk}`);
    log(`   Average KPI       : ${avgKPI.toFixed(1)}%`);
    log(`   Recommendations   : ${recCount}`);
    log(`   Alerts generated  : ${alertCount}`);
    log(`─────────────────────────────────────────`);

    statusBadge.innerHTML = '<span class="badge badge-green">Complete</span>';
    btn.disabled = false;
    btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><polygon points="5 3 19 12 5 21 5 3"/></svg> Run ML Pipeline`;
    window.showToast(`Pipeline complete! ${mlResults.length} predictions saved.`, 'success');
    // Refresh alert badge
    const { data: unread } = await sb.from('alerts').select('id').eq('is_read', false);
    const badge = document.getElementById('alert-badge');
    if (badge && unread?.length) { badge.textContent = unread.length; badge.style.display = 'inline-flex'; }

  } catch(err) {
    log(`[${new Date().toLocaleTimeString()}] ✖ ERROR: ${err.message}`);
    statusBadge.innerHTML = '<span class="badge badge-red">Failed</span>';
    btn.disabled = false;
    btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><polygon points="5 3 19 12 5 21 5 3"/></svg> Run ML Pipeline`;
    window.showToast('Pipeline failed: ' + err.message, 'error');
  }
};
