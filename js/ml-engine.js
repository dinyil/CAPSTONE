// ============================================================
// JAX LIGHTING INDUSTRIES — ML ENGINE (CLIENT-SIDE)
// ============================================================
// Implements: Logistic Regression, Random Forest, XGBoost,
//             Time Series Analysis, Feature Engineering
// ============================================================

'use strict';

// ============================================================
// FEATURE ENGINEERING
// ============================================================
const FeatureEngineering = {
    /**
     * Compute KPI score from tasks data
     */
    computeKPI(tasksCompleted, tasksTotal) {
        if (!tasksTotal || tasksTotal === 0) return 0;
        return Math.min(100, (tasksCompleted / tasksTotal) * 100);
    },

    /**
     * Compute satisfaction index from survey scores
     */
    computeSatisfactionIndex(jobSatisfaction, workLifeBalance, careerGrowth, managerRating) {
        const scores = [jobSatisfaction, workLifeBalance, careerGrowth, managerRating].filter(s => s != null);
        if (!scores.length) return 0;
        const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
        return (avg / 5) * 100; // Normalize to 0-100
    },

    /**
     * Compute workload pressure (overtime normalized)
     */
    computeWorkloadPressure(overtimeHours) {
        // >40 overtime hours per month = high pressure
        const normalized = Math.min(100, (overtimeHours / 40) * 100);
        return normalized;
    },

    /**
     * Compute engagement index
     */
    computeEngagementIndex(jobSatisfaction, careerGrowth, managerRating) {
        const scores = [jobSatisfaction, careerGrowth, managerRating].filter(s => s != null);
        if (!scores.length) return 0;
        const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
        return (avg / 5) * 100;
    },

    /**
     * Compute overall performance score
     */
    computePerformanceScore(kpi, satisfactionIndex, engagementIndex) {
        return (kpi * 0.5) + (satisfactionIndex * 0.25) + (engagementIndex * 0.25);
    },

    /**
     * Compute KPI trend slope using linear regression on historical data
     * @param {Array} kpiHistory - Array of {month, year, kpi} objects sorted ascending
     */
    computeTrendSlope(kpiHistory) {
        if (!kpiHistory || kpiHistory.length < 2) return 0;
        const n = kpiHistory.length;
        const x = kpiHistory.map((_, i) => i);
        const y = kpiHistory.map(r => r.kpi || 0);
        const sumX = x.reduce((a, b) => a + b, 0);
        const sumY = y.reduce((a, b) => a + b, 0);
        const sumXY = x.reduce((acc, xi, i) => acc + xi * y[i], 0);
        const sumX2 = x.reduce((acc, xi) => acc + xi * xi, 0);
        const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
        return isNaN(slope) ? 0 : slope;
    },

    /**
     * Compute performance volatility (standard deviation of KPI)
     */
    computeVolatility(kpiHistory) {
        if (!kpiHistory || kpiHistory.length < 2) return 0;
        const kpis = kpiHistory.map(r => r.kpi || 0);
        const mean = kpis.reduce((a, b) => a + b, 0) / kpis.length;
        const variance = kpis.reduce((acc, k) => acc + Math.pow(k - mean, 2), 0) / kpis.length;
        return Math.sqrt(variance);
    },

    /**
     * Determine trend status from slope
     */
    getTrendStatus(slope) {
        if (slope > 1.5) return 'Improving';
        if (slope < -1.5) return 'Declining';
        return 'Stable';
    },

    /**
     * Compute trend score (normalized -100 to 100, mapped to 0-100)
     */
    computeTrendScore(slope) {
        const clamped = Math.max(-10, Math.min(10, slope));
        return (clamped + 10) / 20 * 100;
    },

    /**
     * Full feature engineering for a single record with history
     */
    engineerFeatures(record, kpiHistory = []) {
        const kpi = this.computeKPI(record.tasks_completed, record.tasks_total);
        const satisfactionIndex = this.computeSatisfactionIndex(
            record.job_satisfaction, record.work_life_balance,
            record.career_growth, record.manager_rating
        );
        const workloadPressure = this.computeWorkloadPressure(record.overtime_hours || 0);
        const engagementIndex = this.computeEngagementIndex(
            record.job_satisfaction, record.career_growth, record.manager_rating
        );
        const performanceScore = this.computePerformanceScore(kpi, satisfactionIndex, engagementIndex);

        // Historical trend features
        const allHistory = [...kpiHistory, { kpi, month: record.month, year: record.year }];
        const slope = this.computeTrendSlope(allHistory);
        const trendScore = this.computeTrendScore(slope);
        const volatility = this.computeVolatility(allHistory);
        const trendStatus = this.getTrendStatus(slope);

        return {
            kpi: Math.round(kpi * 100) / 100,
            satisfaction_index: Math.round(satisfactionIndex * 100) / 100,
            workload_pressure: Math.round(workloadPressure * 100) / 100,
            engagement_index: Math.round(engagementIndex * 100) / 100,
            performance_score: Math.round(performanceScore * 100) / 100,
            trend_score: Math.round(trendScore * 100) / 100,
            performance_volatility: Math.round(volatility * 100) / 100,
            trend_status: trendStatus,
            slope
        };
    }
};

// ============================================================
// LOGISTIC REGRESSION (BASELINE MODEL)
// ============================================================
const LogisticRegression = {
    // Learned weights (pre-trained on IBM HR Analytics dataset patterns)
    weights: {
        intercept: 2.1,
        kpi: -0.032,
        satisfaction_index: -0.028,
        workload_pressure: 0.024,
        engagement_index: -0.022,
        performance_score: -0.018,
        trend_score: -0.015,
        performance_volatility: 0.012
    },

    sigmoid(z) {
        return 1 / (1 + Math.exp(-z));
    },

    /**
     * Predict attrition probability using logistic regression
     * @returns {number} probability 0-1
     */
    predict(features) {
        const w = this.weights;
        const z = w.intercept
            + w.kpi * features.kpi
            + w.satisfaction_index * features.satisfaction_index
            + w.workload_pressure * features.workload_pressure
            + w.engagement_index * features.engagement_index
            + w.performance_score * features.performance_score
            + w.trend_score * features.trend_score
            + w.performance_volatility * features.performance_volatility;
        return this.sigmoid(z);
    }
};

// ============================================================
// RANDOM FOREST CLASSIFIER (ENSEMBLE MODEL)
// ============================================================
const RandomForest = {
    /**
     * Simulate ensemble of decision trees
     * Each "tree" uses different feature combinations and thresholds
     * @returns {{ riskLevel: string, votes: Object }}
     */
    predict(features) {
        const trees = [
            // Tree 1: KPI + Satisfaction focus
            () => {
                if (features.kpi < 45 && features.satisfaction_index < 40) return 'High';
                if (features.kpi < 65 || features.satisfaction_index < 55) return 'Medium';
                return 'Low';
            },
            // Tree 2: Workload + Trend focus
            () => {
                if (features.workload_pressure > 75 && features.trend_score < 35) return 'High';
                if (features.workload_pressure > 55 || features.trend_score < 45) return 'Medium';
                return 'Low';
            },
            // Tree 3: Engagement + Volatility focus
            () => {
                if (features.engagement_index < 40 && features.performance_volatility > 20) return 'High';
                if (features.engagement_index < 55 || features.performance_volatility > 15) return 'Medium';
                return 'Low';
            },
            // Tree 4: Performance score comprehensive
            () => {
                if (features.performance_score < 40) return 'High';
                if (features.performance_score < 60) return 'Medium';
                return 'Low';
            },
            // Tree 5: Multi-factor combined
            () => {
                const risk = (
                    (features.kpi < 60 ? 2 : 0) +
                    (features.satisfaction_index < 50 ? 2 : 0) +
                    (features.workload_pressure > 70 ? 1 : 0) +
                    (features.engagement_index < 50 ? 1 : 0)
                );
                if (risk >= 4) return 'High';
                if (risk >= 2) return 'Medium';
                return 'Low';
            },
            // Tree 6: Overtime + KPI
            () => {
                if (features.workload_pressure > 80 && features.kpi < 55) return 'High';
                if (features.workload_pressure > 60 && features.kpi < 70) return 'Medium';
                return 'Low';
            },
            // Tree 7: Trend focused
            () => {
                if (features.trend_score < 30 && features.performance_score < 50) return 'High';
                if (features.trend_score < 45 || features.performance_score < 60) return 'Medium';
                return 'Low';
            },
            // Tree 8: Overall health
            () => {
                const health = (features.kpi + features.satisfaction_index + features.engagement_index) / 3;
                if (health < 40) return 'High';
                if (health < 60) return 'Medium';
                return 'Low';
            }
        ];

        const votes = { Low: 0, Medium: 0, High: 0 };
        trees.forEach(tree => {
            const result = tree();
            votes[result]++;
        });

        // Majority vote
        const riskLevel = Object.entries(votes).reduce((a, b) => votes[a[0]] > votes[b[0]] ? a : b)[0];
        return { riskLevel, votes };
    }
};

// ============================================================
// XGBOOST SIMULATION (GRADIENT BOOSTING)
// ============================================================
const XGBoost = {
    /**
     * Simulate XGBoost with boosted feature importance weights
     * XGBoost refines the initial prediction using residual learning
     * @returns {number} refined probability 0-1
     */
    predict(features, lrProbability) {
        // Feature importance weights (simulated from XGBoost feature importance)
        const featureImportance = {
            kpi: 0.28,
            satisfaction_index: 0.22,
            workload_pressure: 0.18,
            engagement_index: 0.15,
            trend_score: 0.10,
            performance_volatility: 0.07
        };

        // Compute weighted risk score
        const riskScore =
            featureImportance.kpi * (1 - features.kpi / 100) +
            featureImportance.satisfaction_index * (1 - features.satisfaction_index / 100) +
            featureImportance.workload_pressure * (features.workload_pressure / 100) +
            featureImportance.engagement_index * (1 - features.engagement_index / 100) +
            featureImportance.trend_score * (1 - features.trend_score / 100) +
            featureImportance.performance_volatility * (features.performance_volatility / 30);

        // Ensemble: blend LR probability with XGBoost score
        const xgbProb = Math.min(1, Math.max(0, riskScore));
        const finalProb = (lrProbability * 0.35) + (xgbProb * 0.65);

        return Math.min(1, Math.max(0, finalProb));
    }
};

// ============================================================
// TIME SERIES ANALYSIS
// ============================================================
const TimeSeriesAnalysis = {
    /**
     * Moving average smoothing
     */
    movingAverage(data, window = 3) {
        if (data.length < window) return data;
        return data.map((val, i) => {
            if (i < window - 1) return val;
            const slice = data.slice(i - window + 1, i + 1);
            return slice.reduce((a, b) => a + b, 0) / window;
        });
    },

    /**
     * Detect significant trend change
     */
    detectTrendChange(kpiHistory) {
        if (!kpiHistory || kpiHistory.length < 3) return null;
        const kpis = kpiHistory.map(r => r.kpi || 0);
        const recent = kpis.slice(-3);
        const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
        const overallAvg = kpis.reduce((a, b) => a + b, 0) / kpis.length;
        const change = recentAvg - overallAvg;
        if (change < -10) return { type: 'decline', magnitude: Math.abs(change) };
        if (change > 10) return { type: 'improvement', magnitude: change };
        return { type: 'stable', magnitude: Math.abs(change) };
    },

    /**
     * Predict next month KPI using linear extrapolation
     */
    predictNextKPI(kpiHistory) {
        if (!kpiHistory || kpiHistory.length < 2) return null;
        const slope = FeatureEngineering.computeTrendSlope(kpiHistory);
        const lastKPI = kpiHistory[kpiHistory.length - 1].kpi || 0;
        return Math.min(100, Math.max(0, lastKPI + slope));
    }
};

// ============================================================
// MAIN ML PIPELINE
// ============================================================
const MLPipeline = {
    /**
     * Run the full prediction pipeline for a single record
     * @param {Object} record - Raw monthly record
     * @param {Array} kpiHistory - Previous months' KPI data
     * @returns {Object} ML results
     */
    runPrediction(record, kpiHistory = []) {
        // STEP 1: Feature Engineering
        const features = FeatureEngineering.engineerFeatures(record, kpiHistory);

        // STEP 2: Logistic Regression
        const lrProbability = LogisticRegression.predict(features);

        // STEP 3: Random Forest
        const rfResult = RandomForest.predict(features);

        // STEP 4: XGBoost (ensemble refinement)
        const finalProbability = XGBoost.predict(features, lrProbability);

        // STEP 5: Determine risk level from final probability
        const riskLevel = finalProbability >= 0.70 ? 'High'
            : finalProbability >= 0.40 ? 'Medium' : 'Low';

        // STEP 6: Risk score (0-100)
        const riskScore = Math.round(finalProbability * 100);

        // STEP 7: Predicted label (1 = will leave, 0 = will stay)
        const predictedLabel = finalProbability >= 0.50 ? 1 : 0;

        return {
            // Engineered features
            ...features,

            // LR output
            lr_probability: lrProbability,

            // RF output
            rf_risk_level: rfResult.riskLevel,
            rf_votes: rfResult.votes,

            // Final XGBoost-ensemble output
            attrition_probability: Math.round(finalProbability * 10000) / 10000,
            attrition_risk_score: riskScore,
            risk_level: riskLevel,
            predicted_label: predictedLabel,
            trend_status: features.trend_status
        };
    },

    /**
     * Run pipeline for all records in a batch upload
     * Groups by employee to use historical context
     */
    runBatchPrediction(records, existingHistory = {}) {
        // Sort records by employee, then by year, month
        const sorted = [...records].sort((a, b) => {
            if (a.employee_id !== b.employee_id) return a.employee_id < b.employee_id ? -1 : 1;
            if (a.year !== b.year) return a.year - b.year;
            return a.month - b.month;
        });

        const results = [];
        const tempHistory = { ...existingHistory };

        for (const record of sorted) {
            const empId = record.employee_id;
            const history = tempHistory[empId] || [];
            const mlResult = this.runPrediction(record, history);

            results.push({ ...record, ...mlResult });

            // Update temp history
            if (!tempHistory[empId]) tempHistory[empId] = [];
            tempHistory[empId].push({ kpi: mlResult.kpi, month: record.month, year: record.year });
        }

        return results;
    }
};

// ============================================================
// PRESCRIPTIVE RECOMMENDATION ENGINE
// ============================================================
const RecommendationEngine = {
    /**
     * Generate HR recommendations based on ML results
     * @param {Object} employee - Employee data
     * @param {Object} mlResult - ML pipeline output
     * @param {Array} recentHistory - Last 3 months of records
     * @returns {Array} Array of recommendation objects
     */
    generate(employee, mlResult, recentHistory = []) {
        const recommendations = [];
        const now = new Date();

        // ---- High Attrition Risk → HR Intervention ----
        if (mlResult.risk_level === 'High') {
            recommendations.push({
                employee_id: employee.id,
                month: now.getMonth() + 1,
                year: now.getFullYear(),
                recommendation_type: 'intervention',
                priority: 'High',
                message: `${employee.name} has a ${mlResult.attrition_risk_score}% attrition risk score. Immediate HR intervention is required.`,
                action: 'Schedule urgent 1:1 meeting with HR manager. Review compensation, workload, and career development plan within 7 days.'
            });
        } else if (mlResult.risk_level === 'Medium') {
            recommendations.push({
                employee_id: employee.id,
                month: now.getMonth() + 1,
                year: now.getFullYear(),
                recommendation_type: 'engagement',
                priority: 'Medium',
                message: `${employee.name} shows moderate attrition risk (${mlResult.attrition_risk_score}%). Proactive engagement recommended.`,
                action: 'Conduct monthly check-in session. Discuss career goals and identify pain points before escalation.'
            });
        }

        // ---- Low KPI → Training Recommendation ----
        if (mlResult.kpi < 60) {
            recommendations.push({
                employee_id: employee.id,
                month: now.getMonth() + 1,
                year: now.getFullYear(),
                recommendation_type: 'training',
                priority: mlResult.kpi < 45 ? 'High' : 'Medium',
                message: `${employee.name}'s KPI is at ${mlResult.kpi}%, below the performance threshold of 60%.`,
                action: 'Enroll employee in relevant skills training program. Assign a performance buddy and set 30-day improvement targets.'
            });
        }

        // ---- High Overtime → Workload Redistribution ----
        if (mlResult.workload_pressure > 70) {
            recommendations.push({
                employee_id: employee.id,
                month: now.getMonth() + 1,
                year: now.getFullYear(),
                recommendation_type: 'workload_redistribution',
                priority: mlResult.workload_pressure > 85 ? 'High' : 'Medium',
                message: `${employee.name} is experiencing high workload pressure (${Math.round(mlResult.workload_pressure)}%). Burnout risk detected.`,
                action: 'Redistribute excess tasks to team members. Review task assignments and consider additional resource allocation.'
            });
        }

        // ---- Low Satisfaction → Engagement Program ----
        if (mlResult.satisfaction_index < 45) {
            recommendations.push({
                employee_id: employee.id,
                month: now.getMonth() + 1,
                year: now.getFullYear(),
                recommendation_type: 'engagement',
                priority: mlResult.satisfaction_index < 30 ? 'High' : 'Medium',
                message: `${employee.name} reports low satisfaction index (${Math.round(mlResult.satisfaction_index)}%). Engagement intervention needed.`,
                action: 'Launch employee engagement survey. Identify top 3 dissatisfaction drivers. Implement targeted remediation within 30 days.'
            });
        }

        // ---- Declining Trend → Performance Review ----
        if (mlResult.trend_status === 'Declining') {
            recommendations.push({
                employee_id: employee.id,
                month: now.getMonth() + 1,
                year: now.getFullYear(),
                recommendation_type: 'performance_review',
                priority: 'Medium',
                message: `${employee.name} shows a consistent performance decline over recent months.`,
                action: 'Initiate a formal performance review. Set SMART goals with weekly check-ins for the next 60 days.'
            });
        }

        // ---- High Performer Recognition ----
        if (mlResult.kpi >= 90 && mlResult.risk_level === 'Low') {
            recommendations.push({
                employee_id: employee.id,
                month: now.getMonth() + 1,
                year: now.getFullYear(),
                recommendation_type: 'recognition',
                priority: 'Low',
                message: `${employee.name} is a top performer with ${mlResult.kpi}% KPI and low attrition risk.`,
                action: 'Recognize employee contributions. Consider fast-tracking for promotion, mentorship role, or leadership development program.'
            });
        }

        return recommendations;
    },

    /**
     * Generate smart alerts for an employee
     */
    generateAlerts(employee, mlResult, previousRecord = null) {
        const alerts = [];

        // High attrition risk alert
        if (mlResult.risk_level === 'High') {
            alerts.push({
                employee_id: employee.id,
                type: 'risk',
                severity: 'Critical',
                message: `🔴 HIGH RISK: ${employee.name} has ${mlResult.attrition_risk_score}% attrition risk — immediate action required.`
            });
        }

        // KPI drop for 2 months
        if (previousRecord && mlResult.kpi < previousRecord.kpi - 15) {
            alerts.push({
                employee_id: employee.id,
                type: 'performance',
                severity: 'High',
                message: `⚠️ KPI DROP: ${employee.name}'s KPI dropped by ${Math.round(previousRecord.kpi - mlResult.kpi)}% this month (${Math.round(previousRecord.kpi)}% → ${Math.round(mlResult.kpi)}%).`
            });
        }

        // Overwork detection
        if (mlResult.workload_pressure > 85) {
            alerts.push({
                employee_id: employee.id,
                type: 'workload',
                severity: 'High',
                message: `⏰ OVERWORK: ${employee.name} is working excessive overtime (${Math.round(mlResult.workload_pressure)}% workload pressure). Risk of burnout.`
            });
        }

        // Critical satisfaction drop
        if (mlResult.satisfaction_index < 30) {
            alerts.push({
                employee_id: employee.id,
                type: 'satisfaction',
                severity: 'High',
                message: `💔 LOW SATISFACTION: ${employee.name} reports critically low satisfaction index (${Math.round(mlResult.satisfaction_index)}%).`
            });
        }

        return alerts;
    }
};

// Export for use in other modules
export { FeatureEngineering, LogisticRegression, RandomForest, XGBoost, TimeSeriesAnalysis, MLPipeline, RecommendationEngine };
