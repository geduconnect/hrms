import pool from "../db.js";

export const checkPayrollLock = async(employee_id, month) => {
    const [
        [row]
    ] = await pool.query(
        `
    SELECT id
    FROM payroll_locks
    WHERE employee_id = ?
    AND month = ?
    `, [employee_id, month]
    );

    return !!row;
};
export const isPayrollLocked = async(employee_id, month) => {
    const [
        [row]
    ] = await pool.query(
        `
    SELECT id
    FROM payroll_locks
    WHERE employee_id = ?
    AND month = ?
    `, [employee_id, month]
    );

    return !!row;
};