import express from "express";
import pool from "../db.js";
import { auth, employeeAuth, hrOnly } from "../middleware/auth.js";
import multer from "multer";
import {
    getMyProfile,
    updateMyProfile,
    getMyDocuments,
    uploadMyDocument,
    deleteMyDocument,
    getMyOfferLetter
} from "../controllers/employeeController.js";
const router = express.Router();

/* ================= MULTER SETUP ================= */

const storage = multer.diskStorage({
    destination: "uploads/documents",
    filename: (req, file, cb) => {
        cb(null, Date.now() + "_" + file.originalname);
    },
});

const upload = multer({ storage });

/* =================================================
   ADD EMPLOYEE (HR ONLY)
================================================= */

router.get("/me", employeeAuth, getMyProfile);
router.put("/me", employeeAuth, updateMyProfile);

router.get("/documents", employeeAuth, getMyDocuments);
router.post("/documents", employeeAuth, upload.single("file"), uploadMyDocument);
router.delete("/documents/:id", employeeAuth, deleteMyDocument);

router.get("/offer-letter", employeeAuth, getMyOfferLetter);
export const createEmployee = async(req, res) => {
    try {
        const {
            first_name,
            last_name,
            email,
            phone,
            password,
            role_id,
            department_id,
            designation_id,
            joining_date,
            salary,
            address
        } = req.body;

        // ===== HARD VALIDATION =====
        if (!first_name || !last_name || !email || !phone || !password || !role_id) {
            return res.status(400).json({ message: "Required fields missing" });
        }

        // ===== HASH PASSWORD =====
        const hashed = await bcrypt.hash(password, 10);

        // ===== GENERATE EMPLOYEE CODE =====
        const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM employees`);
        const empCode = "GEC" + String(countRows[0].total + 1).padStart(4, "0");

        // ===== INSERT =====
        const [result] = await pool.query(
            `
      INSERT INTO employees
      (
        employee_code,
        first_name,
        last_name,
        email,
        phone,
        password,
        role_id,
        department_id,
        designation_id,
        joining_date,
        salary,
        address,
        status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE')
      `, [
                empCode,
                first_name,
                last_name,
                email,
                phone,
                hashed,
                role_id,
                department_id || null,
                designation_id || null,
                joining_date || null,
                salary || null,
                address || null
            ]
        );

        res.json({ message: "Employee created successfully", id: result.insertId });

    } catch (err) {
        console.error("Create Employee Error:", err);
        res.status(500).json({ message: "Failed to create employee" });
    }
};


/* =================================================
   GET ALL EMPLOYEES (HR)
================================================= */
router.get("/hr/employees", auth, hrOnly, async(req, res) => {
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

        d.name AS department,
        des.name AS designation,

        CONCAT(rm.first_name, ' ', rm.last_name) AS reporting_manager,

        s.name AS shift_name,
        s.start_time AS shift_start,
        s.end_time AS shift_end

      FROM employees e
      LEFT JOIN departments d ON d.id = e.department_id
      LEFT JOIN designations des ON des.id = e.designation_id
      LEFT JOIN employees rm ON rm.id = e.reporting_manager_id
      LEFT JOIN shifts s ON s.id = e.shift_id

      ORDER BY e.id DESC
    `);

        res.json(rows);
    } catch (err) {
        console.error("GET EMPLOYEES ERROR:", err);
        res.status(500).json({ message: "Failed to fetch employees" });
    }
});



router.get("/:id", auth, async(req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT * FROM employees WHERE id = ?", [req.params.id]
        );

        if (!rows.length) {
            return res.status(404).json({ message: "Employee not found" });
        }

        res.json(rows[0]);
    } catch (err) {
        console.error("GET EMPLOYEE ERROR:", err);
        res.status(500).json({ message: "Failed to fetch employee" });
    }
});

/* =================================================
   UPDATE EMPLOYEE (HR)
================================================= */

router.put(
    "/:id",
    auth,
    hrOnly,
    upload.any(),
    async(req, res) => {
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            console.log("REQ BODY =>", req.body); // 🔴 MUST SHOW VALUES
            console.log("REQ FILES =>", req.files); // 🔴 MUST SHOW FILES

            const { id } = req.params;

            const first_name = req.body.first_name || null;
            const last_name = req.body.last_name || null;
            const phone = req.body.phone || null;
            const email = req.body.email || null;
            const department_id = req.body.department_id || null;
            const designation_id = req.body.designation_id || null;
            const shift_id = req.body.shift_id || null;
            const reporting_manager_id = req.body.reporting_manager_id || null;
            const joiningDate = req.body.joiningDate || null;
            const employmentType = req.body.employmentType || null;
            const status = req.body.status || "ACTIVE";

            let resume = null;
            let id_proof = null;
            let offer_letter = null;

            if (req.files && req.files.length > 0) {
                req.files.forEach((file) => {
                    if (file.fieldname === "resume") resume = file.path;
                    if (file.fieldname === "id_proof") id_proof = file.path;
                    if (file.fieldname === "offer_letter") offer_letter = file.path;
                });
            }

            await conn.query(
                `
        UPDATE employees SET
          first_name = ?,
          last_name = ?,
          phone = ?,
          email = ?,
          department_id = ?,
          designation_id = ?,
          shift_id = ?,
          reporting_manager_id = ?,
          joining_date = ?,
          employment_type = ?,
          status = ?,
          resume = COALESCE(?, resume),
          id_proof = COALESCE(?, id_proof),
          offer_letter = COALESCE(?, offer_letter)
        WHERE id = ?
        `, [
                    first_name,
                    last_name,
                    phone,
                    email,
                    department_id,
                    designation_id,
                    shift_id,
                    reporting_manager_id,
                    joiningDate,
                    employmentType,
                    status,
                    resume,
                    id_proof,
                    offer_letter,
                    id,
                ]
            );

            await conn.commit();
            res.json({ success: true, message: "Employee updated successfully" });

        } catch (err) {
            await conn.rollback();
            console.error("UPDATE EMPLOYEE ERROR:", err);
            res.status(500).json({ message: "Failed to update employee" });
        } finally {
            conn.release();
        }
    }
);




/* =================================================
   DEACTIVATE EMPLOYEE (HR)
================================================= */

router.delete("/:id", auth, hrOnly, async(req, res) => {
    try {
        await pool.query(
            "UPDATE employees SET status = 'INACTIVE' WHERE id = ?", [req.params.id]
        );

        res.json({ success: true });
    } catch (err) {
        console.error("DEACTIVATE EMPLOYEE ERROR:", err);
        res.status(500).json({ message: "Failed to deactivate employee" });
    }
});


/* =================================================
   ADD EMPLOYEE (HR ONLY)
================================================= */


router.post(
    "/",
    auth,
    hrOnly,
    upload.fields([
        { name: "resume", maxCount: 1 },
        { name: "idproof", maxCount: 1 },
        { name: "offer", maxCount: 1 },
    ]),
    async(req, res) => {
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
                shift_id, // ✅ SHIFT
                reporting_manager_id,
                joiningDate,
                employmentType,
            } = req.body;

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
                newCode = "GEC" + (lastNumber + 1).toString().padStart(4, "0");
            }

            /* ========= Generate Password ========= */
            const rawPassword = Math.random().toString(36).slice(-8);
            const hashedPassword = await bcrypt.hash(rawPassword, 10);

            /* ========= Files ========= */
            const resume =
                req.files && req.files.resume && req.files.resume[0] ?
                req.files.resume[0].path :
                null;

            const idproof =
                req.files && req.files.idproof && req.files.idproof[0] ?
                req.files.idproof[0].path :
                null;

            const offer =
                req.files && req.files.offer && req.files.offer[0] ?
                req.files.offer[0].path :
                null;

            /* ========= Insert Employee ========= */
            const [result] = await conn.query(
                `INSERT INTO employees
        (
          employee_code,
          first_name,
          last_name,
          phone,
          email,
          department_id,
          designation_id,
          shift_id,                -- ✅ SHIFT
          reporting_manager_id,
          joining_date,
          employment_type,
          resume,
          id_proof,
          offer_letter,
          password
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
                    newCode,
                    first_name,
                    last_name,
                    phone || null,
                    email || null,
                    department_id || null,
                    designation_id || null,
                    shift_id || null, // ✅ SHIFT
                    reporting_manager_id || null,
                    joiningDate || null,
                    employmentType || null,
                    resume,
                    idproof,
                    offer,
                    hashedPassword,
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
                success: true,
                employee_code: newCode,
                password: rawPassword,
            });
        } catch (err) {
            await conn.rollback();
            console.error("ADD EMPLOYEE ERROR:", err);
            res.status(500).json({ message: "Failed to add employee" });
        } finally {
            conn.release();
        }
    }
);

/* =================================================
   GET ALL EMPLOYEES (HR)
================================================= */
router.get("/hr/employees", auth, hrOnly, async(req, res) => {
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

        d.name AS department,
        des.name AS designation,

        CONCAT(rm.first_name, ' ', rm.last_name) AS reporting_manager,

        s.name AS shift_name,
        s.start_time AS shift_start,
        s.end_time AS shift_end

      FROM employees e
      LEFT JOIN departments d ON d.id = e.department_id
      LEFT JOIN designations des ON des.id = e.designation_id
      LEFT JOIN employees rm ON rm.id = e.reporting_manager_id
      LEFT JOIN shifts s ON s.id = e.shift_id

      ORDER BY e.id DESC
    `);

        res.json(rows);
    } catch (err) {
        console.error("GET EMPLOYEES ERROR:", err);
        res.status(500).json({ message: "Failed to fetch employees" });
    }
});



router.get("/:id", auth, async(req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT * FROM employees WHERE id = ?", [req.params.id]
        );

        if (!rows.length) {
            return res.status(404).json({ message: "Employee not found" });
        }

        res.json(rows[0]);
    } catch (err) {
        console.error("GET EMPLOYEE ERROR:", err);
        res.status(500).json({ message: "Failed to fetch employee" });
    }
});

/* =================================================
   UPDATE EMPLOYEE (HR)
================================================= */

router.put(
    "/:id",
    auth,
    hrOnly,
    upload.any(),
    async(req, res) => {
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            console.log("REQ BODY =>", req.body); // 🔴 MUST SHOW VALUES
            console.log("REQ FILES =>", req.files); // 🔴 MUST SHOW FILES

            const { id } = req.params;

            const first_name = req.body.first_name || null;
            const last_name = req.body.last_name || null;
            const phone = req.body.phone || null;
            const email = req.body.email || null;
            const department_id = req.body.department_id || null;
            const designation_id = req.body.designation_id || null;
            const shift_id = req.body.shift_id || null;
            const reporting_manager_id = req.body.reporting_manager_id || null;
            const joiningDate = req.body.joiningDate || null;
            const employmentType = req.body.employmentType || null;
            const status = req.body.status || "ACTIVE";

            let resume = null;
            let id_proof = null;
            let offer_letter = null;

            if (req.files && req.files.length > 0) {
                req.files.forEach((file) => {
                    if (file.fieldname === "resume") resume = file.path;
                    if (file.fieldname === "id_proof") id_proof = file.path;
                    if (file.fieldname === "offer_letter") offer_letter = file.path;
                });
            }

            await conn.query(
                `
        UPDATE employees SET
          first_name = ?,
          last_name = ?,
          phone = ?,
          email = ?,
          department_id = ?,
          designation_id = ?,
          shift_id = ?,
          reporting_manager_id = ?,
          joining_date = ?,
          employment_type = ?,
          status = ?,
          resume = COALESCE(?, resume),
          id_proof = COALESCE(?, id_proof),
          offer_letter = COALESCE(?, offer_letter)
        WHERE id = ?
        `, [
                    first_name,
                    last_name,
                    phone,
                    email,
                    department_id,
                    designation_id,
                    shift_id,
                    reporting_manager_id,
                    joiningDate,
                    employmentType,
                    status,
                    resume,
                    id_proof,
                    offer_letter,
                    id,
                ]
            );

            await conn.commit();
            res.json({ success: true, message: "Employee updated successfully" });

        } catch (err) {
            await conn.rollback();
            console.error("UPDATE EMPLOYEE ERROR:", err);
            res.status(500).json({ message: "Failed to update employee" });
        } finally {
            conn.release();
        }
    }
);




/* =================================================
   DEACTIVATE EMPLOYEE (HR)
================================================= */

router.delete("/:id", auth, hrOnly, async(req, res) => {
    try {
        await pool.query(
            "UPDATE employees SET status = 'INACTIVE' WHERE id = ?", [req.params.id]
        );

        res.json({ success: true });
    } catch (err) {
        console.error("DEACTIVATE EMPLOYEE ERROR:", err);
        res.status(500).json({ message: "Failed to deactivate employee" });
    }
});
/* =================================================
   EMPLOYEE DOCUMENTS (SELF SERVICE)
================================================= */

/* ===== GET MY DOCUMENTS ===== */
router.get("/documents", auth, async(req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT id, name, file_path FROM employee_documents WHERE employee_id = ? ORDER BY id DESC`, [req.user.id]
        );

        const data = rows.map((r) => ({
            id: r.id,
            name: r.name,
            url: `http://localhost:8007/${r.file_path}`
        }));

        res.json(data);
    } catch (err) {
        console.error("GET DOCUMENTS ERROR:", err);
        res.status(500).json({ message: "Failed to load documents" });
    }
});

/* ===== UPLOAD DOCUMENT ===== */
router.post("/documents", auth, upload.single("file"), async(req, res) => {
    try {
        const { name } = req.body;

        if (!name || !req.file) {
            return res.status(400).json({ message: "Name and file required" });
        }

        await pool.query(
            `INSERT INTO employee_documents (employee_id, name, file_path)
             VALUES (?, ?, ?)`, [req.user.id, name, req.file.path]
        );

        res.json({ success: true });
    } catch (err) {
        console.error("UPLOAD DOCUMENT ERROR:", err);
        res.status(500).json({ message: "Failed to upload document" });
    }
});

/* ===== DELETE DOCUMENT ===== */
router.delete("/documents/:docId", auth, async(req, res) => {
    try {
        const { docId } = req.params;

        await pool.query(
            `DELETE FROM employee_documents WHERE id = ? AND employee_id = ?`, [docId, req.user.id]
        );

        res.json({ success: true });
    } catch (err) {
        console.error("DELETE DOCUMENT ERROR:", err);
        res.status(500).json({ message: "Failed to delete document" });
    }
});


export default router;