# JAX Lighting Industries — HR Analytics & Attrition DSS
## Capstone Documentation: Phase 1 Output

---

## Chapter 1 — Project Overview

### 1.1 Background of the Study

JAX Lighting Industries is a multi-shop lighting products company operating across several locations. As the company grows, managing employee performance, attrition risk, and HR decisions manually has become increasingly inefficient and error-prone. HR managers rely on spreadsheets, informal reports, and intuition — leading to reactive rather than proactive workforce management.

This capstone project addresses these gaps by building a **web-based HR Analytics, KPI Monitoring, and Employee Attrition Prediction Decision Support System (DSS)** powered by Supabase, machine learning models, and a prescriptive recommendation engine.

### 1.2 Statement of the Problem

The following HR problems were identified:

1. **Employee Attrition** — No predictive mechanism exists to identify employees at risk of leaving before they do.
2. **Performance Decline** — KPI tracking is manual, delayed, and inconsistent across shops.
3. **Manual Reporting** — Monthly HR reports are prepared manually, consuming time and prone to data errors.
4. **No Decision Support** — HR managers lack data-driven recommendations for taking corrective action.
5. **Multi-Shop Fragmentation** — No unified system consolidates workforce data across all shop locations.

### 1.3 Objectives of the Study

**General Objective:**
To design and develop a web-based HR Analytics and Employee Attrition Prediction Decision Support System for JAX Lighting Industries.

**Specific Objectives:**
1. To implement **descriptive analytics** for KPI tracking, attendance summaries, and department-level performance dashboards.
2. To develop a **predictive analytics module** using Logistic Regression, Random Forest, and XGBoost to predict employee attrition risk.
3. To build a **prescriptive analytics engine** that automatically generates HR recommendations based on ML outputs.
4. To integrate an **Excel-based HR workflow** for monthly data entry, upload, and ML pipeline trigger.
5. To deploy the system using **Supabase** as a cloud-based backend with authentication and real-time data access.

### 1.4 Scope and Limitations

**Scope:**
- Multi-shop employee management (CRUD)
- Monthly HR data upload via Excel
- Machine learning attrition prediction pipeline (client-side)
- KPI computation and trend analysis
- HR recommendations and smart alerts
- Goal-setting and tracking module
- Report generation and CSV export

**Limitations:**
- ML models are implemented as client-side approximations of trained models (pre-weighted based on IBM HR Analytics dataset patterns)
- The system does not integrate with payroll or biometrics systems
- Real-time push notifications are not implemented (polling-based alerts)

### 1.5 Significance of the Study

| Beneficiary | Benefit |
|---|---|
| HR Head (Super Admin) | Company-wide visibility, ML predictions, and prescriptive actions |
| Shop Manager (Admin) | Shop-level performance tracking and employee management |
| Employees | Fairer performance tracking and career development support |
| JAX Lighting Industries | Reduced attrition, improved workforce productivity |
| Academic Community | Demonstrates ML-DSS integration in HR analytics |

---

## Chapter 2 — Review of Related Literature & Theoretical Framework

### 2.1 Decision Support Systems (DSS) in HR

Decision Support Systems (DSS) are interactive information systems that aid HR managers in making complex decisions by combining data, models, and knowledge (Power, 2002). In the context of HR management, DSS integrates employee data, performance metrics, and predictive models to provide actionable intelligence.

### 2.2 Employee Attrition and Predictive Analytics

Employee attrition — voluntary or involuntary employee departure — is one of the most costly HR challenges. Studies indicate that replacing an employee costs 50–200% of their annual salary (SHRM, 2016). Predictive analytics using machine learning has been widely applied to identify at-risk employees before they leave (Zhao et al., 2018).

**Key predictors of attrition identified in literature:**
- Job satisfaction and work-life balance
- Manager rating and career growth opportunity
- Overtime hours and workload pressure
- KPI performance trends
- Engagement and organizational commitment

### 2.3 Machine Learning Models for Attrition Prediction

| Model | Characteristics | Application |
|---|---|---|
| **Logistic Regression** | Interpretable, probabilistic output | Baseline attrition probability |
| **Random Forest** | Ensemble, handles nonlinearity | Risk classification (Low/Med/High) |
| **XGBoost** | Gradient boosting, high accuracy on tabular data | Final prediction refinement |
| **Time Series Analysis** | Trend detection, forecasting | KPI decline identification |

### 2.4 Theoretical Framework

This system is built on the **Analytics Maturity Model** (Davenport & Harris, 2007):

```
Level 1: Descriptive  → What happened?       (KPI dashboards, reports)
Level 2: Diagnostic   → Why did it happen?   (trend & comparison analysis)
Level 3: Predictive   → What will happen?    (ML attrition prediction)
Level 4: Prescriptive → What should we do?   (HR recommendation engine)
```

### 2.5 Conceptual Framework

```
INPUT                    PROCESS                     OUTPUT
─────────────────────────────────────────────────────────────
Monthly HR Data    →   Feature Engineering      →   KPI Score
(Excel Upload)         KPI Computation              Satisfaction Index
                        Trend Analysis               Workload Pressure
                            ↓
                       ML Pipeline              →   Attrition Probability
                       Logistic Regression          Risk Level (H/M/L)
                       Random Forest                Trend Status
                       XGBoost                      Predicted Label
                            ↓
                       Prescriptive Engine      →   HR Recommendations
                       Rules Engine                 Smart Alerts
                       Priority Scoring             Action Plans
                            ↓
                       Dashboard / Reports      →   HR Decision Support
                       Multi-shop Analytics         KPI Monitoring
                       Goal Tracking                Executive Summary
```

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     PRESENTATION LAYER                       │
│   HTML5 + Vanilla JS + Chart.js                             │
│   ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  │
│   │Dashboard │ │Employees │ │Analytics │ │ ML Pipeline  │  │
│   └──────────┘ └──────────┘ └──────────┘ └──────────────┘  │
└─────────────────────┬───────────────────────────────────────┘
                      │ ES Module imports
┌─────────────────────▼───────────────────────────────────────┐
│                      LOGIC LAYER (Client-side JS)            │
│   ┌─────────────┐ ┌──────────────┐ ┌───────────────────┐   │
│   │ ml-engine.js│ │supabase-svc  │ │excel-workflow.js  │   │
│   │ LR + RF +   │ │ CRUD layer   │ │ SheetJS parser    │   │
│   │ XGBoost +   │ │ Auth service │ │ Template export   │   │
│   │ Time Series │ │ Analytics svc│ │ Snapshot export   │   │
│   └─────────────┘ └──────────────┘ └───────────────────┘   │
└─────────────────────┬───────────────────────────────────────┘
                      │ Supabase JS SDK
┌─────────────────────▼───────────────────────────────────────┐
│                    SUPABASE BACKEND                          │
│   ┌─────────┐  ┌──────────────┐  ┌──────────┐              │
│   │  Auth   │  │  PostgreSQL  │  │ Storage  │              │
│   │  Users  │  │  Database    │  │ Buckets  │              │
│   │  Roles  │  │  RLS Policies│  │ (Excel)  │              │
│   └─────────┘  └──────────────┘  └──────────┘              │
│                                                              │
│   TABLES:                                                    │
│   businesses → shops → employees → monthly_records          │
│   alerts, recommendations, goals, audit_log                 │
└─────────────────────────────────────────────────────────────┘
```

---

## ERD (Entity-Relationship Diagram)

```
BUSINESSES
├── id (PK)
├── name
└── address
     │
     │ 1:N
     ▼
SHOPS
├── id (PK)
├── business_id (FK → businesses)
├── name
├── location
└── manager_name
     │
     │ 1:N
     ▼
EMPLOYEES
├── id (PK)
├── shop_id (FK → shops)
├── employee_code (UNIQUE)
├── name, department, role
├── status, gender, age, hire_date
└── created_at, updated_at
     │
     │ 1:N
     ├──────────────────────────────────────────┐
     ▼                                          ▼
MONTHLY_RECORDS                              GOALS
├── id (PK)                                  ├── id (PK)
├── employee_id (FK → employees)             ├── employee_id (FK)
├── month, year                              ├── kpi_target
├── [RAW] tasks_completed, tasks_total       ├── month, year
├── [RAW] job_satisfaction, work_life_balance├── status
├── [RAW] career_growth, manager_rating      └── notes
├── [RAW] overtime_hours
├── [ENGINEERED] kpi, performance_score           │
├── [ENGINEERED] trend_score, engagement_index    │
├── [ML] attrition_risk_score                     ▼
├── [ML] attrition_probability              ALERTS
├── [ML] risk_level, predicted_label        ├── id (PK)
└── [ML] trend_status                       ├── employee_id (FK)
                                            ├── type, severity
                                            ├── message
                                            └── is_read

                                            RECOMMENDATIONS
                                            ├── id (PK)
                                            ├── employee_id (FK)
                                            ├── recommendation_type
                                            ├── message, priority
                                            ├── action, status
                                            └── month, year

USER_ROLES (Supabase Auth metadata)
├── user_id (FK → auth.users)
├── role: 'super_admin' | 'admin'
└── shop_id (for admin role — limits scope)
```
