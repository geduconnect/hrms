import pool from "../db.js";

export const getDashboardStats = async(req, res) => {
    try {
        const [
            [totalEmployees]
        ] = await pool.query(
            "SELECT COUNT(*) as count FROM employees WHERE status='ACTIVE'"
        );

        const [
            [checkedInToday]
        ] = await pool.query(
            "SELECT COUNT(*) as count FROM attendance WHERE date=CURDATE() AND check_in IS NOT NULL"
        );

        const [
            [onLeaveToday]
        ] = await pool.query(
            "SELECT COUNT(*) as count FROM leaves WHERE CURDATE() BETWEEN start_date AND end_date AND status='APPROVED'"
        );

        const [
            [pendingLeaves]
        ] = await pool.query(
            "SELECT COUNT(*) as count FROM leaves WHERE status='PENDING'"
        );

        res.json({
            totalEmployees: totalEmployees.count,
            checkedInToday: checkedInToday.count,
            onLeaveToday: onLeaveToday.count,
            pendingLeaves: pendingLeaves.count,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Dashboard stats failed" });
    }
};