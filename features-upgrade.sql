-- ============================================================
-- JAX LIGHTING INDUSTRIES — FEATURE UPGRADE SQL
-- Run this in Supabase SQL Editor AFTER the main schema
-- ============================================================

-- ============================================================
-- FEATURE 1: Employee Profile Photos
-- Add photo_url column to employees table
-- ============================================================
ALTER TABLE employees ADD COLUMN IF NOT EXISTS photo_url TEXT;

-- Create storage bucket for employee photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('employee-photos', 'employee-photos', true)
ON CONFLICT DO NOTHING;

-- Storage RLS: Allow authenticated users to upload photos
DO $$
BEGIN
  -- Upload policy
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage' AND policyname = 'auth_upload_photos'
  ) THEN
    EXECUTE 'CREATE POLICY "auth_upload_photos" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = ''employee-photos'')';
  END IF;

  -- Read policy (authenticated)
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage' AND policyname = 'auth_read_photos'
  ) THEN
    EXECUTE 'CREATE POLICY "auth_read_photos" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = ''employee-photos'')';
  END IF;

  -- Update policy
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage' AND policyname = 'auth_update_photos'
  ) THEN
    EXECUTE 'CREATE POLICY "auth_update_photos" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = ''employee-photos'')';
  END IF;

  -- Public read policy
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage' AND policyname = 'public_read_photos'
  ) THEN
    EXECUTE 'CREATE POLICY "public_read_photos" ON storage.objects FOR SELECT TO anon USING (bucket_id = ''employee-photos'')';
  END IF;
END $$;

-- ============================================================
-- FEATURE 4: Audit Log Enhancements
-- Enrich audit_log with user email + IP tracking
-- ============================================================
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS user_email TEXT;
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS ip_address TEXT;
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS session_id TEXT;

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_audit_log_created ON audit_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_log_user ON audit_log(performed_by);
CREATE INDEX IF NOT EXISTS idx_audit_log_action ON audit_log(action);

-- ============================================================
-- FEATURE 5: Attendance Heatmap
-- New table to track daily attendance separately from monthly_records
-- ============================================================
CREATE TABLE IF NOT EXISTS attendance_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    status TEXT DEFAULT 'Present' CHECK (status IN ('Present', 'Absent', 'Late', 'Half-Day', 'Leave')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(employee_id, date)
);

ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "auth_full" ON attendance_records FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_attendance_employee ON attendance_records(employee_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance_records(date);

-- ============================================================
-- FEATURE 6: Employee Tenure Tracker
-- Add tenure milestone tracking
-- ============================================================
CREATE TABLE IF NOT EXISTS tenure_milestones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    milestone_years INTEGER NOT NULL,  -- e.g. 1, 3, 5, 10
    milestone_date DATE NOT NULL,
    acknowledged BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(employee_id, milestone_years)
);

ALTER TABLE tenure_milestones ENABLE ROW LEVEL SECURITY;
CREATE POLICY "auth_full" ON tenure_milestones FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============================================================
-- FEATURE 9: What-If Scenario Simulator
-- Store saved scenarios for comparison
-- ============================================================
CREATE TABLE IF NOT EXISTS scenarios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    created_by TEXT,
    inputs JSONB NOT NULL,       -- the modified HR parameters
    results JSONB,               -- computed ML outputs
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE scenarios ENABLE ROW LEVEL SECURITY;
CREATE POLICY "auth_full" ON scenarios FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============================================================
-- FEATURE 10: Employee Sentiment Score
-- Computed and stored monthly alongside ML outputs
-- ============================================================
ALTER TABLE monthly_records ADD COLUMN IF NOT EXISTS sentiment_score NUMERIC(6,2);
-- sentiment = weighted avg of job_satisfaction, work_life_balance,
--             career_growth, manager_rating, normalized to 0-100

-- ============================================================
-- HELPER FUNCTION: Compute tenure in years
-- ============================================================
CREATE OR REPLACE FUNCTION get_tenure_years(hire DATE)
RETURNS NUMERIC AS $$
    SELECT ROUND(EXTRACT(EPOCH FROM (NOW() - hire)) / (365.25 * 24 * 3600), 1);
$$ LANGUAGE SQL IMMUTABLE;

-- ============================================================
-- HELPER FUNCTION: Auto-log audit events
-- ============================================================
CREATE OR REPLACE FUNCTION fn_audit_log(
    p_action TEXT,
    p_table TEXT,
    p_record_id UUID,
    p_user TEXT,
    p_details JSONB DEFAULT NULL
)
RETURNS void AS $$
    INSERT INTO audit_log (action, table_name, record_id, performed_by, details)
    VALUES (p_action, p_table, p_record_id, p_user, p_details);
$$ LANGUAGE SQL SECURITY DEFINER;

-- ============================================================
-- VERIFICATION: Check all new tables/columns
-- ============================================================
-- SELECT column_name FROM information_schema.columns WHERE table_name = 'employees' AND column_name = 'photo_url';
-- SELECT column_name FROM information_schema.columns WHERE table_name = 'audit_log' AND column_name = 'user_email';
-- SELECT table_name FROM information_schema.tables WHERE table_name IN ('attendance_records','tenure_milestones','scenarios');
