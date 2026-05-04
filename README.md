# JAX Lighting Industries — HR Analytics DSS
## Setup Guide

---

## Step 1: Configure Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. In the Supabase dashboard, go to **SQL Editor**
3. Copy and run the entire contents of `supabase-schema.sql`
4. Go to **Project Settings → API**
5. Copy your **Project URL** and **anon/public key**

---

## Step 2: Add Your Credentials

Open `config.js` and replace the placeholder values:

```js
const SUPABASE_CONFIG = {
    url: 'https://YOUR_PROJECT_ID.supabase.co',
    anonKey: 'eyJhbGci...'  // your anon key here
};
```

---

## Step 3: Open the App

Since the app uses ES Modules (`type="module"`), you must serve it via a local server — **not** by opening the HTML file directly.

**Option A — VS Code Live Server** (recommended):
- Install the "Live Server" extension in VS Code
- Right-click `index.html` → **Open with Live Server**

**Option B — Python:**
```bash
cd "C:\Users\D I N Y I L\Downloads\CAPPSTONE"
python -m http.server 8080
```
Then open: `http://localhost:8080`

**Option C — Node.js:**
```bash
npx serve .
```

---

## Step 4: Create an HR Admin Account

1. In Supabase dashboard, go to **Authentication → Users**
2. Click **Add User** → fill in email and password
3. Use those credentials to log into the system

---

## Step 5: Add Shops & Employees

1. Navigate to **Shops** → Add your 4 shops (or use the seeded ones)
2. Navigate to **Employees** → Add employees and assign them to shops

---

## Step 6: Run the Monthly Pipeline

1. Go to **Upload / Pipeline**
2. Click **Download Excel Template** — it auto-fills employee codes
3. Fill in the monthly HR data (tasks, satisfaction scores, overtime)
4. Upload the file back into the system
5. Click **Run ML Pipeline** — watch the live log as predictions are generated

---

## File Structure

```
CAPPSTONE/
├── index.html              ← App shell (login + layout)
├── styles.css              ← Full CSS design system
├── config.js               ← Supabase credentials (edit this!)
├── supabase-schema.sql     ← Run this in Supabase SQL Editor
└── js/
    ├── app.js              ← Router, auth, global state
    ├── ml-engine.js        ← LR + RF + XGBoost + Time Series
    ├── excel-workflow.js   ← SheetJS upload/download
    ├── supabase-service.js ← All DB operations
    └── pages/
        ├── dashboard.js        ← Overview & KPI stats
        ├── employees.js        ← Employee CRUD + profiles
        ├── shops.js            ← Shop management
        ├── predictions.js      ← ML attrition predictions
        ├── analytics.js        ← KPI analytics & charts
        ├── recommendations.js  ← HR decision engine
        ├── alerts.js           ← Smart alert system
        ├── goals.js            ← KPI goal tracking
        ├── reports.js          ← HR report suite + export
        └── upload.js           ← ML pipeline UI
```

---

## ML Models Implemented

| Model | Purpose | Output |
|---|---|---|
| **Logistic Regression** | Baseline attrition probability | 0–1 probability |
| **Random Forest** | Ensemble risk classification | Low / Medium / High |
| **XGBoost** | Final prediction refinement | Optimized probability |
| **Time Series** | KPI trend detection | Improving / Stable / Declining |
