// ============================================================
// JAX LIGHTING INDUSTRIES — SUPABASE CONFIGURATION
// ============================================================
// Replace these values with your actual Supabase project credentials
// Found in: Supabase Dashboard > Project Settings > API

const SUPABASE_CONFIG = {
    url: 'https://yczbfznipndhaljxkhsy.supabase.co',          // e.g. https://xyzabcde.supabase.co
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InljemJmem5pcG5kaGFsanhraHN5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc3MTM3OTgsImV4cCI6MjA5MzI4OTc5OH0.JT0mLrFdRX2NqPKnPVPcDaCva1MJVmHnmqT5XY99i7U'  // e.g. eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
};

// ============================================================
// SYSTEM CONFIGURATION
// ============================================================
const APP_CONFIG = {
    name: 'JAX Lighting Industries',
    subtitle: 'HR Analytics & Decision Support System',
    version: '1.0.0',
    fiscalYearStart: 1,
    defaultShop: null,
    // Role definitions
    roles: {
        SUPER_ADMIN: 'super_admin',  // HR Head — sees all shops, all data
        ADMIN: 'admin'               // Shop Manager — sees only their shop
    },
    mlThresholds: {
        high: 0.70,
        medium: 0.40
    },
    kpiThresholds: {
        excellent: 90,
        good: 75,
        warning: 60,
        critical: 45
    },
    healthScore: {
        healthy: 70,
        warning: 50
    }
};

export { SUPABASE_CONFIG, APP_CONFIG };
