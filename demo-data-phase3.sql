-- PHASE 3: Alerts, Recommendations, Goals, Attendance, Audit Log

-- ── ALERTS (unread, for dashboard badge) ─────────────────────
INSERT INTO alerts (employee_id, type, message, severity, is_read) VALUES
('e0000001-0000-0000-0000-000000000004','risk',      '🔴 HIGH RISK: Carlos Garcia has 91% attrition risk — immediate HR action required.',         'Critical', false),
('e0000002-0000-0000-0000-000000000007','risk',      '🔴 HIGH RISK: Miguel Santos has 90% attrition risk — schedule urgent 1:1 this week.',        'Critical', false),
('e0000003-0000-0000-0000-000000000012','risk',      '🔴 HIGH RISK: Sophia Lim has 90% attrition risk — new hire struggling, needs mentoring.',     'Critical', false),
('e0000004-0000-0000-0000-000000000017','risk',      '🔴 HIGH RISK: Francis Dela Rosa has 89% attrition risk — declining performance trend.',       'Critical', false),
('e0000005-0000-0000-0000-000000000023','risk',      '🔴 HIGH RISK: Albert Morales has 95% attrition risk — critical burnout, immediate action!',   'Critical', false),
('e0000001-0000-0000-0000-000000000004','workload',  '⏰ OVERWORK: Carlos Garcia logged 75 overtime hours. Burnout risk is very high.',             'High',     false),
('e0000005-0000-0000-0000-000000000023','workload',  '⏰ OVERWORK: Albert Morales logged 80 overtime hours. Redistribute tasks immediately.',        'High',     false),
('e0000002-0000-0000-0000-000000000007','satisfaction','💔 LOW SATISFACTION: Miguel Santos reports critically low satisfaction (32.5%).',           'High',     false),
('e0000003-0000-0000-0000-000000000012','satisfaction','💔 LOW SATISFACTION: Sophia Lim satisfaction at 32.3% — needs immediate engagement.',      'High',     false),
('e0000003-0000-0000-0000-000000000013','performance','⚠️ KPI DROP: Dennis Aquino KPI dropped from 62.5% to 41.7% — 6-month declining trend.',    'High',     false),
('e0000001-0000-0000-0000-000000000001','performance','⭐ TOP PERFORMER: Maria Santos achieved 100% KPI this month. Consider recognition award.',   'Low',      true),
('e0000002-0000-0000-0000-000000000006','performance','⭐ TOP PERFORMER: Jennifer Cruz achieved 100% KPI — nominate for Employee of the Month.',    'Low',      true),
('e0000004-0000-0000-0000-000000000016','performance','⭐ TOP PERFORMER: Andrea Castro achieved 100% KPI with 10 years of excellent service.',       'Low',      true),
('e0000005-0000-0000-0000-000000000021','performance','⭐ TOP PERFORMER: Eduardo Reyes achieved 100% KPI — 11 years of exemplary performance.',    'Low',      true),
('e0000002-0000-0000-0000-000000000009','performance','📈 RECOVERING: Ramon Velasco improved from 59% to 82% KPI — engagement program working!',   'Medium',   true);

-- ── RECOMMENDATIONS ───────────────────────────────────────────
INSERT INTO recommendations (employee_id, month, year, recommendation_type, priority, message, action, status) VALUES
('e0000001-0000-0000-0000-000000000004',5,2026,'intervention','High',
 'Carlos Garcia has a 91% attrition risk score. Immediate HR intervention is required.',
 'Schedule urgent 1:1 meeting with HR manager. Review compensation and workload within 7 days. Consider reassigning overtime tasks.',
 'Pending'),
('e0000001-0000-0000-0000-000000000004',5,2026,'workload_redistribution','High',
 'Carlos Garcia is experiencing extreme workload pressure (100%). Burnout risk is critical.',
 'Redistribute excess tasks to team members. Cap overtime at 20 hours per month. Monitor weekly.',
 'In Progress'),
('e0000002-0000-0000-0000-000000000007',5,2026,'intervention','High',
 'Miguel Santos has a 90% attrition risk score. Proactive engagement is critical.',
 'Conduct emergency 1:1 session. Identify root causes of dissatisfaction. Provide career development plan within 14 days.',
 'Pending'),
('e0000003-0000-0000-0000-000000000012',5,2026,'intervention','High',
 'Sophia Lim — new hire with 90% attrition risk. Role-fit concern detected.',
 'Assign a senior mentor. Evaluate if current role matches skill set. Provide additional onboarding support.',
 'Pending'),
('e0000005-0000-0000-0000-000000000023',5,2026,'intervention','High',
 'Albert Morales has a 95% attrition risk — the highest in the company.',
 'Immediate escalation to senior management. Schedule HR intervention within 48 hours. Conduct exit risk assessment.',
 'In Progress'),
('e0000004-0000-0000-0000-000000000017',5,2026,'engagement','High',
 'Francis Dela Rosa shows consistently declining satisfaction over 6 months.',
 'Launch targeted engagement survey. Identify top 3 dissatisfaction drivers. Implement remediation plan within 30 days.',
 'Pending'),
('e0000003-0000-0000-0000-000000000013',5,2026,'performance_review','Medium',
 'Dennis Aquino shows a consistent 6-month performance decline from 62.5% to 41.7% KPI.',
 'Initiate formal performance review. Set SMART goals with bi-weekly check-ins for the next 60 days.',
 'In Progress'),
('e0000001-0000-0000-0000-000000000002',5,2026,'training','Medium',
 'Juan dela Cruz KPI at 72%. Below the 80% excellence threshold.',
 'Enroll in sales skills training. Assign performance buddy. Set 30-day improvement targets.',
 'Pending'),
('e0000001-0000-0000-0000-000000000001',5,2026,'recognition','Low',
 'Maria Santos is a top performer with 100% KPI and 3% attrition risk.',
 'Recognize employee contributions. Consider fast-tracking for promotion or leadership development program.',
 'Completed'),
('e0000002-0000-0000-0000-000000000006',5,2026,'recognition','Low',
 'Jennifer Cruz achieved 100% KPI — exceptional branch management performance.',
 'Nominate for Employee of the Quarter. Share best practices company-wide.',
 'Completed'),
('e0000005-0000-0000-0000-000000000021',5,2026,'recognition','Low',
 'Eduardo Reyes — 11 years of service with consistently excellent performance.',
 'Award long-service recognition. Document best practices as company standard.',
 'Completed'),
('e0000002-0000-0000-0000-000000000009',5,2026,'engagement','Medium',
 'Ramon Velasco improved from Medium to borderline Low risk — engagement program effective.',
 'Continue current engagement strategy. Schedule quarterly check-in. Consider promotion evaluation.',
 'In Progress');

-- ── GOALS ─────────────────────────────────────────────────────
INSERT INTO goals (employee_id, kpi_target, month, year, status, notes) VALUES
('e0000001-0000-0000-0000-000000000001', 95.00, 5, 2026, 'Achieved', 'Achieved 100% — exceeded target'),
('e0000001-0000-0000-0000-000000000002', 75.00, 5, 2026, 'Achieved', 'Achieved 72% — nearly on target'),
('e0000001-0000-0000-0000-000000000003', 85.00, 5, 2026, 'Achieved', 'Achieved 96% — excellent new hire'),
('e0000001-0000-0000-0000-000000000004', 70.00, 5, 2026, 'Missed',   'Only achieved 25% — needs urgent intervention'),
('e0000001-0000-0000-0000-000000000005', 70.00, 5, 2026, 'Active',   'Currently at 77% — on track'),
('e0000002-0000-0000-0000-000000000006', 95.00, 5, 2026, 'Achieved', 'Achieved 100% — branch leader'),
('e0000002-0000-0000-0000-000000000007', 70.00, 5, 2026, 'Missed',   'Only 27% — high risk intervention required'),
('e0000002-0000-0000-0000-000000000008', 85.00, 5, 2026, 'Achieved', 'Achieved 96% — finance star'),
('e0000002-0000-0000-0000-000000000009', 80.00, 5, 2026, 'Achieved', 'Achieved 82% — great recovery'),
('e0000002-0000-0000-0000-000000000010', 80.00, 5, 2026, 'Achieved', 'Achieved 100% — marketing excellence'),
('e0000003-0000-0000-0000-000000000011', 90.00, 5, 2026, 'Achieved', 'Achieved 100% — veteran manager'),
('e0000003-0000-0000-0000-000000000012', 65.00, 5, 2026, 'Missed',   'Only 20% — role-fit issue identified'),
('e0000003-0000-0000-0000-000000000013', 70.00, 5, 2026, 'Missed',   'Achieved 42% — in performance review'),
('e0000003-0000-0000-0000-000000000014', 80.00, 5, 2026, 'Achieved', 'Achieved 92% — consistent performer'),
('e0000003-0000-0000-0000-000000000015', 75.00, 5, 2026, 'Active',   'Currently at 74% — close to target'),
('e0000004-0000-0000-0000-000000000016', 95.00, 5, 2026, 'Achieved', 'Achieved 100% — decade of excellence'),
('e0000004-0000-0000-0000-000000000017', 65.00, 5, 2026, 'Missed',   'Only 27% — declining trend, intervention needed'),
('e0000004-0000-0000-0000-000000000018', 90.00, 5, 2026, 'Achieved', 'Achieved 100% — finance excellence'),
('e0000004-0000-0000-0000-000000000019', 75.00, 5, 2026, 'Achieved', 'Achieved 82% — improving steadily'),
('e0000004-0000-0000-0000-000000000020', 85.00, 5, 2026, 'Achieved', 'Achieved 96% — HR officer excellence'),
('e0000005-0000-0000-0000-000000000021', 95.00, 5, 2026, 'Achieved', 'Achieved 100% — 11-year veteran champion'),
('e0000005-0000-0000-0000-000000000022', 70.00, 5, 2026, 'Achieved', 'Achieved 86% — new hire improving fast'),
('e0000005-0000-0000-0000-000000000023', 60.00, 5, 2026, 'Missed',   'Only 15% — critical case, highest risk in company'),
('e0000005-0000-0000-0000-000000000024', 80.00, 5, 2026, 'Achieved', 'Achieved 92% — steady and reliable'),
('e0000005-0000-0000-0000-000000000025', 75.00, 5, 2026, 'Active',   'Currently at 82% — ahead of target');

-- ── AUDIT LOG ─────────────────────────────────────────────────
INSERT INTO audit_log (action, table_name, record_id, performed_by, details) VALUES
('CREATE','employees','e0000001-0000-0000-0000-000000000001','hr@jaxlighting.com','{"name":"Maria Santos","department":"Sales","action":"New employee onboarded"}'),
('CREATE','employees','e0000001-0000-0000-0000-000000000004','hr@jaxlighting.com','{"name":"Carlos Garcia","department":"Warehouse","action":"New employee onboarded"}'),
('CREATE','employees','e0000005-0000-0000-0000-000000000023','hr@jaxlighting.com','{"name":"Albert Morales","department":"Warehouse","action":"New employee onboarded"}'),
('UPDATE','employees','e0000001-0000-0000-0000-000000000004','hr@jaxlighting.com','{"name":"Carlos Garcia","action":"Status reviewed — flagged for HR intervention","risk":"High"}'),
('UPDATE','employees','e0000005-0000-0000-0000-000000000023','hr@jaxlighting.com','{"name":"Albert Morales","action":"Overtime cap policy applied","overtime_hours":80}'),
('UPDATE','employees','e0000002-0000-0000-0000-000000000009','hr@jaxlighting.com','{"name":"Ramon Velasco","action":"Engagement program completed — improved from High to Medium risk"}'),
('CREATE','monthly_records',NULL,'hr@jaxlighting.com','{"action":"ML pipeline run","month":5,"year":2026,"records_processed":25}'),
('CREATE','monthly_records',NULL,'hr@jaxlighting.com','{"action":"ML pipeline run","month":4,"year":2026,"records_processed":25}'),
('CREATE','monthly_records',NULL,'hr@jaxlighting.com','{"action":"ML pipeline run","month":3,"year":2026,"records_processed":25}'),
('UPDATE','recommendations','e0000001-0000-0000-0000-000000000001','hr@jaxlighting.com','{"name":"Maria Santos","action":"Recognition recommendation marked as Completed"}'),
('UPDATE','recommendations','e0000002-0000-0000-0000-000000000006','hr@jaxlighting.com','{"name":"Jennifer Cruz","action":"Recognition recommendation marked as Completed"}'),
('UPDATE','recommendations','e0000001-0000-0000-0000-000000000004','hr@jaxlighting.com','{"name":"Carlos Garcia","action":"Intervention workload task started — In Progress"}'),
('CREATE','audit_log',NULL,'hr@jaxlighting.com','{"action":"System login","user":"hr@jaxlighting.com","role":"super_admin"}'),
('CREATE','audit_log',NULL,'hr@jaxlighting.com','{"action":"Exported company-wide HR report","month":5,"year":2026}'),
('UPDATE','goals','e0000001-0000-0000-0000-000000000001','hr@jaxlighting.com','{"name":"Maria Santos","action":"Goal marked Achieved","kpi_achieved":100}');

-- ── ATTENDANCE RECORDS (30 days for 5 key employees) ─────────
-- Using generate_series approach for cleanliness
DO $$
DECLARE
  emp_ids UUID[] := ARRAY[
    'e0000001-0000-0000-0000-000000000001',
    'e0000001-0000-0000-0000-000000000004',
    'e0000002-0000-0000-0000-000000000006',
    'e0000003-0000-0000-0000-000000000012',
    'e0000005-0000-0000-0000-000000000023'
  ];
  emp_statuses TEXT[][] := ARRAY[
    -- Maria Santos: almost always Present
    ARRAY['Present','Present','Present','Present','Present','Present','Present','Present','Late','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Late','Present','Present'],
    -- Carlos Garcia: many Absent/Late (High Risk burnout)
    ARRAY['Present','Absent','Late','Present','Absent','Late','Present','Absent','Absent','Late','Present','Absent','Late','Present','Late','Absent','Present','Absent','Late','Present','Absent','Late','Present','Absent','Absent','Present','Late','Absent','Present','Absent'],
    -- Jennifer Cruz: perfect attendance
    ARRAY['Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present'],
    -- Sophia Lim: struggling (many Late/Absent)
    ARRAY['Late','Present','Absent','Late','Absent','Present','Late','Absent','Late','Absent','Present','Late','Absent','Present','Late','Absent','Late','Present','Absent','Late','Absent','Present','Late','Absent','Present','Late','Absent','Late','Present','Absent'],
    -- Albert Morales: critical (most Absent)
    ARRAY['Absent','Present','Late','Absent','Absent','Present','Absent','Absent','Late','Absent','Present','Absent','Absent','Late','Absent','Present','Absent','Absent','Late','Absent','Absent','Present','Absent','Late','Absent','Absent','Present','Absent','Absent','Late']
  ];
  i INTEGER;
  d DATE;
  day_idx INTEGER;
BEGIN
  FOR i IN 1..5 LOOP
    day_idx := 1;
    FOR d IN SELECT generate_series(CURRENT_DATE - 29, CURRENT_DATE, '1 day'::interval)::date LOOP
      -- Skip weekends
      IF EXTRACT(DOW FROM d) NOT IN (0, 6) THEN
        INSERT INTO attendance_records (employee_id, date, status)
        VALUES (emp_ids[i], d, emp_statuses[i][day_idx])
        ON CONFLICT DO NOTHING;
        day_idx := day_idx + 1;
      END IF;
    END LOOP;
  END LOOP;
END $$;

-- ── VERIFY ──────────────────────────────────────────────────
SELECT 'alerts' AS tbl, COUNT(*) FROM alerts
UNION ALL SELECT 'recommendations', COUNT(*) FROM recommendations
UNION ALL SELECT 'goals', COUNT(*) FROM goals
UNION ALL SELECT 'audit_log', COUNT(*) FROM audit_log
UNION ALL SELECT 'attendance_records', COUNT(*) FROM attendance_records;
