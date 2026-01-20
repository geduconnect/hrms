import pool from "../db.js";

/* Month name → number */
const monthMap = {
    January: 1,
    February: 2,
    March: 3,
    April: 4,
    May: 5,
    June: 6,
    July: 7,
    August: 8,
    September: 9,
    October: 10,
    November: 11,
    December: 12
};

/**
 * Core salary calculation (USED BY PAYSLIP + PAYROLL)
 */
export const calculateSalary = async({ employee_id, month, year }) => {
    const monthNumber = monthMap[month];
    if (!monthNumber) throw new Error("Invalid month");

    /* ================= SALARY STRUCTURE ================= */
    const [
        [structure]
    ] = await pool.query(
        `
    SELECT basic, hra, allowance, loan
    FROM salary_structures
    WHERE employee_id = ?
    `, [employee_id]
    );

    if (!structure) {
        throw new Error("Salary structure not defined");
    }

    const basic = Number(structure.basic || 0);
    const hra = Number(structure.hra || 0);
    const allowance = Number(structure.allowance || 0);
    const loan = Number(structure.loan || 0);

    const gross_salary = basic + hra + allowance;

    /* ================= LOP CALCULATION ================= */
    const [
        [lop]
    ] = await pool.query(
        `
    SELECT
      SUM(
        CASE
          WHEN is_half_day = 1 THEN 0.5
          ELSE 1
        END
      ) AS lop_days
    FROM attendance
    WHERE employee_id = ?
      AND source = 'LOP'
      AND MONTH(date) = ?
      AND YEAR(date) = ?
    `, [employee_id, monthNumber, year]
    );

    const lop_days = Number((lop && lop.lop_days) || 0);

    const totalDays = 30;

    const per_day_salary = gross_salary / totalDays;
    const lop_amount = lop_days * per_day_salary;

    /* ================= FINAL SALARY ================= */
    const total_deductions = lop_amount + loan;
    const net_salary = gross_salary - total_deductions;

    return {
        basic,
        hra,
        allowance,
        gross_salary,
        per_day_salary: Number(per_day_salary.toFixed(2)),
        lop_days,
        lop_amount: Number(lop_amount.toFixed(2)),
        loan,
        total_deductions: Number(total_deductions.toFixed(2)),
        net_salary: Number(net_salary.toFixed(2)),
    };
};


export const calculateMonthlySalary = async(req, res) => {
    try {
        const { employee_id, month, year } = req.query;

        if (!employee_id || !month || !year) {
            return res.status(400).json({
                message: "employee_id, month and year are required",
            });
        }

        const data = await calculateSalary({
            employee_id,
            month,
            year,
        });

        res.json(data);
    } catch (err) {
        console.error("Salary error:", err);
        res.status(400).json({ message: err.message });
    }
};


/* ================= EMPLOYEE ================= */
export const getMyMonthlySalary = async(req, res) => {
    try {
        const employee_id = req.employee.id;
        const { month } = req.query;

        if (!month) {
            return res.status(400).json({ message: "month is required (YYYY-MM)" });
        }

        const [year, m] = month.split("-").map(Number);
        const start = new Date(year, m - 1, 1);
        const end = new Date(year, m, 0);

        const [
            [emp]
        ] = await pool.query(
            `SELECT monthly_salary FROM employees WHERE id=?`, [employee_id]
        );

        if (!emp) return res.status(404).json({ message: "Employee not found" });

        const monthlySalary = Number(emp.monthly_salary);
        const workingDays = 30;

        const [attendance] = await pool.query(
            `
      SELECT date, status, source
      FROM attendance
      WHERE employee_id=?
        AND date BETWEEN ? AND ?
      `, [employee_id, start, end]
        );

        let unpaidDays = 0;
        attendance.forEach((a) => {
            if (a.source === "LOP") unpaidDays += 1;
        });

        const uniqueDays = new Set(attendance.map((a) => a.date)).size;
        const missingDays = workingDays - uniqueDays;
        if (missingDays > 0) unpaidDays += missingDays;

        const perDaySalary = monthlySalary / workingDays;
        const deduction = unpaidDays * perDaySalary;
        const finalSalary = monthlySalary - deduction;

        res.json({
            month,
            monthly_salary: monthlySalary,
            working_days: workingDays,
            per_day_salary: perDaySalary.toFixed(2),
            unpaid_leave_days: unpaidDays,
            final_salary: finalSalary.toFixed(2),
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Salary calculation failed" });
    }
};


/* HR wrapper */
export const getEmployeeMonthlySalary = async(req, res) => {
    req.employee = { id: Number(req.params.employee_id) };
    return getMyMonthlySalary(req, res);
};
export const getSalaryByEmployee = async(req, res) => {
    try {
        const { employeeId } = req.params;

        const [rows] = await pool.query(
            "SELECT * FROM salary_structures WHERE employee_id = ?", [employeeId]
        );

        if (!rows.length) {
            return res.json(null); // IMPORTANT: return null cleanly
        }

        res.json(rows[0]);
    } catch (err) {
        console.error("GET SALARY ERROR:", err);
        res.status(500).json({ message: "Failed to fetch salary" });
    }
};
export const getPayslipHistory = async(req, res) => {
    try {
        const employee_id = req.employee.id;

        const [rows] = await pool.query(
            `
      SELECT month, file_path
      FROM payslips
      WHERE employee_id = ?
      ORDER BY month DESC
      `, [employee_id]
        );

        res.json(rows);
    } catch (err) {
        console.error("Payslip history error:", err);
        res.status(500).json({
            message: "Failed to load payslip history",
        });
    }
};