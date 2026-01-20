import pool from "../db.js";
import fs from "fs";
import path from "path";
import bcrypt from "bcrypt";

import puppeteer from "puppeteer";
import { fileURLToPath } from "url";
import { createNotification } from "./notificationController.js";

const __filename = fileURLToPath(
    import.meta.url);
const __dirname = path.dirname(__filename);

/* ================== DEPARTMENTS ================== */
export const getDepartments = async(req, res) => {
    const [rows] = await pool.query("SELECT * FROM departments WHERE status = 1");
    res.json(rows);
};

export const createDepartment = async(req, res) => {
    const { name } = req.body;
    await pool.query("INSERT INTO departments (name) VALUES (?)", [name]);
    res.json({ message: "Department created" });
};

/* ================== DESIGNATIONS ================== */
export const getDesignations = async(req, res) => {
    const [rows] = await pool.query(`
    SELECT d.*, dep.name AS department
    FROM designations d
    LEFT JOIN departments dep ON dep.id = d.department_id
    WHERE d.status = 1
  `);
    res.json(rows);
};

export const createDesignation = async(req, res) => {
    const { name, department_id } = req.body;
    await pool.query(
        "INSERT INTO designations (name, department_id) VALUES (?, ?)", [name, department_id]
    );
    res.json({ message: "Designation created" });
};

/* ================== EMPLOYEES LIST ================== */
export const getEmployees = async(req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT 
        e.id,
        e.employee_code,
        e.first_name,
        e.last_name,
        e.phone,
        e.email,
        e.status,
        e.joining_date,
        e.employment_type,
        d.name AS department,
        des.name AS designation,
        CONCAT(rm.first_name, ' ', rm.last_name) AS reporting_manager
      FROM employees e
      LEFT JOIN departments d ON d.id = e.department_id
      LEFT JOIN designations des ON des.id = e.designation_id
      LEFT JOIN employees rm ON rm.id = e.reporting_manager_id
      ORDER BY e.id DESC
    `);

        res.json(rows);
    } catch (err) {
        console.error("getEmployees error:", err);
        res.status(500).json({ message: "Failed to fetch employees" });
    }
};

export const createEmployee = async(req, res) => {
    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        const {
            first_name,
            last_name,
            phone,
            email,
            department_id,
            designation_id,
            reporting_manager_id,
            joining_date,
            employment_type,
        } = req.body || {};

        /* ========= Generate Employee Code ========= */
        const [
            [last]
        ] = await conn.query(`
      SELECT employee_code 
      FROM employees 
      WHERE employee_code LIKE 'GEC%' 
      ORDER BY id DESC 
      LIMIT 1
    `);

        let newCode = "GEC0001";

        if (last && last.employee_code) {
            const lastNumber = parseInt(last.employee_code.replace("GEC", ""), 10);
            const nextNumber = lastNumber + 1;
            newCode = "GEC" + nextNumber.toString().padStart(4, "0");
        }

        /* ========= Generate Password ========= */
        const rawPassword = "GEC@" + Math.floor(1000 + Math.random() * 9000);
        const hashedPassword = await bcrypt.hash(rawPassword, 10);

        /* ========= Files ========= */
        const resume =
            req.files && req.files.resume && req.files.resume[0] ?
            req.files.resume[0].path :
            null;

        const id_proof =
            req.files && req.files.id_proof && req.files.id_proof[0] ?
            req.files.id_proof[0].path :
            null;

        const offer_letter =
            req.files && req.files.offer_letter && req.files.offer_letter[0] ?
            req.files.offer_letter[0].path :
            null;

        /* ========= Insert Employee ========= */
        const [result] = await conn.query(
            `
      INSERT INTO employees
      (employee_code, first_name, last_name, phone, email, password,
       department_id, designation_id, reporting_manager_id, joining_date, employment_type,
       resume, id_proof, offer_letter)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
                newCode,
                first_name,
                last_name,
                phone || null,
                email || null,
                hashedPassword,
                department_id || null,
                designation_id || null,
                reporting_manager_id || null,
                joining_date || null,
                employment_type || null,
                resume,
                id_proof,
                offer_letter,
            ]
        );

        const employeeId = result.insertId;

        /* ========= AUTO ASSIGN LEAVE BALANCE ========= */
        await conn.query(
            `
      INSERT INTO leave_balances (employee_id, leave_type_id, total_days, remaining_days)
      SELECT ?, id, max_days, max_days
      FROM leave_types
      WHERE status = 1
      `, [employeeId]
        );

        await conn.commit();

        res.json({
            message: "Employee created successfully",
            employee_code: newCode,
            password: rawPassword, // 👈 HR will share this
        });
    } catch (err) {
        await conn.rollback();
        console.error("createEmployee error:", err);
        res.status(500).json({ message: "Failed to create employee" });
    } finally {
        conn.release();
    }
};
export const updateEmployee = async(req, res) => {
    const id = req.params.id;
    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        const body = req.body || {};

        const first_name = body.first_name || null;
        const last_name = body.last_name || null;
        const phone = body.phone || null;
        const email = body.email || null;
        const department_id = body.department_id || null;
        const designation_id = body.designation_id || null;
        const reporting_manager_id = body.reporting_manager_id || null;
        const joining_date = body.joining_date || null;
        const employment_type = body.employment_type || null;
        const status = body.status || "ACTIVE";

        let resume = null;
        let id_proof = null;
        let offer_letter = null;

        if (req.files && req.files.resume && req.files.resume[0]) {
            resume = req.files.resume[0].path;
        }

        if (req.files && req.files.id_proof && req.files.id_proof[0]) {
            id_proof = req.files.id_proof[0].path;
        }

        if (req.files && req.files.offer_letter && req.files.offer_letter[0]) {
            offer_letter = req.files.offer_letter[0].path;
        }

        let query = `
      UPDATE employees SET
        first_name = ?,
        last_name = ?,
        phone = ?,
        email = ?,
        department_id = ?,
        designation_id = ?,
        reporting_manager_id = ?,
        joining_date = ?,
        employment_type = ?,
        status = ?
    `;

        const params = [
            first_name,
            last_name,
            phone,
            email,
            department_id,
            designation_id,
            reporting_manager_id,
            joining_date,
            employment_type,
            status
        ];

        if (resume) {
            query += `, resume = ?`;
            params.push(resume);
        }

        if (id_proof) {
            query += `, id_proof = ?`;
            params.push(id_proof);
        }

        if (offer_letter) {
            query += `, offer_letter = ?`;
            params.push(offer_letter);
        }

        query += ` WHERE id = ?`;
        params.push(id);

        await conn.query(query, params);
        await conn.commit();

        res.json({ message: "Employee updated successfully" });

    } catch (err) {
        await conn.rollback();
        console.error("updateEmployee error:", err);
        res.status(500).json({ message: "Failed to update employee" });
    } finally {
        conn.release();
    }
};

/* ================== DEACTIVATE EMPLOYEE ================== */
export const deactivateEmployee = async(req, res) => {
    const { id } = req.params;
    await pool.query("UPDATE employees SET status = 'INACTIVE' WHERE id = ?", [
        id,
    ]);
    res.json({ message: "Employee deactivated" });
};

/* ================== GET EMPLOYEE BY ID ================== */
export const getEmployeeById = async(req, res) => {
    const { id } = req.params;

    try {
        const [
            [row]
        ] = await pool.query(
            `
      SELECT 
        e.id,
        e.employee_code,
        e.first_name,
        e.last_name,
        e.email,
        e.phone,
        e.status,
        e.joining_date,
        e.employment_type,
        e.resume,
        e.id_proof,
        e.offer_letter,
        d.name AS department,
        des.name AS designation,
        CONCAT(rm.first_name, ' ', rm.last_name) AS reporting_manager
      FROM employees e
      LEFT JOIN departments d ON d.id = e.department_id
      LEFT JOIN designations des ON des.id = e.designation_id
      LEFT JOIN employees rm ON rm.id = e.reporting_manager_id
      WHERE e.id = ?
      `, [id]
        );

        if (!row) {
            return res.status(404).json({ message: "Employee not found" });
        }

        res.json(row);
    } catch (err) {
        console.error("getEmployeeById error:", err);
        res.status(500).json({ message: "Failed to fetch employee" });
    }
};
export const createOfferLetter = async(req, res) => {
    try {
        const {
            employee_id,
            designation,
            joining_date,
            location,
            salary_in_hand,
            offer_html
        } = req.body;

        if (!employee_id || !designation || !joining_date || !location || !salary_in_hand || !offer_html) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        // ❌ Prevent duplicate final offer letters
        const [existing] = await pool.query(
            "SELECT id FROM offer_letters WHERE employee_id = ? AND is_locked = 1", [employee_id]
        );

        if (existing.length > 0) {
            return res.status(409).json({ message: "Offer letter already finalized for this employee" });
        }

        await pool.query(
            `
      INSERT INTO offer_letters
      (employee_id, designation, joining_date, location, salary_in_hand, offer_html, is_locked)
      VALUES (?, ?, ?, ?, ?, ?, 1)
      `, [employee_id, designation, joining_date, location, salary_in_hand, offer_html]
        );

        // 🔔 Notify employee
        await createNotification({
            employee_id,
            title: "Offer Letter Issued",
            message: `Your offer letter for ${designation} has been issued. Please check your portal.`
        });

        res.json({
            success: true,
            message: "Offer letter created, locked & employee notified"
        });

    } catch (err) {
        console.error("Create Offer Letter Error:", err);
        res.status(500).json({ message: "Failed to create offer letter" });
    }
};
export const getAllOfferLetters = async(req, res) => {
    const [rows] = await pool.query(`
    SELECT 
      ol.id,
      ol.employee_id,
      CONCAT(e.first_name,' ',e.last_name) AS employee_name,
      ol.designation,
      ol.joining_date,
      ol.location,
      ol.salary_in_hand,
      ol.is_locked,
      ol.created_at
    FROM offer_letters ol
    JOIN employees e ON e.id = ol.employee_id
    ORDER BY ol.created_at DESC
  `);

    res.json(rows);
};


/* GET ONE */
export const getOfferLetterById = async(req, res) => {
    const [rows] = await pool.query(
        `
    SELECT ol.*, 
           CONCAT(e.first_name,' ',e.last_name) AS employee_name
    FROM offer_letters ol
    JOIN employees e ON e.id = ol.employee_id
    WHERE ol.id = ?
    `, [req.params.id]
    );

    if (!rows.length) {
        return res.status(404).json({ message: "Offer letter not found" });
    }

    res.json(rows[0]);
};


/* DELETE */
export const deleteOfferLetter = async(req, res) => {
    const [rows] = await pool.query(
        "SELECT is_locked FROM offer_letters WHERE id = ?", [req.params.id]
    );

    if (!rows.length) {
        return res.status(404).json({ message: "Offer letter not found" });
    }

    if (rows[0].is_locked) {
        return res.status(403).json({
            message: "Finalized offer letters cannot be deleted"
        });
    }

    await pool.query("DELETE FROM offer_letters WHERE id = ?", [req.params.id]);

    res.json({ message: "Offer letter deleted" });
};


export const createSalary = async(req, res) => {
    const { employee_id, fixed_salary, variable_salary, travel_allowance, da_allowance, incentives } = req.body;

    await pool.query(`
    INSERT INTO salary_structures 
    (employee_id, fixed_salary, variable_salary, travel_allowance, da_allowance, incentives)
    VALUES (?, ?, ?, ?, ?, ?)
  `, [employee_id, fixed_salary, variable_salary, travel_allowance, da_allowance, incentives]);

    res.json({ message: "Salary structure saved" });
};

export const getSalaryByEmployee = async(req, res) => {
    const { employeeId } = req.params;
    const [rows] = await pool.query(`SELECT * FROM salary_structures WHERE employee_id=?`, [employeeId]);
    res.json(rows[0]);
};