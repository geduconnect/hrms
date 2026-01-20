import pool from "../db.js";
export const getMyProfile = async(req, res) => {
    try {
        const employee_id = req.employee.id;

        const [
            [row]
        ] = await pool.query(
            `SELECT id, first_name, last_name, email, phone FROM employees WHERE id = ?`, [employee_id]
        );

        res.json(row);
    } catch (err) {
        console.error("Get My Profile Error:", err);
        res.status(500).json({ message: "Failed to load profile" });
    }
};

export const updateMyProfile = async(req, res) => {
    try {
        const employee_id = req.employee.id;
        const { first_name, last_name, email, phone } = req.body;

        await pool.query(
            `UPDATE employees SET first_name=?, last_name=?, email=?, phone=? WHERE id=?`, [first_name, last_name, email, phone, employee_id]
        );

        res.json({ message: "Profile updated successfully" });
    } catch (err) {
        console.error("Update My Profile Error:", err);
        res.status(500).json({ message: "Failed to update profile" });
    }
};

/* ================= DOCUMENTS ================= */

export const getMyDocuments = async(req, res) => {
    try {
        const employee_id = req.employee.id;

        const [rows] = await pool.query(
            `SELECT id, name, file_path AS url FROM employee_documents WHERE employee_id = ? ORDER BY id DESC`, [employee_id]
        );

        res.json(rows);
    } catch (err) {
        console.error("Get My Documents Error:", err);
        res.status(500).json({ message: "Failed to load documents" });
    }
};

export const uploadMyDocument = async(req, res) => {
    try {
        const employee_id = req.employee.id;
        const { name } = req.body;
        const file = req.file;

        if (!file) return res.status(400).json({ message: "No file uploaded" });

        await pool.query(
            `INSERT INTO employee_documents (employee_id, name, file_path) VALUES (?, ?, ?)`, [employee_id, name, `/uploads/${file.filename}`]
        );

        res.json({ message: "Document uploaded successfully" });
    } catch (err) {
        console.error("Upload Document Error:", err);
        res.status(500).json({ message: "Failed to upload document" });
    }
};

export const deleteMyDocument = async(req, res) => {
    try {
        const employee_id = req.employee.id;
        const { id } = req.params;

        await pool.query(
            `DELETE FROM employee_documents WHERE id = ? AND employee_id = ?`, [id, employee_id]
        );

        res.json({ message: "Document deleted successfully" });
    } catch (err) {
        console.error("Delete Document Error:", err);
        res.status(500).json({ message: "Failed to delete document" });
    }
};

/* ================= OFFER LETTER ================= */
export const getMyOfferLetter = async(req, res) => {
    try {
        const employee_id = req.employee && req.employee.id;

        console.log("OFFER LETTER REQ EMPLOYEE =>", req.employee);

        if (!employee_id) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const result = await pool.query(
            "SELECT offer_letter FROM employees WHERE id = ?", [employee_id]
        );

        const row = result[0][0];

        res.json({
            url: row && row.offer_letter ?
                `http://localhost:8007/${row.offer_letter}` :
                null
        });
    } catch (err) {
        console.error("Get Offer Letter Error:", err);
        res.status(500).json({ message: "Failed to load offer letter" });
    }
};