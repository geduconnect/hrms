import pool from "../db.js";
import { createNotification } from "./notificationController.js";
import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";
import { calculateSalary } from "./salaryController.js";
import { isPayrollLocked } from "../utils/isPayrollLocked.js";
/* ================= APPROVE & LOCK ================= */
export const approvePayroll = async(req, res) => {
    const { employee_id, month } = req.body;
    const hr_id = req.user.id;

    await pool.query(
        `
    INSERT IGNORE INTO payroll_locks
    (employee_id, month, approved_by)
    VALUES (?, ?, ?)
    `, [employee_id, month, hr_id]
    );

    // 🔔 Notify EMPLOYEE
    await createNotification({
        employee_id,
        title: "Payroll Approved",
        message: `Your salary for ${month} has been approved and locked.`,
    });

    // 🔔 Notify HR (optional audit)
    await createNotification({
        user_id: hr_id,
        title: "Payroll Locked",
        message: `Payroll locked for employee ID ${employee_id} (${month}).`,
    });

    res.json({ message: "Payroll approved & notifications sent" });
};

/* ================= SALARY OVERRIDE ================= */
export const overrideSalary = async(req, res) => {
    const { employee_id, month, final_salary, reason } = req.body;
    const hr_id = req.user.id;

    if (!reason || reason.trim().length < 5) {
        return res.status(400).json({ message: "Reason is mandatory" });
    }

    await pool.query(
        `
    INSERT INTO salary_overrides
    (employee_id, month, final_salary, reason, overridden_by)
    VALUES (?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      final_salary = VALUES(final_salary),
      reason = VALUES(reason),
      overridden_by = VALUES(overridden_by)
    `, [employee_id, month, final_salary, reason, hr_id]
    );

    // 🔔 Notify EMPLOYEE
    await createNotification({
        employee_id,
        title: "Salary Updated",
        message: `Your salary for ${month} was updated. Reason: ${reason}`,
    });

    // 🔔 Notify HR (audit trail)
    await createNotification({
        user_id: hr_id,
        title: "Salary Override",
        message: `Salary overridden for employee ${employee_id} (${month}).`,
    });

    res.json({ message: "Salary overridden & notifications sent" });
};

export const generatePayslip = async(req, res) => {
    try {
        const employee_id = req.user.id;
        const { month, year } = req.query;

        if (!month || !year) {
            return res.status(400).json({ message: "Month and year required" });
        }

        // 🔒 Payroll lock check
        if (await isPayrollLocked(month, year)) {
            return res.status(403).json({
                message: "Payroll is locked for this month",
            });
        }

        const salary = await calculateSalary({
            employee_id,
            month,
            year,
        });

        /* 📁 Ensure directory exists */
        const dir = path.join(process.cwd(), "uploads", "payslips");
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }

        const fileName = `payslip_${employee_id}_${year}_${month}.pdf`;
        const filePath = path.join(dir, fileName);

        /* 📄 Generate PDF */
        const doc = new PDFDocument({ size: "A4", margin: 50 });
        doc.pipe(fs.createWriteStream(filePath));

        doc.fontSize(18).text("Salary Slip", { align: "center" });
        doc.moveDown();

        doc.fontSize(12).text(`Employee ID: ${employee_id}`);
        doc.text(`Month: ${month} ${year}`);
        doc.moveDown();

        doc.text(`Basic: ₹${salary.basic}`);
        doc.text(`HRA: ₹${salary.hra}`);
        doc.text(`Allowance: ₹${salary.allowance}`);
        doc.moveDown();

        doc.text(`Gross Salary: ₹${salary.gross_salary}`);
        doc.text(`Total Deductions: ₹${salary.total_deductions}`);
        doc.moveDown();

        doc.fontSize(14).text(`Net Salary: ₹${salary.net_salary}`, {
            underline: true,
        });

        doc.end();

        res.json({
            message: "Payslip generated",
            file: `/uploads/payslips/${fileName}`,
            breakup: {
                earnings: {
                    basic: salary.basic,
                    hra: salary.hra,
                    allowance: salary.allowance,
                },
                deductions: {
                    lop: salary.lop_amount,
                    loan: salary.loan,
                },
                gross: salary.gross_salary,
                total_deductions: salary.total_deductions,
                net: salary.net_salary,
            },
        });
    } catch (err) {
        console.error("GENERATE PAYSLIP ERROR 👉", err);
        res.status(400).json({ message: err.message });
    }
};

export const payrollPreview = async(req, res) => {
    const { month } = req.query;

    const [employees] = await pool.query(
        `SELECT id FROM employees WHERE status='ACTIVE'`
    );

    const result = [];

    for (const e of employees) {
        const [
            [emp]
        ] = await pool.query(
            `SELECT monthly_salary FROM employees WHERE id=?`, [e.id]
        );

        result.push({
            employee_id: e.id,
            monthly_salary: emp.monthly_salary,
        });
    }

    res.json(result);
};

export const lockPayroll = async(req, res) => {
    try {
        const { month, year } = req.body;

        if (!month || !year) {
            return res.status(400).json({ message: "Month and year required" });
        }

        if (await isPayrollLocked(month, year)) {
            return res.status(400).json({ message: "Payroll already locked" });
        }

        await pool.query(
            `INSERT INTO payroll_months (month, year, is_locked, locked_by, locked_at)
       VALUES (?, ?, 1, ?, NOW())
       ON DUPLICATE KEY UPDATE
         is_locked=1,
         locked_by=VALUES(locked_by),
         locked_at=NOW()`, [month, year, req.user.id]
        );

        res.json({ message: "Payroll locked successfully" });
    } catch (err) {
        console.error("LOCK PAYROLL ERROR:", err);
        res.status(500).json({ message: "Server error" });
    }
};