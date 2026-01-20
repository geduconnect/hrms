import express from "express";
import pool from "../db.js";
import { auth, hrOnly } from "../middleware/auth.js";
import {
    approvePayroll,
    overrideSalary,
    generatePayslip,
    payrollPreview,
    lockPayroll,
} from "../controllers/payrollController.js";
import { isPayrollLocked } from "../utils/isPayrollLocked.js";

const router = express.Router();

/* =================================================
   HR ONLY – PAYROLL CONTROL
================================================= */
router.post("/approve", auth, hrOnly, approvePayroll);
router.post("/override", auth, hrOnly, overrideSalary);
router.get("/preview", auth, hrOnly, payrollPreview);
router.post("/lock", auth, hrOnly, lockPayroll);
router.get("/payslips/me", auth, async(req, res) => {
    const employeeId = req.user.id;

    const [rows] = await pool.query(
        `SELECT month, year, net_salary, created_at
     FROM payrolls
     WHERE employee_id=?
     ORDER BY year DESC, month DESC`, [employeeId]
    );

    res.json(rows);
});

// HR – specific employee
router.get("/payslips/employee/:empId", auth, hrOnly, async(req, res) => {
    const [rows] = await pool.query(
        `SELECT month, year, net_salary, created_at
     FROM payrolls
     WHERE employee_id=?
     ORDER BY year DESC, month DESC`, [req.params.empId]
    );

    res.json(rows);
});
/* =================================================
   SALARY STRUCTURE (HR)
================================================= */
router.post("/salary-structure", auth, hrOnly, async(req, res) => {
    const { employeeId, basic, hra, allowance, loan } = req.body;

    await pool.query(
        `INSERT INTO salary_structures (employee_id, basic, hra, allowance, loan)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       basic=VALUES(basic),
       hra=VALUES(hra),
       allowance=VALUES(allowance),
       loan=VALUES(loan)`, [employeeId, basic, hra, allowance, loan]
    );

    res.json({ success: true });
});
router.get("/status/:month/:year", auth, async(req, res) => {
    const { month, year } = req.params;

    const [
        [row]
    ] = await pool.query(
        "SELECT is_locked FROM payroll_months WHERE month=? AND year=?", [month, year]
    );

    res.json({
        locked: row && row.is_locked === 1,
    });
});

/* =================================================
   PROCESS PAYROLL (HR + LOCK CHECK)
================================================= */
router.post("/process", auth, hrOnly, async(req, res) => {
    const { employeeId, presentDays, month, year } = req.body;

    if (await isPayrollLocked(month, year)) {
        return res.status(403).json({
            message: "Payroll is locked for this month",
        });
    }

    const [salaryRows] = await pool.query(
        "SELECT * FROM salary_structures WHERE employee_id=?", [employeeId]
    );

    if (!salaryRows.length) {
        return res.status(400).json({ message: "Salary structure not defined" });
    }

    const s = salaryRows[0];
    const gross = Number(s.basic) + Number(s.hra) + Number(s.allowance);
    const perDay = gross / 30;
    const earned = perDay * Number(presentDays);
    const deductions = Number(s.loan || 0);
    const net = earned - deductions;

    await pool.query(
        `INSERT INTO payrolls
     (employee_id, month, year, present_days, gross_salary, deductions, net_salary)
     VALUES (?, ?, ?, ?, ?, ?, ?)`, [employeeId, month, year, presentDays, gross, deductions, net]
    );

    res.json({
        success: true,
        grossSalary: gross,
        deductions,
        netSalary: net,
    });
});

/* =================================================
   PAYROLL LIST (HR ONLY)
================================================= */
router.get("/", auth, hrOnly, async(req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT 
        p.id,
        p.month,
        p.year,
        p.present_days,
        p.gross_salary,
        p.deductions,
        p.net_salary,
        e.employee_code,
        CONCAT(e.first_name,' ',e.last_name) AS employee_name
      FROM payrolls p
      JOIN employees e ON e.id=p.employee_id
      ORDER BY p.year DESC, p.month DESC
    `);

        res.json(rows);
    } catch (err) {
        console.error("GET PAYROLL ERROR:", err);
        res.status(500).json({ message: "Failed to fetch payroll list" });
    }
});

/* =================================================
   PAYSLIPS (EMPLOYEE SAFE)
================================================= */
router.get("/salary/payslip", auth, generatePayslip);
router.get("/payslips/me", auth, async(req, res) => {
    const employeeId = req.user.id;

    const [rows] = await pool.query(
        `
    SELECT employee_id, month, year, net_salary
    FROM payrolls
    WHERE employee_id = ?
    ORDER BY year DESC, month DESC
    `, [employeeId]
    );

    res.json(rows);
});
/* HR VIEW SPECIFIC EMPLOYEE PAYSLIPS */
router.get("/payslips/:empId", auth, hrOnly, async(req, res) => {
    const [rows] = await pool.query(
        `SELECT month, year, net_salary, status
     FROM payrolls
     WHERE employee_id=?
     ORDER BY year DESC, month DESC`, [req.params.empId]
    );

    res.json(rows);
});
router.get(
    "/audit/:month/:year",
    auth,
    hrOnly,
    async(req, res) => {
        const { month, year } = req.params;

        const [rows] = await pool.query(
            `
      SELECT 
        pm.month,
        pm.year,
        pm.is_locked,
        pm.locked_at,
        pm.unlocked_at,
        pm.unlock_reason,
        u1.first_name AS locked_by_name,
        u2.first_name AS unlocked_by_name
      FROM payroll_months pm
      LEFT JOIN users u1 ON u1.id = pm.locked_by
      LEFT JOIN users u2 ON u2.id = pm.unlocked_by
      WHERE pm.month=? AND pm.year=?
      `, [month, year]
        );

        res.json(rows[0] || null);
    }
);
export default router;