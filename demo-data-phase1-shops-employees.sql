-- ============================================================
-- JAX LIGHTING INDUSTRIES — DEMO DATA PHASE 1
-- SHOPS + EMPLOYEES (25 employees, 5 shops)
-- Run this FIRST in Supabase SQL Editor
-- ============================================================

-- ── STEP 1: Update existing shops with new names/managers ───
-- (Uses the shop IDs already seeded in supabase-schema.sql)
UPDATE shops SET name = 'Main Branch – Quezon City',  location = 'Quezon City, Metro Manila',    manager_name = 'Maria Santos'       WHERE id = 'a1b2c3d4-0001-0001-0001-000000000001';
UPDATE shops SET name = 'SM North Branch',             location = 'Caloocan, Metro Manila',       manager_name = 'Jennifer Cruz'       WHERE id = 'a1b2c3d4-0002-0002-0002-000000000002';
UPDATE shops SET name = 'Trinoma Branch',              location = 'Quezon City, Metro Manila',    manager_name = 'Roberto Tan'         WHERE id = 'a1b2c3d4-0003-0003-0003-000000000003';
UPDATE shops SET name = 'Alabang Branch',              location = 'Muntinlupa, Metro Manila',     manager_name = 'Andrea Castro'       WHERE id = 'a1b2c3d4-0004-0004-0004-000000000004';

-- Add a 5th shop
INSERT INTO shops (id, business_id, name, location, manager_name)
VALUES ('a1b2c3d4-0005-0005-0005-000000000005',
        'b0000000-0000-0000-0000-000000000001',
        'Makati Branch', 'Makati City, Metro Manila', 'Eduardo Reyes')
ON CONFLICT DO NOTHING;

-- ── STEP 2: Insert 25 Employees ─────────────────────────────
-- Shop 1 – Main Branch QC (5 employees)
INSERT INTO employees (id, employee_code, name, shop_id, department, role, hire_date, status, age, gender) VALUES
  ('e0000001-0000-0000-0000-000000000001','EMP-001','Maria Santos',       'a1b2c3d4-0001-0001-0001-000000000001','Sales',      'Branch Manager',    '2016-03-15', 'Active', 35, 'Female'),
  ('e0000001-0000-0000-0000-000000000002','EMP-002','Juan dela Cruz',     'a1b2c3d4-0001-0001-0001-000000000001','Sales',      'Sales Supervisor',  '2021-06-01', 'Active', 30, 'Male'),
  ('e0000001-0000-0000-0000-000000000003','EMP-003','Ana Reyes',          'a1b2c3d4-0001-0001-0001-000000000001','Sales',      'Sales Associate',   '2024-08-15', 'Active', 24, 'Female'),
  ('e0000001-0000-0000-0000-000000000004','EMP-004','Carlos Garcia',      'a1b2c3d4-0001-0001-0001-000000000001','Warehouse',  'Warehouse Staff',   '2020-01-10', 'Active', 38, 'Male'),
  ('e0000001-0000-0000-0000-000000000005','EMP-005','Rosa Mendoza',       'a1b2c3d4-0001-0001-0001-000000000001','Operations', 'Customer Service',  '2023-03-20', 'Active', 27, 'Female')
ON CONFLICT (employee_code) DO NOTHING;

-- Shop 2 – SM North (5 employees)
INSERT INTO employees (id, employee_code, name, shop_id, department, role, hire_date, status, age, gender) VALUES
  ('e0000002-0000-0000-0000-000000000006','EMP-006','Jennifer Cruz',      'a1b2c3d4-0002-0002-0002-000000000002','Management', 'Branch Manager',    '2019-05-12', 'Active', 32, 'Female'),
  ('e0000002-0000-0000-0000-000000000007','EMP-007','Miguel Santos',      'a1b2c3d4-0002-0002-0002-000000000002','Sales',      'Sales Associate',   '2022-11-08', 'Active', 26, 'Male'),
  ('e0000002-0000-0000-0000-000000000008','EMP-008','Liza Flores',        'a1b2c3d4-0002-0002-0002-000000000002','Finance',    'Finance Officer',   '2020-07-22', 'Active', 34, 'Female'),
  ('e0000002-0000-0000-0000-000000000009','EMP-009','Ramon Velasco',      'a1b2c3d4-0002-0002-0002-000000000002','Operations', 'Operations Lead',   '2022-01-15', 'Active', 29, 'Male'),
  ('e0000002-0000-0000-0000-000000000010','EMP-010','Carla Bautista',     'a1b2c3d4-0002-0002-0002-000000000002','Marketing',  'Marketing Officer', '2024-04-01', 'Active', 25, 'Female')
ON CONFLICT (employee_code) DO NOTHING;

-- Shop 3 – Trinoma (5 employees)
INSERT INTO employees (id, employee_code, name, shop_id, department, role, hire_date, status, age, gender) VALUES
  ('e0000003-0000-0000-0000-000000000011','EMP-011','Roberto Tan',        'a1b2c3d4-0003-0003-0003-000000000003','Management', 'Branch Manager',    '2017-09-01', 'Active', 40, 'Male'),
  ('e0000003-0000-0000-0000-000000000012','EMP-012','Sophia Lim',         'a1b2c3d4-0003-0003-0003-000000000003','Sales',      'Sales Associate',   '2024-02-14', 'Active', 23, 'Female'),
  ('e0000003-0000-0000-0000-000000000013','EMP-013','Dennis Aquino',      'a1b2c3d4-0003-0003-0003-000000000003','Warehouse',  'Warehouse Lead',    '2021-04-20', 'Active', 31, 'Male'),
  ('e0000003-0000-0000-0000-000000000014','EMP-014','Patricia Gomez',     'a1b2c3d4-0003-0003-0003-000000000003','Operations', 'Customer Service',  '2022-06-30', 'Active', 28, 'Female'),
  ('e0000003-0000-0000-0000-000000000015','EMP-015','Mark Villanueva',    'a1b2c3d4-0003-0003-0003-000000000003','Sales',      'Sales Associate',   '2023-10-15', 'Active', 27, 'Male')
ON CONFLICT (employee_code) DO NOTHING;

-- Shop 4 – Alabang (5 employees)
INSERT INTO employees (id, employee_code, name, shop_id, department, role, hire_date, status, age, gender) VALUES
  ('e0000004-0000-0000-0000-000000000016','EMP-016','Andrea Castro',      'a1b2c3d4-0004-0004-0004-000000000004','Management', 'Branch Manager',    '2015-11-20', 'Active', 42, 'Female'),
  ('e0000004-0000-0000-0000-000000000017','EMP-017','Francis Dela Rosa',  'a1b2c3d4-0004-0004-0004-000000000004','Sales',      'Sales Associate',   '2023-07-01', 'Active', 28, 'Male'),
  ('e0000004-0000-0000-0000-000000000018','EMP-018','Michelle Ong',       'a1b2c3d4-0004-0004-0004-000000000004','Finance',    'Finance Officer',   '2019-03-10', 'Active', 36, 'Female'),
  ('e0000004-0000-0000-0000-000000000019','EMP-019','Daniel Kim',         'a1b2c3d4-0004-0004-0004-000000000004','Operations', 'Operations Lead',   '2022-09-05', 'Active', 30, 'Male'),
  ('e0000004-0000-0000-0000-000000000020','EMP-020','Grace Navarro',      'a1b2c3d4-0004-0004-0004-000000000004','HR',         'HR Officer',        '2021-08-17', 'Active', 33, 'Female')
ON CONFLICT (employee_code) DO NOTHING;

-- Shop 5 – Makati (5 employees)
INSERT INTO employees (id, employee_code, name, shop_id, department, role, hire_date, status, age, gender) VALUES
  ('e0000005-0000-0000-0000-000000000021','EMP-021','Eduardo Reyes',      'a1b2c3d4-0005-0005-0005-000000000005','Management', 'Branch Manager',    '2014-06-01', 'Active', 45, 'Male'),
  ('e0000005-0000-0000-0000-000000000022','EMP-022','Kristine Santos',    'a1b2c3d4-0005-0005-0005-000000000005','Sales',      'Sales Associate',   '2024-11-01', 'Active', 25, 'Female'),
  ('e0000005-0000-0000-0000-000000000023','EMP-023','Albert Morales',     'a1b2c3d4-0005-0005-0005-000000000005','Warehouse',  'Warehouse Staff',   '2023-01-15', 'Active', 32, 'Male'),
  ('e0000005-0000-0000-0000-000000000024','EMP-024','Jocelyn Tan',        'a1b2c3d4-0005-0005-0005-000000000005','Operations', 'Customer Service',  '2022-04-08', 'Active', 29, 'Female'),
  ('e0000005-0000-0000-0000-000000000025','EMP-025','Paolo Reyes',        'a1b2c3d4-0005-0005-0005-000000000005','Sales',      'Sales Associate',   '2024-01-22', 'Active', 27, 'Male')
ON CONFLICT (employee_code) DO NOTHING;

-- ── VERIFY ──────────────────────────────────────────────────
SELECT COUNT(*) AS employee_count FROM employees;
SELECT COUNT(*) AS shop_count FROM shops;
-- Expected: 25 employees, 5 shops
