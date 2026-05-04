
# DATA COLLECTION LETTER & SURVEY FORM
## JAX Lighting Industries — HR Analytics & Attrition Prediction Study

---

## PART 1: FORMAL DATA COLLECTION LETTER

---

**[Date]**

**To:**
The Business Owner / HR Manager
JAX Lighting Industries
Metro Manila, Philippines

**Subject: Request for Employee Data Collection for Academic Research — HR Analytics and Attrition Prediction System**

Dear Sir/Madam,

We are undergraduate students from **[Your School/University Name]**, currently completing our capstone research project titled:

> **"A Machine Learning-Based Decision Support System for Predicting Employee Attrition and Performance in Small and Medium-Sized Enterprises"**

In partial fulfillment of our requirements for our degree, we are conducting a study that aims to develop a **data-driven HR Decision Support System (DSS)** that can predict employee attrition risk and forecast performance using machine learning models. The findings of this study will be used solely for **academic and research purposes**.

We are respectfully requesting your consent to collect **anonymized employee information** from your establishment. The data to be collected will cover the following general categories:

- **Employee Demographics** – age, gender, department, and role (no names or personal identifiers)
- **Work Information** – hire date, shop/branch assignment
- **Monthly Performance Data** – tasks completed, KPI scores (collected per month)
- **Engagement Factors** – job satisfaction, work-life balance, career growth, manager relationship ratings (measured using a 5-point Likert scale)
- **Work Conditions** – overtime hours rendered per month

All data will be:
- Assigned a unique **Employee ID** to ensure anonymity
- Used **exclusively for academic research** and will not be shared with any third parties
- Protected and handled in compliance with the **Data Privacy Act of 2012 (Republic Act No. 10173)**

We estimate that the data collection process will take approximately **15–20 minutes per employee**, using the attached survey questionnaire.

We humbly seek your approval to conduct this data collection on a **monthly basis** for a period of **[1–6 months]**, as time-series data is critical to the accuracy of our machine learning models.

We assure you that the results of this study may also benefit your business by providing preliminary HR insights through our system's dashboard and analytics tools.

Should you have any questions or concerns regarding this study, please do not hesitate to contact us:

**Researcher/s:**
- [Full Name], [Email Address], [Contact Number]
- [Full Name], [Email Address], [Contact Number]
- [Full Name], [Email Address], [Contact Number]

**Research Adviser:**
- [Adviser Full Name], [Email Address]

We sincerely thank you for your time and cooperation. We look forward to your favorable response.

Respectfully yours,

___________________________
**[Lead Researcher Name]**
Capstone Researcher
[Program / Course]
[School Name]

___________________________
**[Adviser Name]**
Research Adviser
[School Name]

---

### CONSENT SECTION

I, _________________________________, in my capacity as **[Business Owner / HR Manager]** of **[Company/Shop Name]**, hereby **AGREE / DO NOT AGREE** (circle one) to allow the researchers to collect anonymized employee data from our establishment for the purpose described above.

**Signature:** ___________________________

**Date:** ___________________________

**Company Stamp (if any):**

---
---

## PART 2: EMPLOYEE DATA COLLECTION SURVEY FORM

**Instructions:** This form is to be filled out by each participating employee or encoded by an authorized HR representative. All responses are **strictly confidential** and will only be used for academic research. Do NOT write your actual name.

---

### SECTION A — EMPLOYEE PROFILE (Encoded by HR — One-time Setup)

| Field | Value |
|---|---|
| **Employee Code** *(assigned by researcher, e.g., EMP-001)* | ________________ |
| **Age** | ________________ |
| **Gender** | Male / Female / Other |
| **Department** | ________________ |
| **Role / Position** | ________________ |
| **Shop / Branch Assigned** | ________________ |
| **Hire Date** *(Month and Year only)* | ________________ |
| **Current Employment Status** | Active / Inactive / Resigned / Terminated |

---

### SECTION B — MONTHLY PERFORMANCE DATA

**Record Month:** _____________ Record Year: _____________

| Field | Value |
|---|---|
| **Total Tasks Assigned This Month** | ________________ |
| **Total Tasks Completed This Month** | ________________ |
| **Overtime Hours Rendered This Month** | ________________ hrs |

---

### SECTION C — EMPLOYEE ENGAGEMENT SURVEY
#### (5-Point Likert Scale)

Scale: 1 = Strongly Disagree (Very Low) | 2 = Disagree (Low) | 3 = Neutral (Moderate) | 4 = Agree (High) | 5 = Strongly Agree (Very High)

---

**C1. JOB SATISFACTION**
"I am satisfied with my current job role and responsibilities."

Rating (circle one): 1  2  3  4  5

---

**C2. WORK-LIFE BALANCE**
"I am able to maintain a healthy balance between my work and personal life."

Rating (circle one): 1  2  3  4  5

---

**C3. CAREER GROWTH**
"I see opportunities for growth and advancement in my current position."

Rating (circle one): 1  2  3  4  5

---

**C4. MANAGERIAL RELATIONSHIP**
"My manager/supervisor treats me fairly and provides adequate support."

Rating (circle one): 1  2  3  4  5

---

### SECTION D — ATTRITION INDICATOR (HR-Only, do NOT show to employees)

| Field | Value |
|---|---|
| **Did this employee resign/leave within this recorded month?** | Yes / No |
| **If Yes, reason (optional):** | ________________ |

---

Thank you for your participation. Your cooperation greatly contributes to the advancement of HR technology research.

---
---

## PART 3: DATA ENCODING GUIDE (For Researchers)

After collecting the physical surveys, encode the data into the system using the mapping below:

### Employee Profile → employees table

| Survey Field | Database Column | Notes |
|---|---|---|
| Employee Code | employee_code | e.g., EMP-001 |
| Name (if provided) | name | Use alias if anonymous |
| Shop/Branch | shop_id | Map to shops table |
| Department | department | e.g., Sales, Operations |
| Role/Position | role | e.g., Sales Associate |
| Hire Date | hire_date | Format: YYYY-MM-DD |
| Status | status | Active / Resigned / etc. |
| Age | age | Integer |
| Gender | gender | Male / Female / Other |

### Monthly Survey → monthly_records table

| Survey Field | Database Column | Notes |
|---|---|---|
| Record Month | month | 1–12 |
| Record Year | year | e.g., 2025 |
| Tasks Assigned | tasks_total | Integer |
| Tasks Completed | tasks_completed | Integer |
| Overtime Hours | overtime_hours | Decimal (e.g., 4.5) |
| Job Satisfaction | job_satisfaction | 1.0–5.0 |
| Work-Life Balance | work_life_balance | 1.0–5.0 |
| Career Growth | career_growth | 1.0–5.0 |
| Managerial Relationship | manager_rating | 1.0–5.0 |

NOTE: ML-computed fields (kpi, performance_score, attrition_risk_score, risk_level, etc.) are automatically calculated by the system after data upload. You do NOT need to manually fill those.

---

## PART 4: SAMPLE DATASET STRUCTURE (CSV Format for Upload)

employee_code, name, department, role, age, gender, hire_date, status, shop, month, year, tasks_completed, tasks_total, overtime_hours, job_satisfaction, work_life_balance, career_growth, manager_rating

EMP-001, Employee A, Sales, Sales Associate, 28, Female, 2022-03-01, Active, JAX Main Branch, 1, 2025, 18, 20, 4.5, 4, 3, 3, 4
EMP-002, Employee B, Operations, Warehouse Staff, 35, Male, 2020-06-15, Active, JAX North Shop, 1, 2025, 12, 20, 10.0, 2, 2, 2, 3
EMP-003, Employee C, Admin, HR Assistant, 24, Female, 2023-01-10, Active, JAX South Shop, 1, 2025, 20, 20, 0.0, 5, 5, 4, 5
EMP-004, Employee D, Sales, Senior Sales, 41, Male, 2018-09-20, Active, JAX East Branch, 1, 2025, 15, 20, 6.0, 3, 3, 4, 3
EMP-005, Employee E, Maintenance, Technician, 30, Male, 2021-11-05, Resigned, JAX Main Branch, 1, 2025, 8, 20, 15.0, 1, 1, 1, 2

---

Document prepared for: JAX Lighting Industries HR Analytics and Attrition Prediction Capstone Project
Version: 1.0 | Date: May 2026
