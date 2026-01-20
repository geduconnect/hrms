import pool from "../db.js";
/* ================= CREATE NOTIFICATION ================= */
export const createNotification = async({ user_id = null, employee_id = null, title, message }) => {
    await pool.query(
        `
    INSERT INTO notifications (user_id, employee_id, title, message)
    VALUES (?, ?, ?, ?)
    `, [user_id, employee_id, title, message]
    );
};

/* ================= GET MY NOTIFICATIONS ================= */
export const getMyNotifications = async(req, res) => {
    try {
        let where = "";
        let id = null;

        if (req.user && req.user.id) {
            where = "user_id = ?";
            id = req.user.id;
        } else if (req.employee && req.employee.id) {
            where = "employee_id = ?";
            id = req.employee.id;
        } else {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const [rows] = await pool.query(
            `
      SELECT id, title, message, is_read, created_at
      FROM notifications
      WHERE ${where}
      ORDER BY created_at DESC
      LIMIT 50
      `, [id]
        );

        res.json(rows);
    } catch (err) {
        console.error("Get Notifications Error:", err);
        res.status(500).json({ message: "Failed to load notifications" });
    }
};

/* ================= MARK AS READ ================= */
export const markAsRead = async(req, res) => {
    try {
        const { id } = req.params;

        await pool.query(
            `UPDATE notifications SET is_read = 1 WHERE id = ?`, [id]
        );

        res.json({ message: "Marked as read" });
    } catch (err) {
        console.error("Mark As Read Error:", err);
        res.status(500).json({ message: "Failed to update notification" });
    }
};