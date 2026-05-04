// ============================================================
// JAX LIGHTING INDUSTRIES — EXCEL WORKFLOW ENGINE
// ============================================================
// Uses SheetJS (XLSX) for Excel read/write operations
// ============================================================
'use strict';

const ExcelWorkflow = {
    /**
     * Generate and download monthly HR input template (for HR data entry)
     */
    downloadMonthlyInputFile(employeeList = []) {
        if (!window.XLSX) {
            alert('SheetJS library not loaded. Please check your internet connection.');
            return;
        }

        const XLSX = window.XLSX;
        const headers = [
            'EmployeeID', 'EmployeeName', 'Month', 'Year',
            'TasksCompleted', 'TasksTotal',
            'JobSatisfaction (1-5)', 'WorkLifeBalance (1-5)',
            'CareerGrowth (1-5)', 'ManagerRating (1-5)',
            'OvertimeHours'
        ];

        const now = new Date();
        const currentMonth = now.getMonth() + 1;
        const currentYear = now.getFullYear();

        // Pre-fill with employee list if provided
        const rows = employeeList.length
            ? employeeList.map(e => [
                e.employee_code || e.id, e.name,
                currentMonth, currentYear,
                '', '', '', '', '', '', ''
              ])
            : [['EMP-001', 'Sample Employee', currentMonth, currentYear, 80, 100, 4, 3, 3, 4, 8]];

        const wsData = [headers, ...rows];
        const ws = XLSX.utils.aoa_to_sheet(wsData);

        // Styling: column widths
        ws['!cols'] = [
            { wch: 15 }, { wch: 25 }, { wch: 8 }, { wch: 8 },
            { wch: 14 }, { wch: 10 }, { wch: 22 }, { wch: 22 },
            { wch: 18 }, { wch: 18 }, { wch: 14 }
        ];

        // Freeze top row
        ws['!freeze'] = { xSplit: 0, ySplit: 1, topLeftCell: 'A2' };

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Monthly HR Input');

        // Instructions sheet
        const instructionData = [
            ['JAX LIGHTING INDUSTRIES — Monthly HR Data Entry Template'],
            [''],
            ['INSTRUCTIONS:'],
            ['1. Fill in TasksCompleted and TasksTotal for each employee'],
            ['2. Rate JobSatisfaction, WorkLifeBalance, CareerGrowth, ManagerRating from 1 (Very Low) to 5 (Very High)'],
            ['3. Enter OvertimeHours as total hours worked beyond standard 160 hours/month'],
            ['4. Do NOT modify the EmployeeID or header row'],
            ['5. Save as Excel (.xlsx) and upload via the Upload button in the system'],
            [''],
            ['RATING SCALE:'],
            ['1 = Very Low / Very Dissatisfied'],
            ['2 = Low / Dissatisfied'],
            ['3 = Moderate / Neutral'],
            ['4 = High / Satisfied'],
            ['5 = Very High / Very Satisfied'],
        ];
        const wsInstructions = XLSX.utils.aoa_to_sheet(instructionData);
        wsInstructions['!cols'] = [{ wch: 70 }];
        XLSX.utils.book_append_sheet(wb, wsInstructions, 'Instructions');

        XLSX.writeFile(wb, `JAX_HR_Monthly_Input_${currentYear}_${String(currentMonth).padStart(2, '0')}.xlsx`);
    },

    /**
     * Generate and download monthly ML results snapshot
     */
    downloadMonthlySnapshotFile(records = [], month, year) {
        if (!window.XLSX) {
            alert('SheetJS library not loaded.');
            return;
        }

        const XLSX = window.XLSX;
        const headers = [
            'EmployeeID', 'EmployeeName', 'Department', 'Shop',
            'Month', 'Year',
            'KPI (%)', 'Performance Score',
            'Attrition Risk Score', 'Attrition Probability',
            'Risk Level', 'Trend Status',
            'Satisfaction Index', 'Workload Pressure',
            'Engagement Index', 'LR Probability'
        ];

        const rows = records.map(r => [
            r.employee_id,
            r.employees?.name || '',
            r.employees?.department || '',
            r.employees?.shops?.name || '',
            r.month, r.year,
            r.kpi || 0,
            r.performance_score || 0,
            r.attrition_risk_score || 0,
            r.attrition_probability || 0,
            r.risk_level || '',
            r.trend_status || '',
            r.satisfaction_index || 0,
            r.workload_pressure || 0,
            r.engagement_index || 0,
            r.attrition_probability || 0
        ]);

        const wsData = [headers, ...rows];
        const ws = XLSX.utils.aoa_to_sheet(wsData);
        ws['!cols'] = headers.map(() => ({ wch: 18 }));

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'ML Snapshot');
        XLSX.writeFile(wb, `JAX_ML_Snapshot_${year}_${String(month).padStart(2, '0')}.xlsx`);
    },

    /**
     * Parse uploaded Excel/CSV file and return structured records
     * @param {File} file - The uploaded file object
     * @returns {Promise<Array>} parsed records
     */
    async parseUploadedFile(file) {
        return new Promise((resolve, reject) => {
            if (!window.XLSX) {
                reject(new Error('SheetJS not loaded'));
                return;
            }

            const XLSX = window.XLSX;
            const reader = new FileReader();

            reader.onload = (e) => {
                try {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    const sheetName = workbook.SheetNames[0];
                    const sheet = workbook.Sheets[sheetName];
                    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

                    if (rows.length < 2) {
                        reject(new Error('File is empty or has no data rows'));
                        return;
                    }

                    // Map headers (case-insensitive)
                    const rawHeaders = rows[0].map(h => String(h || '').toLowerCase().replace(/[^a-z0-9]/g, ''));
                    const headerMap = {
                        employeeid: 'employee_id',
                        month: 'month',
                        year: 'year',
                        taskscompleted: 'tasks_completed',
                        taskstotal: 'tasks_total',
                        jobsatisfaction15: 'job_satisfaction',
                        jobsatisfaction: 'job_satisfaction',
                        worklifebalance15: 'work_life_balance',
                        worklifebalance: 'work_life_balance',
                        careergrowth15: 'career_growth',
                        careergrowth: 'career_growth',
                        managerrating15: 'manager_rating',
                        managerrating: 'manager_rating',
                        overtimehours: 'overtime_hours'
                    };

                    const mappedHeaders = rawHeaders.map(h => headerMap[h] || h);

                    const records = [];
                    const errors = [];

                    for (let i = 1; i < rows.length; i++) {
                        const row = rows[i];
                        if (!row || row.every(cell => cell === '' || cell === null || cell === undefined)) continue;

                        const record = {};
                        mappedHeaders.forEach((key, idx) => {
                            record[key] = row[idx] !== undefined ? row[idx] : null;
                        });

                        // Validate required fields
                        if (!record.employee_id) {
                            errors.push(`Row ${i + 1}: Missing EmployeeID`);
                            continue;
                        }
                        if (!record.month || !record.year) {
                            errors.push(`Row ${i + 1}: Missing Month or Year`);
                            continue;
                        }

                        // Type coercion
                        record.month = parseInt(record.month);
                        record.year = parseInt(record.year);
                        record.tasks_completed = parseInt(record.tasks_completed) || 0;
                        record.tasks_total = parseInt(record.tasks_total) || 100;
                        record.job_satisfaction = parseFloat(record.job_satisfaction) || null;
                        record.work_life_balance = parseFloat(record.work_life_balance) || null;
                        record.career_growth = parseFloat(record.career_growth) || null;
                        record.manager_rating = parseFloat(record.manager_rating) || null;
                        record.overtime_hours = parseFloat(record.overtime_hours) || 0;

                        // Validate ranges
                        if (record.month < 1 || record.month > 12) {
                            errors.push(`Row ${i + 1}: Invalid month ${record.month}`);
                            continue;
                        }

                        records.push(record);
                    }

                    resolve({ records, errors });
                } catch (err) {
                    reject(new Error('Failed to parse file: ' + err.message));
                }
            };

            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsArrayBuffer(file);
        });
    },

    /**
     * Resolve employee_id from employee code (looks up in provided employee list)
     */
    resolveEmployeeIds(records, employees) {
        const codeMap = {};
        employees.forEach(e => {
            codeMap[e.employee_code] = e.id;
            codeMap[e.id] = e.id; // also allow direct UUID
        });

        const resolved = [];
        const unresolved = [];

        records.forEach(r => {
            const id = codeMap[String(r.employee_id).trim()];
            if (id) {
                resolved.push({ ...r, employee_id: id });
            } else {
                unresolved.push(r.employee_id);
            }
        });

        return { resolved, unresolved };
    }
};

export { ExcelWorkflow };
