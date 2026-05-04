-- ============================================================
-- JAX LIGHTING INDUSTRIES — DELETE ALL DEMO DATA
-- Run this to COMPLETELY RESET the database to empty
-- WARNING: This deletes ALL data permanently!
-- ============================================================

-- Order matters due to foreign key constraints
-- Delete child tables first, then parent tables

-- 1. attendance_records (no children)
DELETE FROM attendance_records;

-- 2. audit_log (no children)
DELETE FROM audit_log;

-- 3. goals (no children)
DELETE FROM goals;

-- 4. alerts (no children)
DELETE FROM alerts;

-- 5. recommendations (no children)
DELETE FROM recommendations;

-- 6. scenarios (no children)
DELETE FROM scenarios;

-- 7. tenure_milestones (no children)
DELETE FROM tenure_milestones;

-- 8. monthly_records (no children)
DELETE FROM monthly_records;

-- 9. employees (referenced by above tables — safe now)
DELETE FROM employees;

-- 10. shops (keep if you want, or delete)
-- WARNING: This removes all shop data too
DELETE FROM shops WHERE id IN (
  'a1b2c3d4-0001-0001-0001-000000000001',
  'a1b2c3d4-0002-0002-0002-000000000002',
  'a1b2c3d4-0003-0003-0003-000000000003',
  'a1b2c3d4-0004-0004-0004-000000000004',
  'a1b2c3d4-0005-0005-0005-000000000005'
);

-- ── VERIFY ALL TABLES ARE EMPTY ───────────────────────────────
SELECT 'employees'         AS table_name, COUNT(*) AS rows FROM employees
UNION ALL SELECT 'monthly_records',       COUNT(*) FROM monthly_records
UNION ALL SELECT 'alerts',                COUNT(*) FROM alerts
UNION ALL SELECT 'recommendations',       COUNT(*) FROM recommendations
UNION ALL SELECT 'goals',                 COUNT(*) FROM goals
UNION ALL SELECT 'audit_log',             COUNT(*) FROM audit_log
UNION ALL SELECT 'attendance_records',    COUNT(*) FROM attendance_records
UNION ALL SELECT 'shops',                 COUNT(*) FROM shops;
-- All rows should be 0
