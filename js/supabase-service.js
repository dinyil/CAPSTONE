// ============================================================
// JAX LIGHTING INDUSTRIES — SUPABASE SERVICE LAYER
// ============================================================
'use strict';

import { SUPABASE_CONFIG, APP_CONFIG } from '../config.js';
import { MLPipeline, RecommendationEngine } from './ml-engine.js';

// Initialize Supabase client
let supabase = null;

function initSupabase() {
    if (!supabase && window.supabase) {
        supabase = window.supabase.createClient(
            SUPABASE_CONFIG.url,
            SUPABASE_CONFIG.anonKey
        );
    }
    return supabase;
}

// ============================================================
// AUTH SERVICE
// ============================================================
const AuthService = {
    async signIn(email, password) {
        const client = initSupabase();
        const { data, error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
        return data;
    },
    async signOut() {
        const client = initSupabase();
        await client.auth.signOut();
    },
    async getSession() {
        const client = initSupabase();
        const { data } = await client.auth.getSession();
        return data.session;
    },
    onAuthStateChange(callback) {
        const client = initSupabase();
        return client.auth.onAuthStateChange(callback);
    }
};

// ============================================================
// SHOP SERVICE
// ============================================================
const ShopService = {
    async getAll() {
        const client = initSupabase();
        const { data, error } = await client.from('shops').select('*').order('name');
        if (error) throw error;
        return data;
    },
    async create(shop) {
        const client = initSupabase();
        const { data, error } = await client.from('shops').insert([shop]).select().single();
        if (error) throw error;
        return data;
    },
    async update(id, updates) {
        const client = initSupabase();
        const { data, error } = await client.from('shops').update(updates).eq('id', id).select().single();
        if (error) throw error;
        return data;
    },
    async delete(id) {
        const client = initSupabase();
        const { error } = await client.from('shops').delete().eq('id', id);
        if (error) throw error;
    }
};

// ============================================================
// EMPLOYEE SERVICE
// ============================================================
const EmployeeService = {
    async getAll(shopId = null) {
        const client = initSupabase();
        let query = client.from('employees')
            .select('*, shops(name, location)')
            .order('name');
        if (shopId) query = query.eq('shop_id', shopId);
        const { data, error } = await query;
        if (error) throw error;
        return data;
    },

    async getById(id) {
        const client = initSupabase();
        const { data, error } = await client.from('employees')
            .select('*, shops(name, location)')
            .eq('id', id)
            .single();
        if (error) throw error;
        return data;
    },

    async create(employee) {
        const client = initSupabase();
        const { data, error } = await client.from('employees').insert([employee]).select().single();
        if (error) throw error;
        return data;
    },

    async update(id, updates) {
        const client = initSupabase();
        const { data, error } = await client.from('employees')
            .update({ ...updates, updated_at: new Date().toISOString() })
            .eq('id', id).select().single();
        if (error) throw error;
        return data;
    },

    async delete(id) {
        const client = initSupabase();
        const { error } = await client.from('employees').delete().eq('id', id);
        if (error) throw error;
    },

    async getByShop(shopId) {
        return this.getAll(shopId);
    }
};

// ============================================================
// MONTHLY RECORDS SERVICE
// ============================================================
const MonthlyRecordService = {
    async getAll(filters = {}) {
        const client = initSupabase();
        let query = client.from('monthly_records')
            .select('*, employees(name, department, role, shop_id, shops(name))')
            .order('year', { ascending: false })
            .order('month', { ascending: false });
        if (filters.employee_id) query = query.eq('employee_id', filters.employee_id);
        if (filters.year) query = query.eq('year', filters.year);
        if (filters.month) query = query.eq('month', filters.month);
        if (filters.risk_level) query = query.eq('risk_level', filters.risk_level);
        const { data, error } = await query;
        if (error) throw error;
        return data;
    },

    async getEmployeeHistory(employeeId, limit = 12) {
        const client = initSupabase();
        const { data, error } = await client.from('monthly_records')
            .select('*')
            .eq('employee_id', employeeId)
            .order('year', { ascending: true })
            .order('month', { ascending: true })
            .limit(limit);
        if (error) throw error;
        return data;
    },

    async upsert(record) {
        const client = initSupabase();
        const { data, error } = await client.from('monthly_records')
            .upsert([record], { onConflict: 'employee_id,month,year' })
            .select().single();
        if (error) throw error;
        return data;
    },

    async batchUpsert(records) {
        const client = initSupabase();
        const { data, error } = await client.from('monthly_records')
            .upsert(records, { onConflict: 'employee_id,month,year' })
            .select();
        if (error) throw error;
        return data;
    }
};

// ============================================================
// ALERTS SERVICE
// ============================================================
const AlertService = {
    async getAll(limit = 50) {
        const client = initSupabase();
        const { data, error } = await client.from('alerts')
            .select('*, employees(name, department, shop_id, shops(name))')
            .order('created_at', { ascending: false })
            .limit(limit);
        if (error) throw error;
        return data;
    },

    async getUnread() {
        const client = initSupabase();
        const { data, error } = await client.from('alerts')
            .select('*, employees(name)')
            .eq('is_read', false)
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    },

    async markRead(id) {
        const client = initSupabase();
        await client.from('alerts').update({ is_read: true }).eq('id', id);
    },

    async create(alert) {
        const client = initSupabase();
        const { data, error } = await client.from('alerts').insert([alert]).select().single();
        if (error) throw error;
        return data;
    },

    async batchCreate(alerts) {
        const client = initSupabase();
        if (!alerts.length) return [];
        const { data, error } = await client.from('alerts').insert(alerts).select();
        if (error) throw error;
        return data;
    }
};

// ============================================================
// RECOMMENDATIONS SERVICE
// ============================================================
const RecommendationService = {
    async getAll(filters = {}) {
        const client = initSupabase();
        let query = client.from('recommendations')
            .select('*, employees(name, department, shop_id, shops(name))')
            .order('created_at', { ascending: false });
        if (filters.employee_id) query = query.eq('employee_id', filters.employee_id);
        if (filters.priority) query = query.eq('priority', filters.priority);
        if (filters.status) query = query.eq('status', filters.status);
        const { data, error } = await query;
        if (error) throw error;
        return data;
    },

    async updateStatus(id, status) {
        const client = initSupabase();
        const { data, error } = await client.from('recommendations')
            .update({ status }).eq('id', id).select().single();
        if (error) throw error;
        return data;
    },

    async batchCreate(recs) {
        const client = initSupabase();
        if (!recs.length) return [];
        const { data, error } = await client.from('recommendations').insert(recs).select();
        if (error) throw error;
        return data;
    }
};

// ============================================================
// GOALS SERVICE
// ============================================================
const GoalService = {
    async getAll(employeeId = null) {
        const client = initSupabase();
        let query = client.from('goals')
            .select('*, employees(name, department)')
            .order('created_at', { ascending: false });
        if (employeeId) query = query.eq('employee_id', employeeId);
        const { data, error } = await query;
        if (error) throw error;
        return data;
    },

    async create(goal) {
        const client = initSupabase();
        const { data, error } = await client.from('goals').insert([goal]).select().single();
        if (error) throw error;
        return data;
    },

    async updateStatus(id, status) {
        const client = initSupabase();
        const { data, error } = await client.from('goals')
            .update({ status }).eq('id', id).select().single();
        if (error) throw error;
        return data;
    }
};

// ============================================================
// DASHBOARD ANALYTICS SERVICE
// ============================================================
const AnalyticsService = {
    async getDashboardStats(year, month) {
        const client = initSupabase();

        // Get current month records with ML outputs
        const { data: records, error } = await client.from('monthly_records')
            .select('*, employees(name, department, shop_id, status, shops(name))')
            .eq('year', year)
            .eq('month', month);
        if (error) throw error;

        if (!records || records.length === 0) return this.getEmptyStats();

        const activeRecords = records.filter(r => r.employees?.status === 'Active');

        const totalEmployees = activeRecords.length;
        const highRisk = activeRecords.filter(r => r.risk_level === 'High').length;
        const mediumRisk = activeRecords.filter(r => r.risk_level === 'Medium').length;
        const lowRisk = activeRecords.filter(r => r.risk_level === 'Low').length;
        const avgKPI = totalEmployees > 0
            ? activeRecords.reduce((s, r) => s + (r.kpi || 0), 0) / totalEmployees : 0;
        const avgRiskScore = totalEmployees > 0
            ? activeRecords.reduce((s, r) => s + (r.attrition_risk_score || 0), 0) / totalEmployees : 0;
        const declining = activeRecords.filter(r => r.trend_status === 'Declining').length;
        const improving = activeRecords.filter(r => r.trend_status === 'Improving').length;

        // Shop breakdown
        const shopBreakdown = {};
        activeRecords.forEach(r => {
            const shop = r.employees?.shops?.name || 'Unknown';
            if (!shopBreakdown[shop]) shopBreakdown[shop] = { total: 0, highRisk: 0, avgKPI: 0 };
            shopBreakdown[shop].total++;
            if (r.risk_level === 'High') shopBreakdown[shop].highRisk++;
            shopBreakdown[shop].avgKPI += (r.kpi || 0);
        });
        Object.values(shopBreakdown).forEach(s => { s.avgKPI = s.total > 0 ? s.avgKPI / s.total : 0; });

        // Department breakdown
        const deptBreakdown = {};
        activeRecords.forEach(r => {
            const dept = r.employees?.department || 'Unknown';
            if (!deptBreakdown[dept]) deptBreakdown[dept] = { total: 0, highRisk: 0, avgKPI: 0 };
            deptBreakdown[dept].total++;
            if (r.risk_level === 'High') deptBreakdown[dept].highRisk++;
            deptBreakdown[dept].avgKPI += (r.kpi || 0);
        });
        Object.values(deptBreakdown).forEach(d => { d.avgKPI = d.total > 0 ? d.avgKPI / d.total : 0; });

        // Top performers
        const topPerformers = [...activeRecords]
            .sort((a, b) => (b.kpi || 0) - (a.kpi || 0))
            .slice(0, 5);

        // High risk employees
        const highRiskEmployees = activeRecords
            .filter(r => r.risk_level === 'High')
            .sort((a, b) => (b.attrition_risk_score || 0) - (a.attrition_risk_score || 0))
            .slice(0, 5);

        return {
            totalEmployees,
            highRisk,
            mediumRisk,
            lowRisk,
            avgKPI: Math.round(avgKPI * 10) / 10,
            avgRiskScore: Math.round(avgRiskScore * 10) / 10,
            declining,
            improving,
            stable: totalEmployees - declining - improving,
            shopBreakdown,
            deptBreakdown,
            topPerformers,
            highRiskEmployees,
            records: activeRecords
        };
    },

    getEmptyStats() {
        return {
            totalEmployees: 0, highRisk: 0, mediumRisk: 0, lowRisk: 0,
            avgKPI: 0, avgRiskScore: 0, declining: 0, improving: 0, stable: 0,
            shopBreakdown: {}, deptBreakdown: {}, topPerformers: [], highRiskEmployees: [], records: []
        };
    }
};

// ============================================================
// FULL ML PIPELINE ORCHESTRATOR (Server-side logic via JS)
// ============================================================
const PipelineOrchestrator = {
    /**
     * Main entry: process uploaded records through ML pipeline
     */
    async runPredictionPipeline(rawRecords) {
        const client = initSupabase();
        const log = [];
        log.push('▶ Pipeline started');

        // STEP 1: Validate records
        const valid = rawRecords.filter(r => r.employee_id && r.month && r.year);
        log.push(`✅ ${valid.length} valid records found`);

        // STEP 2: Fetch historical KPI for context
        const employeeIds = [...new Set(valid.map(r => r.employee_id))];
        const historyMap = {};
        for (const empId of employeeIds) {
            const history = await MonthlyRecordService.getEmployeeHistory(empId);
            historyMap[empId] = history.map(h => ({ kpi: h.kpi || 0, month: h.month, year: h.year }));
        }
        log.push(`✅ Historical data loaded for ${employeeIds.length} employees`);

        // STEP 3: Run ML pipeline
        const mlResults = MLPipeline.runBatchPrediction(valid, historyMap);
        log.push(`✅ ML pipeline complete — ${mlResults.length} predictions generated`);

        // STEP 4: Upsert ML results to Supabase
        const toInsert = mlResults.map(r => ({
            employee_id: r.employee_id,
            month: r.month,
            year: r.year,
            tasks_completed: r.tasks_completed,
            tasks_total: r.tasks_total,
            job_satisfaction: r.job_satisfaction,
            work_life_balance: r.work_life_balance,
            career_growth: r.career_growth,
            manager_rating: r.manager_rating,
            overtime_hours: r.overtime_hours,
            kpi: r.kpi,
            performance_score: r.performance_score,
            trend_score: r.trend_score,
            engagement_index: r.engagement_index,
            workload_pressure: r.workload_pressure,
            performance_volatility: r.performance_volatility,
            satisfaction_index: r.satisfaction_index,
            attrition_risk_score: r.attrition_risk_score,
            attrition_probability: r.attrition_probability,
            risk_level: r.risk_level,
            predicted_label: r.predicted_label,
            trend_status: r.trend_status,
            processed_at: new Date().toISOString()
        }));

        await MonthlyRecordService.batchUpsert(toInsert);
        log.push(`✅ ML results saved to Supabase`);

        // STEP 5: Generate recommendations + alerts
        const allAlerts = [];
        const allRecs = [];

        for (const result of mlResults) {
            const employee = await EmployeeService.getById(result.employee_id).catch(() => null);
            if (!employee) continue;

            const history = historyMap[result.employee_id] || [];
            const prevRecord = history[history.length - 1] || null;

            const recs = RecommendationEngine.generate(employee, result, history);
            const alerts = RecommendationEngine.generateAlerts(employee, result, prevRecord);

            allRecs.push(...recs);
            allAlerts.push(...alerts);
        }

        if (allRecs.length) await RecommendationService.batchCreate(allRecs);
        if (allAlerts.length) await AlertService.batchCreate(allAlerts);

        log.push(`✅ ${allRecs.length} recommendations generated`);
        log.push(`✅ ${allAlerts.length} alerts triggered`);
        log.push('✔ Pipeline complete');

        return { success: true, processed: mlResults.length, log };
    }
};

export {
    initSupabase, AuthService, ShopService, EmployeeService,
    MonthlyRecordService, AlertService, RecommendationService,
    GoalService, AnalyticsService, PipelineOrchestrator
};
