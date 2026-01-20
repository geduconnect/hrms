import pool from "../db.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
export const employeeLogin = async(req, res) => {
    const { employee_code, password } = req.body;

    const [rows] = await pool.query(
        "SELECT * FROM employees WHERE employee_code = ? AND status = 'ACTIVE'", [employee_code]
    );

    if (!rows.length) {
        return res.status(401).json({ message: "Invalid credentials" });
    }

    const employee = rows[0];

    const match = await bcrypt.compare(password, employee.password);
    if (!match) {
        return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ id: employee.id, role: "EMPLOYEE" },
        process.env.JWT_SECRET, { expiresIn: "1d" }
    );

    res.cookie("employee_token", token, {
        httpOnly: true,
        sameSite: "lax",
    });

    res.json({ success: true });

};

/* ================= CURRENT EMPLOYEE ================= */
export const getMe = async(req, res) => {
    res.json({
        id: req.employee.id,
        employee_code: req.employee.employee_code,
    });
};

/* ================= LOGOUT ================= */
export const employeeLogout = async(req, res) => {
    res.clearCookie("employee_token");
    res.json({ message: "Logged out" });
};