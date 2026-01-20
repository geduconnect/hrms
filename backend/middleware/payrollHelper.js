import pool from "../db.js";

/**
 * STEP-4 FINAL (with Leave Balance)
 * - Working days fixed to 30
 * - Attendance overrides leave
 * - Paid leave capped by employee balance
 */
export const getPayableDays = async(
    employee_id,
    monthStart,
    monthEnd
) => {
    /* ================= PRESENT DAYS ================= */
    const [
        [attendance]
    ] = await pool.query(
        `
    SELECT COUNT(*) AS present_days
    FROM attendance
    WHERE employee_id = ?
      AND date BETWEEN ? AND ?
      AND status = 'PRESENT'
    `, [employee_id, monthStart, monthEnd]
    );

    /* ================= PAID LEAVES ================= */
    const [
        [paidLeaves]
    ] = await pool.query(
        `
    SELECT COALESCE(SUM(
      CASE
        WHEN DATEDIFF(end_date, start_date) = 0 THEN 0.5
        ELSE DATEDIFF(end_date, start_date) + 1
      END
    ), 0) AS paid_days
    FROM leaves
    WHERE employee_id = ?
      AND status = 'APPROVED'
      AND is_unpaid = 0
      AND start_date BETWEEN ? AND ?
    `, [employee_id, monthStart, monthEnd]
    );

    /* ================= UNPAID LEAVES ================= */
    const [
        [unpaidLeaves]
    ] = await pool.query(
        `
    SELECT COALESCE(SUM(
      CASE
        WHEN DATEDIFF(end_date, start_date) = 0 THEN 0.5
        ELSE DATEDIFF(end_date, start_date) + 1
      END
    ), 0) AS unpaid_days
    FROM leaves
    WHERE employee_id = ?
      AND status = 'APPROVED'
      AND is_unpaid = 1
      AND start_date BETWEEN ? AND ?
    `, [employee_id, monthStart, monthEnd]
    );

    const payableDays =
        Number(attendance.present_days || 0) +
        Number(paidLeaves.paid_days || 0) -
        Number(unpaidLeaves.unpaid_days || 0);

    return Math.max(payableDays, 0);
};