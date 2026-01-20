import pool from "../db.js";

export const isPayrollLocked = async(month, year) => {
    const [
        [row]
    ] = await pool.query(
        "SELECT is_locked FROM payroll_months WHERE month=? AND year=?", [month, year]
    );
    return row && row.is_locked === 1;

};