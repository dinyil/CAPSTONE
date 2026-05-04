-- ============================================================
-- JAX LIGHTING INDUSTRIES — HR ANALYTICS & ATTRITION DSS
-- Supabase PostgreSQL Schema — FULL VERSION
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. BUSINESSES TABLE (Top-level company entity)
-- ============================================================
CREATE TABLE IF NOT EXISTS businesses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    address TEXT,
    industry TEXT DEFAULT 'Lighting',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 2. USER ROLES TABLE (Super Admin vs Admin)
-- ============================================================
CREATE TABLE IF NOT EXISTS user_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin')),
    shop_id UUID,  -- NULL means all shops (super_admin), set for admin
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id)
);

-- ============================================================
-- 3. SHOPS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS shops (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_id UUID REFERENCES businesses(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    location TEXT,
    manager_name TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 4. EMPLOYEES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS employees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    shop_id UUID REFERENCES shops(id) ON DELETE SET NULL,
    department TEXT NOT NULL,
    role TEXT NOT NULL,
    hire_date DATE,
    status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Resigned', 'Terminated')),
    age INTEGER,
    gender TEXT CHECK (gender IN ('Male', 'Female', 'Other')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 5. MONTHLY RECORDS TABLE (Main ML Dataset)
-- ============================================================
CREATE TABLE IF NOT EXISTS monthly_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    month INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
    year INTEGER NOT NULL,
    -- RAW DATA
    tasks_completed INTEGER DEFAULT 0,
    tasks_total INTEGER DEFAULT 0,
    job_satisfaction NUMERIC(3,1) CHECK (job_satisfaction BETWEEN 1 AND 5),
    work_life_balance NUMERIC(3,1) CHECK (work_life_balance BETWEEN 1 AND 5),
    career_growth NUMERIC(3,1) CHECK (career_growth BETWEEN 1 AND 5),
    manager_rating NUMERIC(3,1) CHECK (manager_rating BETWEEN 1 AND 5),
    overtime_hours NUMERIC(5,2) DEFAULT 0,
    -- ENGINEERED FEATURES
    kpi NUMERIC(6,2),
    performance_score NUMERIC(6,2),
    trend_score NUMERIC(6,2),
    engagement_index NUMERIC(6,2),
    workload_pressure NUMERIC(6,2),
    performance_volatility NUMERIC(6,2),
    satisfaction_index NUMERIC(6,2),
    -- ML OUTPUTS
    attrition_risk_score NUMERIC(6,2),
    attrition_probability NUMERIC(5,4),
    risk_level TEXT CHECK (risk_level IN ('Low', 'Medium', 'High')),
    predicted_label INTEGER DEFAULT 0 CHECK (predicted_label IN (0, 1)),
    trend_status TEXT CHECK (trend_status IN ('Improving', 'Stable', 'Declining')),
    -- Metadata
    uploaded_at TIMESTAMPTZ DEFAULT NOW(),
    processed_at TIMESTAMPTZ,
    UNIQUE(employee_id, month, year)
);

-- ============================================================
-- 6. ALERTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('risk', 'performance', 'workload', 'satisfaction')),
    message TEXT NOT NULL,
    severity TEXT DEFAULT 'Medium' CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 7. RECOMMENDATIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS recommendations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    month INTEGER,
    year INTEGER,
    recommendation_type TEXT NOT NULL CHECK (recommendation_type IN (
        'intervention', 'training', 'workload_redistribution',
        'engagement', 'performance_review', 'recognition'
    )),
    message TEXT NOT NULL,
    priority TEXT DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High')),
    action TEXT,
    status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'In Progress', 'Completed', 'Dismissed')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 8. GOALS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS goals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    kpi_target NUMERIC(6,2) NOT NULL,
    month INTEGER NOT NULL,
    year INTEGER NOT NULL,
    status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Achieved', 'Missed')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 9. AUDIT LOG TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    action TEXT NOT NULL,
    table_name TEXT,
    record_id UUID,
    performed_by TEXT DEFAULT 'system',
    details JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE monthly_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users full access (role enforcement done in app layer)
CREATE POLICY "auth_full" ON businesses FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_full" ON user_roles FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_full" ON shops FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_full" ON employees FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_full" ON monthly_records FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_full" ON alerts FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_full" ON recommendations FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_full" ON goals FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_full" ON audit_log FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============================================================
-- STORAGE BUCKETS (run in Supabase Storage tab or via API)
-- ============================================================
-- INSERT INTO storage.buckets (id, name, public) VALUES ('hr-uploads', 'hr-uploads', false);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('hr-exports', 'hr-exports', false);

-- ============================================================
-- SEED DATA — BUSINESS
-- ============================================================
INSERT INTO businesses (id, name, address, industry) VALUES
    ('b0000000-0000-0000-0000-000000000001', 'JAX Lighting Industries', 'Metro Manila, Philippines', 'Lighting')
ON CONFLICT DO NOTHING;

-- ============================================================
-- SEED DATA — SHOPS
-- ============================================================
INSERT INTO shops (id, business_id, name, location, manager_name) VALUES
    ('a1b2c3d4-0001-0001-0001-000000000001', 'b0000000-0000-0000-0000-000000000001', 'JAX Main Branch', 'Quezon City', 'Ricardo Santos'),
    ('a1b2c3d4-0002-0002-0002-000000000002', 'b0000000-0000-0000-0000-000000000001', 'JAX North Shop', 'Caloocan', 'Maria Cruz'),
    ('a1b2c3d4-0003-0003-0003-000000000003', 'b0000000-0000-0000-0000-000000000001', 'JAX South Shop', 'Pasay', 'Joel Reyes'),
    ('a1b2c3d4-0004-0004-0004-000000000004', 'b0000000-0000-0000-0000-000000000001', 'JAX East Branch', 'Marikina', 'Ana Lim')
ON CONFLICT DO NOTHING;

-- ============================================================
-- HELPER FUNCTION: Get user role
-- ============================================================
CREATE OR REPLACE FUNCTION get_user_role(uid UUID)
RETURNS TEXT AS $$
    SELECT role FROM user_roles WHERE user_id = uid LIMIT 1;
$$ LANGUAGE SQL SECURITY DEFINER;

-- ============================================================
-- HELPER FUNCTION: Get user's shop_id (for admin)
-- ============================================================
CREATE OR REPLACE FUNCTION get_user_shop(uid UUID)
RETURNS UUID AS $$
    SELECT shop_id FROM user_roles WHERE user_id = uid LIMIT 1;
$$ LANGUAGE SQL SECURITY DEFINER;
