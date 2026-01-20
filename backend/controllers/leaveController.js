import pool from "../db.js";
import { createNotification } from "./notificationController.js";
export const markAttendanceForLeave = async(conn, leave) => {
    const from = new Date(leave.start_date);
    const to = new Date(leave.end_date);

    let unpaidLeft = Number(leave.unpaid_days || 0);

    for (let d = new Date(from); d <= to; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split("T")[0];

        /* HALF DAY */
        if (Number(leave.is_half_day) === 1) {
            const isUnpaid = unpaidLeft >= 0.5;

            await conn.query(
                `
        INSERT INTO attendance
        (employee_id, date, status, source, is_half_day, half_day_type)
        VALUES (?, ?, ?, ?, 1, ?)
        `, [
                    leave.employee_id,
                    dateStr,
                    isUnpaid ? "ABSENT" : "LEAVE",
                    isUnpaid ? "LOP" : "LEAVE",
                    leave.half_day_type,
                ]
            );

            if (isUnpaid) unpaidLeft -= 0.5;
            break;
        }

        /* FULL DAY */
        const isUnpaid = unpaidLeft >= 1;

        await conn.query(
            `
      INSERT INTO attendance
      (employee_id, date, status, source)
      VALUES (?, ?, ?, ?)
      `, [
                leave.employee_id,
                dateStr,
                isUnpaid ? "ABSENT" : "LEAVE",
                isUnpaid ? "LOP" : "LEAVE",
            ]
        );

        if (isUnpaid) unpaidLeft -= 1;
    }
};


/* ================= GET LEAVE TYPES ================= */
export const getLeaveTypes = async(req, res) => {
    const [rows] = await pool.query(
        "SELECT id, name FROM leave_types ORDER BY name"
    );
    res.json(rows);
};

/* ================= APPLY LEAVE (EMPLOYEE) ================= */
export const applyLeave = async(req, res) => {
    try {
        const employee_id = req.employee.id;
        const {
            leave_type_id,
            start_date,
            end_date,
            reason,
            is_half_day,
            half_day_type,
        } = req.body;

        if (!leave_type_id || !start_date) {
            return res.status(400).json({ message: "Required fields missing" });
        }

        /* ================= LEAVE TYPE ================= */
        const [
            [type]
        ] = await pool.query(
            `SELECT name FROM leave_types WHERE id=?`, [leave_type_id]
        );

        if (!type) {
            return res.status(400).json({ message: "Invalid leave type" });
        }

        // Sick leave half-day validation
        if (type.name === "Sick Leave" && is_half_day && !half_day_type) {
            return res.status(400).json({
                message: "Please select which half for sick leave",
            });
        }

        /* ================= DATE & DAYS ================= */
        const from = new Date(start_date);
        const to = is_half_day ? from : new Date(end_date || start_date);

        if (to < from) {
            return res.status(400).json({ message: "Invalid date range" });
        }

        const days = is_half_day ?
            0.5 :
            Math.floor((to - from) / 86400000) + 1;

        /* ================= OVERLAP CHECK ================= */
        const [overlap] = await pool.query(
            `
      SELECT id FROM leaves
      WHERE employee_id=?
        AND status IN ('APPROVED','PENDING')
        AND start_date <= ?
        AND end_date >= ?
      LIMIT 1
      `, [employee_id, to, from]
        );

        if (overlap.length) {
            return res.status(400).json({
                message: "Leave already exists for selected date(s)",
            });
        }

        /* ================= MONTHLY QUOTA ================= */
        const monthStart = new Date(from.getFullYear(), from.getMonth(), 1);
        const monthEnd = new Date(from.getFullYear(), from.getMonth() + 1, 0);

        const [
            [used]
        ] = await pool.query(
            `
      SELECT 
        COALESCE(SUM(paid_used),0) AS paid_used,
        COALESCE(SUM(sick_used),0) AS sick_used
      FROM leaves
      WHERE employee_id=?
        AND status='APPROVED'
        AND start_date BETWEEN ? AND ?
      `, [employee_id, monthStart, monthEnd]
        );

        /* ================= RULE ================= */
        const PAID_LIMIT = 1;
        const SICK_LIMIT = 0.5;

        let remainingPaid = Math.max(PAID_LIMIT - used.paid_used, 0);
        let remainingSick = Math.max(SICK_LIMIT - used.sick_used, 0);

        let paid_used = Math.min(days, remainingPaid);
        let remaining = days - paid_used;

        let sick_used = Math.min(remaining, remainingSick);
        remaining -= sick_used;

        let unpaid_days = remaining > 0 ? remaining : 0;

        /* ================= INSERT ================= */
        await pool.query(
            `
      INSERT INTO leaves
      (
        employee_id,
        leave_type_id,
        start_date,
        end_date,
        reason,
        status,
        is_half_day,
        half_day_type,
        paid_used,
        sick_used,
        unpaid_days
      )
      VALUES (?, ?, ?, ?, ?, 'PENDING', ?, ?, ?, ?, ?)
      `, [
                employee_id,
                leave_type_id,
                start_date,
                to,
                reason || null,
                is_half_day ? 1 : 0,
                half_day_type || null,
                paid_used,
                sick_used,
                unpaid_days,
            ]
        );

        res.json({
            message: "Leave applied successfully",
            summary: {
                total_days: days,
                paid_used,
                sick_used,
                unpaid_days,
            },
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to apply leave" });
    }
};
/* ================= GET MY LEAVES (EMPLOYEE) ================= */
export const getMyLeaves = async(req, res) => {
    try {
        const employee_id = req.employee.id;

        const [rows] = await pool.query(
            `
      SELECT 
        l.id,
        lt.name AS leave_type,
        DATE_FORMAT(l.start_date, '%Y-%m-%d') AS from_date,
        DATE_FORMAT(l.end_date, '%Y-%m-%d') AS to_date,
        l.status,
        l.is_unpaid,
        l.is_half_day,
        l.half_day_type,
        s.start_time AS shift_start,
        s.end_time   AS shift_end
      FROM leaves l
      JOIN leave_types lt ON lt.id = l.leave_type_id
      JOIN employees e ON e.id = l.employee_id
      LEFT JOIN shifts s ON s.id = e.shift_id
      WHERE l.employee_id = ?
      ORDER BY l.id DESC
      `, [employee_id]
        );

        res.json(rows);
    } catch (err) {
        console.error("Get My Leaves Error:", err);
        res.status(500).json({ message: "Failed to load my leaves" });
    }
};

const getUsedLeaveInMonth = async(employeeId, leaveTypeId, month) => {
    const start = `${month}-01`;
    const end = `${month}-30`;

    const [
        [row]
    ] = await pool.query(
        `
    SELECT COALESCE(SUM(
      CASE
        WHEN l.is_half_day = 1 THEN 0.5
        ELSE DATEDIFF(l.end_date, l.start_date) + 1
      END
    ), 0) AS used
    FROM leaves l
    WHERE l.employee_id = ?
      AND l.leave_type_id = ?
      AND l.status = 'APPROVED'
      AND l.start_date <= ?
      AND l.end_date >= ?
    `, [employeeId, leaveTypeId, end, start]
    );

    return Number(row.used || 0);
};



/* ================= ALL LEAVES (HR) ================= */
export const getAllLeaves = async(req, res) => {
    try {
        const { status, from, to } = req.query;

        const conditions = [];
        const params = [];

        if (status) {
            conditions.push("l.status = ?");
            params.push(status);
        }

        if (from) {
            conditions.push("l.start_date >= ?");
            params.push(from);
        }

        if (to) {
            conditions.push("l.end_date <= ?");
            params.push(to);
        }

        const whereClause =
            conditions.length > 0 ?
            `WHERE ${conditions.join(" AND ")}` :
            "";

        const [rows] = await pool.query(
            `
      SELECT 
        l.id,
        CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
        lt.name AS leave_type,

        DATE_FORMAT(l.start_date, '%Y-%m-%d') AS from_date,
        DATE_FORMAT(l.end_date, '%Y-%m-%d') AS to_date,

        l.is_half_day,
        l.half_day_type,
        l.is_unpaid,

        s.name AS shift_name,
        s.start_time AS shift_start,
        s.end_time   AS shift_end,

        l.reason,
        l.status,
        l.applied_at
      FROM leaves l
      JOIN employees e ON e.id = l.employee_id
      JOIN leave_types lt ON lt.id = l.leave_type_id
      LEFT JOIN shifts s ON s.id = e.shift_id
      ${whereClause}
      ORDER BY l.applied_at DESC
      `,
            params
        );

        res.json(rows);
    } catch (err) {
        console.error("Get All Leaves Error:", err);
        res.status(500).json({ message: "Failed to load all leaves" });
    }
};

export const updateLeaveStatus = async(req, res) => {
    const conn = await pool.getConnection();

    try {
        const { leave_id, status } = req.body;

        /* ================= VALIDATION ================= */
        if (!leave_id || !status) {
            return res.status(400).json({
                message: "leave_id and status are required",
            });
        }

        if (!["APPROVED", "REJECTED"].includes(status)) {
            return res.status(400).json({
                message: "Invalid status value",
            });
        }

        await conn.beginTransaction();

        const [
            [leave]
        ] = await conn.query(
            `
      SELECT *
      FROM leaves
      WHERE id = ?
      FOR UPDATE
      `, [leave_id]
        );

        if (!leave) {
            return res.status(400).json({
                message: "Leave not found",
            });
        }

        /* ❌ BLOCK OVERLAPPING APPROVALS */
        if (status === "APPROVED") {
            const [conflict] = await conn.query(
                `
        SELECT id
        FROM leaves
        WHERE employee_id = ?
          AND status = 'APPROVED'
          AND id != ?
          AND start_date <= ?
          AND end_date >= ?
        LIMIT 1
        `, [
                    leave.employee_id,
                    leave.id,
                    leave.end_date,
                    leave.start_date,
                ]
            );

            if (conflict.length > 0) {
                return res.status(400).json({
                    message: "Cannot approve. Employee already has an approved leave for these dates.",
                });
            }
        }

        /* ================= UPDATE STATUS ================= */
        await conn.query(
            `UPDATE leaves SET status = ? WHERE id = ?`, [status, leave_id]
        );

        /* ================= APPROVE ================= */
        if (status === "APPROVED") {
            await markAttendanceForLeave(conn, leave);
        }

        /* ================= REJECT ================= */
        if (status === "REJECTED") {
            await conn.query(
                `
        DELETE FROM attendance
        WHERE employee_id = ?
          AND date BETWEEN ? AND ?
          AND source IN ('LEAVE','LOP')
        `, [leave.employee_id, leave.start_date, leave.end_date]
            );
        }

        await conn.commit();
        res.json({
            message: `Leave ${status.toLowerCase()} successfully`,
        });
    } catch (err) {
        await conn.rollback();
        console.error("UPDATE LEAVE ERROR:", err);
        res.status(500).json({
            message: "Internal server error",
        });
    } finally {
        conn.release();
    }
};

export const cancelLeave = async(req, res) => {
    const conn = await pool.getConnection();

    try {
        const employee_id = req.employee.id;
        const leave_id = req.params.id;

        await conn.beginTransaction();

        const [
            [leave]
        ] = await conn.query(
            `
      SELECT *
      FROM leaves
      WHERE id = ? AND employee_id = ? AND status = 'PENDING'
      FOR UPDATE
      `, [leave_id, employee_id]
        );

        if (!leave) throw new Error("Leave cannot be cancelled");

        const days =
            Number(leave.is_half_day) === 1 ?
            0.5 :
            Math.floor(
                (new Date(leave.end_date) - new Date(leave.start_date)) /
                86400000
            ) + 1;

        await conn.query(
            `
      UPDATE leave_balances
      SET used_days = used_days - ?,
          remaining_days = remaining_days + ?
      WHERE employee_id = ? AND leave_type_id = ?
      `, [days, days, employee_id, leave.leave_type_id]
        );

        await conn.query(
            `UPDATE leaves SET status = 'CANCELLED' WHERE id = ?`, [leave_id]
        );

        await conn.commit();
        res.json({ message: "Leave cancelled successfully" });
    } catch (err) {
        await conn.rollback();
        res.status(400).json({ message: err.message });
    } finally {
        conn.release();
    }
};



export const getPendingLeaves = async(req, res) => {
    try {
        const [rows] = await pool.query(
            `
      SELECT 
        l.id,
        CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
        lt.name AS leave_type,

        DATE_FORMAT(l.start_date, '%Y-%m-%d') AS start_date,
        DATE_FORMAT(l.end_date, '%Y-%m-%d')   AS end_date,

        l.is_half_day,
        l.half_day_type,
        l.is_unpaid,

        s.name AS shift_name,
        s.start_time AS shift_start,
        s.end_time   AS shift_end,

        l.reason,
        l.status,
        l.applied_at
      FROM leaves l
      JOIN employees e ON e.id = l.employee_id
      JOIN leave_types lt ON lt.id = l.leave_type_id
      LEFT JOIN shifts s ON s.id = e.shift_id
      WHERE l.status = 'PENDING'
      ORDER BY l.applied_at ASC
      `
        );

        res.json(rows);
    } catch (err) {
        console.error("Get Pending Leaves Error:", err);
        res.status(500).json({ message: "Failed to load pending leaves" });
    }
};

export const getMyMonthlyLeaveUsage = async(req, res) => {
    try {
        const employeeId =
            (req.employee && req.employee.id) ||
            (req.user && req.user.id);
        if (!employeeId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const { month } = req.query;
        if (!month) {
            return res.status(400).json({ message: "Month is required" });
        }

        const startDate = `${month}-01`;
        const endDate = `${month}-31`;

        const [rows] = await pool.query(
            `
      SELECT
        lt.name AS leave_type,

        COALESCE(SUM(
          CASE
            WHEN l.status = 'APPROVED'
            THEN DATEDIFF(l.end_date, l.start_date) + 1
            ELSE 0
          END
        ), 0) AS used,

        0 AS unpaid

      FROM leave_types lt
      LEFT JOIN leaves l
        ON l.leave_type_id = lt.id
        AND l.employee_id = ?
        AND l.start_date BETWEEN ? AND ?

      GROUP BY lt.id, lt.name
      ORDER BY lt.name
      `, [employeeId, startDate, endDate]
        );

        res.json(rows);
    } catch (err) {
        console.error("Get Monthly Leave Usage Error:", err);
        res.status(500).json({ message: "Failed to load monthly leave usage" });
    }
};
export const getEmployeeLeaveUsage = async(req, res) => {
    try {
        const employeeId = req.params.employeeId;
        const { month } = req.query;

        if (!employeeId) {
            return res.status(400).json({ message: "Employee ID required" });
        }

        if (!month) {
            return res.status(400).json({ message: "Month is required" });
        }

        const startDate = `${month}-01`;
        const endDate = `${month}-31`;

        /* ================= EMPLOYEE ================= */
        const [
            [employee]
        ] = await pool.query(
            `
      SELECT id, employee_code, first_name, last_name
      FROM employees
      WHERE id = ?
      `, [employeeId]
        );

        if (!employee) {
            return res.status(404).json({ message: "Employee not found" });
        }

        /* ================= LEAVE USAGE ================= */
        const [rows] = await pool.query(
            `
      SELECT
        lt.name AS leave_type,

        COALESCE(SUM(
          CASE
            WHEN l.status = 'APPROVED'
            THEN DATEDIFF(l.end_date, l.start_date) + 1
            ELSE 0
          END
        ), 0) AS used

      FROM leave_types lt
      LEFT JOIN leaves l
        ON l.leave_type_id = lt.id
        AND l.employee_id = ?
        AND l.start_date BETWEEN ? AND ?

      GROUP BY lt.id, lt.name
      ORDER BY lt.name
      `, [employeeId, startDate, endDate]
        );

        res.json({
            employee,
            month,
            leaves: rows,
        });
    } catch (err) {
        console.error("Employee Leave Usage Error:", err);
        res.status(500).json({ message: "Failed to load leave usage" });
    }
};


/* ================= MY LEAVE BALANCE (EMPLOYEE) ================= */
export const getMyLeaveBalance = async(req, res) => {
    try {
        const employeeId = req.employee.id;

        const [rows] = await pool.query(
            `
      SELECT
        lt.id,
        lt.name AS leave_type,

        /* ✅ total approved leave days (derived from dates) */
        COALESCE(SUM(
          CASE
            WHEN l.status = 'APPROVED'
            THEN DATEDIFF(l.end_date, l.start_date) + 1
            ELSE 0
          END
        ), 0) AS used,

        /* ⚠️ balance not stored in DB */
        NULL AS balance

      FROM leave_types lt
      LEFT JOIN leaves l
        ON l.leave_type_id = lt.id
        AND l.employee_id = ?

      GROUP BY lt.id, lt.name
      ORDER BY lt.name
      `, [employeeId]
        );

        res.json(rows);
    } catch (err) {
        console.error("Get My Leave Balance Error:", err);
        res.status(500).json({ message: "Failed to load leave balance" });
    }
};


/* ================= ALL LEAVE BALANCES (HR) ================= */
export const getAllLeaveBalances = async(req, res) => {
    try {
        const [rows] = await pool.query(
            `
      SELECT 
        lb.id,
        e.first_name,
        e.last_name,
        lt.name AS leave_type,
        lb.remaining_days AS balance
      FROM leave_balances lb
      JOIN employees e ON e.id = lb.employee_id
      JOIN leave_types lt ON lt.id = lb.leave_type_id
      ORDER BY e.first_name, lt.name
      `
        );

        res.json(rows);
    } catch (err) {
        console.error("Get All Leave Balances Error:", err);
        res.status(500).json({ message: "Failed to load leave balances" });
    }
};

/* ================= UPDATE LEAVE BALANCE (HR MANUAL EDIT) ================= */
export const updateLeaveBalance = async(req, res) => {
    try {
        const { balance } = req.body;

        await pool.query(
            `
      UPDATE leave_balances 
      SET 
        total_days = total_days + (? - remaining_days),
        remaining_days = ?
      WHERE id=?
      `, [balance, balance, req.params.id]
        );

        res.json({ message: "Leave balance updated" });
    } catch (err) {
        console.error("Update Leave Balance Error:", err);
        res.status(500).json({ message: "Failed to update leave balance" });
    }
};


export const getLeaveCalendar = async(req, res) => {
    try {
        const [rows] = await pool.query(
            `
      SELECT 
        l.id,
        e.first_name,
        e.last_name,
        lt.name AS leave_type,
        l.start_date,
        l.end_date,
        l.status
      FROM leaves l
      JOIN employees e ON e.id = l.employee_id
      JOIN leave_types lt ON lt.id = l.leave_type_id
      WHERE l.status = 'APPROVED'
      ORDER BY l.start_date
      `
        );

        const events = rows.map(r => ({
            id: r.id,
            title: `${r.first_name} ${r.last_name} - ${r.leave_type}`,
            start: r.start_date,
            end: r.end_date,
        }));

        res.json(events);
    } catch (err) {
        console.error("Leave Calendar Error:", err);
        res.status(500).json({ message: "Failed to load leave calendar" });
    }
};
export const getMyLeaveCalendar = async(req, res) => {
    try {
        const employee_id = req.employee.id;

        const [rows] = await pool.query(
            `
      SELECT 
        l.id,
        lt.name AS leave_type,
        l.start_date,
        l.end_date
      FROM leaves l
      JOIN leave_types lt ON lt.id = l.leave_type_id
      WHERE l.employee_id = ? AND l.status = 'APPROVED'
      ORDER BY l.start_date
      `, [employee_id]
        );

        const events = rows.map(r => ({
            id: r.id,
            title: r.leave_type,
            start: r.start_date,
            end: r.end_date,
        }));

        res.json(events);
    } catch (err) {
        console.error("My Leave Calendar Error:", err);
        res.status(500).json({ message: "Failed to load leave calendar" });
    }
};
export const getAllLeavesForHR = async(req, res) => {
    try {
        const [rows] = await pool.query(
            `
      SELECT 
        l.id,
        CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
        lt.name AS leave_type,
        l.start_date,
        l.end_date,
        l.reason,
        l.status,
        l.applied_at
      FROM leaves l
      JOIN employees e ON e.id = l.employee_id
      JOIN leave_types lt ON lt.id = l.leave_type_id
      ORDER BY l.applied_at DESC
      `
        );

        res.json(rows);
    } catch (err) {
        console.error("Get All Leaves Error:", err);
        res.status(500).json({ message: "Failed to load all leaves" });
    }
};
export const getAllEmployeesLeaveBalance = async(req, res) => {
    try {
        const [rows] = await pool.query(
            `
      SELECT 
        CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
        lt.name AS leave_type,
        lb.total_days,
        lb.used_days,
        lb.remaining_days
      FROM leave_balances lb
      JOIN employees e ON e.id = lb.employee_id
      JOIN leave_types lt ON lt.id = lb.leave_type_id
      ORDER BY e.first_name, lt.name
      `
        );

        res.json(rows);
    } catch (err) {
        console.error("HR Leave Balance Error:", err);
        res.status(500).json({ message: "Failed to load leave balances" });
    }
};
/* ================= BLOCKED LEAVE DATES (EMPLOYEE) ================= */
export const getMyBlockedLeaveDates = async(req, res) => {
    try {
        const employee_id = req.employee.id;

        const [rows] = await pool.query(
            `
      SELECT start_date, end_date, status
      FROM leaves
      WHERE employee_id = ?
        AND status IN ('APPROVED', 'PENDING')
      ORDER BY start_date
      `, [employee_id]
        );

        res.json(rows);
    } catch (err) {
        console.error("Get Blocked Leave Dates Error:", err);
        res.status(500).json({ message: "Failed to load blocked leave dates" });
    }
};