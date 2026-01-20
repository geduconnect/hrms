import pool from "../db.js"; // or wherever your pool is

export const getShifts = async(req, res) => {
    try {
        const [rows] = await pool.query(`SELECT * FROM shifts ORDER BY name`);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to fetch shifts" });
    }
};