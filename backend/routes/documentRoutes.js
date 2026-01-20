import express from "express";
import multer from "multer";
import pool from "../db.js";
import { auth, hrOnly } from "../middleware/auth.js";

const router = express.Router();

/* ================= MULTER CONFIG ================= */

const storage = multer.diskStorage({
    destination: "uploads/documents",
    filename: (req, file, cb) => {
        cb(null, Date.now() + "_" + file.originalname);
    },
});

const upload = multer({ storage });

/* =================================================
   HR DOCUMENT UPLOAD
================================================= */

router.post(
    "/hr-upload",
    auth,
    hrOnly,
    upload.single("file"),
    async(req, res) => {
        const { docType, access } = req.body;

        await pool.query(
            `INSERT INTO documents
       (doc_type, file_path, uploaded_by, access_level)
       VALUES (?, ?, 'HR', ?)`, [docType, req.file.path, access]
        );

        res.json({ success: true });
    }
);

/* =================================================
   EMPLOYEE DOCUMENT UPLOAD
================================================= */

router.post(
    "/employee-upload",
    auth,
    upload.single("file"),
    async(req, res) => {
        const { employeeId, docType } = req.body;

        await pool.query(
            `INSERT INTO documents
       (employee_id, doc_type, file_path, uploaded_by)
       VALUES (?, ?, ?, 'EMPLOYEE')`, [employeeId, docType, req.file.path]
        );

        res.json({ success: true });
    }
);
/* =================================================
   DOCUMENT LIST
================================================= */

router.get("/", auth, async(req, res) => {
    let query = `
    SELECT d.*, e.employee_code
    FROM documents d
    LEFT JOIN employees e ON e.id = d.employee_id
  `;

    // Employees can only see allowed docs
    if (req.user.role === "EMPLOYEE") {
        query += ` WHERE d.access_level='All' OR d.uploaded_by='EMPLOYEE' `;
    }

    query += " ORDER BY d.created_at DESC";

    const [rows] = await pool.query(query);
    res.json(rows);
});
export default router;