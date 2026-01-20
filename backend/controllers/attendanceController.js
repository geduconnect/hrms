import pool from "../db.js";
import { ALLOWED_IPS } from "../middleware/allowedIps.js";
import { createNotification } from "./notificationController.js";

/* ================= CONFIG ================= */

const OFFICE_LOCATION = {
    lat: 26.8989641,
    lng: 75.8232835,
    radius: 200 // meters (you can increase if needed)
};

/* ================= HELPERS ================= */

const getClientIp = (req) => {
    let ip = "";

    if (req.headers && req.headers["x-forwarded-for"]) {
        ip = req.headers["x-forwarded-for"].split(",")[0];
    } else if (req.connection && req.connection.remoteAddress) {
        ip = req.connection.remoteAddress;
    } else if (req.socket && req.socket.remoteAddress) {
        ip = req.socket.remoteAddress;
    } else if (req.ip) {
        ip = req.ip;
    }

    if (!ip) return "";

    // Clean IPv6 mapped IPv4
    if (ip.indexOf("::ffff:") === 0) {
        ip = ip.replace("::ffff:", "");
    }

    return ip.trim();
};


const isIpAllowed = (clientIp) => {
    return ALLOWED_IPS.some(allowedIp => clientIp.includes(allowedIp));
};

const getDeviceName = (userAgent) => {
    if (!userAgent) return "Unknown";
    if (userAgent.includes("Windows")) return "Windows PC";
    if (userAgent.includes("Mac")) return "Mac";
    if (userAgent.includes("Android")) return "Android Phone";
    if (userAgent.includes("iPhone")) return "iPhone";
    return "Unknown Device";
};


const getDistanceInMeters = (lat1, lon1, lat2, lon2) => {
    const R = 6371000;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

/* ================== PUNCH IN ================== */

export const punchIn = async(req, res) => {
    try {
        if (!req.employee || !req.employee.id) {
            return res.status(401).json({ message: "Employee not authenticated" });
        }

        const employee_id = req.employee.id;
        const { latitude, longitude } = req.body;

        if (!latitude || !longitude) {
            return res.status(400).json({ message: "Location permission required" });
        }

        /* ✅ CHECK ONLY TODAY */
        const [
            [existing]
        ] = await pool.query(
            `
      SELECT id
      FROM attendance
      WHERE employee_id = ?
      AND DATE(date) = CURDATE()
      AND check_out IS NULL
      LIMIT 1
      `, [employee_id]
        );

        if (existing) {
            return res
                .status(400)
                .json({ message: "Already punched in. Please punch out first." });
        }

        const userAgent = req.headers["user-agent"];
        const deviceName = getDeviceName(userAgent);
        const clientIp = getClientIp(req);

        await pool.query(
            `
      INSERT INTO attendance
      (
        employee_id,
        date,
        check_in,
        check_in_latitude,
        check_in_longitude,
        check_in_selfie,
        device_name,
        browser,
        ip_address
      )
      VALUES (?, CURDATE(), NOW(), ?, ?, ?, ?, ?, ?)
      `, [
                employee_id,
                latitude,
                longitude,
                req.file ? req.file.filename : null,
                deviceName,
                userAgent,
                clientIp,
            ]
        );

        /* 🔔 NOTIFICATION */
        await createNotification({
            employee_id,
            title: "Punch In Successful",
            message: "You have successfully punched in.",
        });

        res.json({ message: "Punch in successful" });
    } catch (err) {
        console.error("Punch In Error:", err);
        res.status(500).json({ message: "Punch in failed" });
    }
};

/* ================= PUNCH OUT ================= */
export const punchOut = async(req, res) => {
    try {
        if (!req.employee || !req.employee.id) {
            return res.status(401).json({ message: "Employee not authenticated" });
        }

        const employee_id = req.employee.id;
        const { latitude, longitude } = req.body;

        if (!latitude || !longitude) {
            return res.status(400).json({ message: "Location permission required" });
        }

        const [
            [row]
        ] = await pool.query(
            `
      SELECT
        a.id,
        a.date,
        a.check_in,
        s.start_time,
        s.end_time
      FROM attendance a
      JOIN employees e ON e.id = a.employee_id
      JOIN shifts s ON s.id = e.shift_id
      WHERE a.employee_id = ?
      AND a.check_out IS NULL
      ORDER BY a.id DESC
      LIMIT 1
      `, [employee_id]
        );

        if (!row) {
            return res.status(400).json({ message: "No open punch-in found" });
        }

        /* ✅ SAFE DATE BUILDING */
        const dateStr = row.date.toISOString().split("T")[0];
        const shiftStart = new Date(`${dateStr}T${row.start_time}`);
        const shiftEnd = new Date(`${dateStr}T${row.end_time}`);

        const actualIn = new Date(row.check_in);
        const actualOut = new Date();

        const effectiveIn = actualIn > shiftStart ? actualIn : shiftStart;
        const effectiveOut = actualOut < shiftEnd ? actualOut : shiftEnd;

        let workMinutes =
            (effectiveOut.getTime() - effectiveIn.getTime()) / (1000 * 60);

        if (isNaN(workMinutes) || workMinutes < 0) {
            workMinutes = 0;
        }

        const workHours = Number((workMinutes / 60).toFixed(2));

        if (isNaN(workHours)) {
            return res.status(500).json({
                message: "Work hour calculation failed",
            });
        }

        const userAgent = req.headers["user-agent"];
        const deviceName = getDeviceName(userAgent);
        const clientIp = getClientIp(req);

        await pool.query(
            `
      UPDATE attendance
      SET
        check_out = NOW(),
        work_hours = ?,
        check_out_latitude = ?,
        check_out_longitude = ?,
        check_out_selfie = ?,
        device_name = ?,
        browser = ?,
        ip_address = ?
      WHERE id = ?
      `, [
                workHours,
                latitude,
                longitude,
                req.file ? req.file.filename : null,
                deviceName,
                userAgent,
                clientIp,
                row.id,
            ]
        );

        /* 🔔 NOTIFICATION */
        await createNotification({
            employee_id,
            title: "Punch Out Successful",
            message: `You punched out successfully. Work hours: ${workHours} hrs.`,
        });

        res.json({
            message: "Punch out successful",
            work_hours: workHours,
        });
    } catch (err) {
        console.error("Punch Out Error:", err);
        res.status(500).json({ message: "Punch out failed" });
    }
};



/* ================== MY ATTENDANCE ================== */
export const myAttendance = async(req, res) => {
    try {
        const userId = req.user.id;

        const [rows] = await pool.query(
            `
      SELECT 
        a.id,
        a.date,
        a.check_in,
        a.check_out,
        a.early_in,
        a.late_in,
        a.early_out,
        a.late_out,
        a.status,
        ROUND(TIMESTAMPDIFF(MINUTE, a.check_in, a.check_out) / 60, 2) AS work_hours
      FROM attendance a
      JOIN employees e ON e.id = a.employee_id
      WHERE e.user_id = ?
      ORDER BY a.date DESC
      `, [userId]
        );

        res.json(rows);

    } catch (err) {
        console.error("MY ATTENDANCE ERROR:", err);
        res.status(500).json({ message: "Failed to load attendance" });
    }
};

/* ================== MY ATTENDANCE ================== */
export const getMyAttendance = async(req, res) => {
    try {
        const employee_id = req.employee.id;

        const [rows] = await pool.query(
            `
      SELECT 
        a.id,

        DATE(a.date) AS date,   -- ✅ DATE ONLY

        TIME_FORMAT(a.check_in, '%H:%i:%s') AS check_in,
        TIME_FORMAT(a.check_out, '%H:%i:%s') AS check_out,

        /* ⏱ Work hours only for normal attendance */
        CASE 
          WHEN a.source = 'LEAVE' THEN NULL
          WHEN a.check_in IS NOT NULL AND a.check_out IS NOT NULL
          THEN ROUND(TIMESTAMPDIFF(MINUTE, a.check_in, a.check_out) / 60, 2)
          ELSE NULL
        END AS work_hours,

        a.latitude,
        a.longitude,
        a.source,
        a.status,

        /* 🕘 SHIFT INFO */
        s.name AS shift_name,
        TIME_FORMAT(s.start_time, '%H:%i') AS shift_start,
        TIME_FORMAT(s.end_time, '%H:%i') AS shift_end

      FROM attendance a
      JOIN employees e ON e.id = a.employee_id
      LEFT JOIN shifts s ON s.id = e.shift_id
      WHERE a.employee_id = ?
      ORDER BY a.date DESC
      `, [employee_id]
        );

        const data = rows.map((r) => {
            let location_status = "-";

            if (r.latitude && r.longitude && r.source !== "LEAVE") {
                const distance = getDistanceInMeters(
                    OFFICE_LOCATION.lat,
                    OFFICE_LOCATION.lng,
                    r.latitude,
                    r.longitude
                );

                location_status =
                    distance <= OFFICE_LOCATION.radius ? "INSIDE" : "OUTSIDE";
            }

            return {
                ...r,
                location_status,
            };
        });

        res.json(data);
    } catch (err) {
        console.error("Get My Attendance Error:", err);
        res.status(500).json({ message: "Failed to load attendance" });
    }
};
export const getEmployeeAttendanceForSalary = async(req, res) => {
    try {
        const { employeeId } = req.params;
        const { month } = req.query;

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

        /* ================= ATTENDANCE ================= */
        const [attendance] = await pool.query(
            `
      SELECT
        a.id,
        DATE(a.date) AS date,

        TIME_FORMAT(a.check_in, '%H:%i') AS check_in,
        TIME_FORMAT(a.check_out, '%H:%i') AS check_out,

        CASE
          WHEN a.source = 'LEAVE' THEN NULL
          WHEN a.check_in IS NOT NULL AND a.check_out IS NOT NULL
          THEN ROUND(TIMESTAMPDIFF(MINUTE, a.check_in, a.check_out) / 60, 2)
          ELSE NULL
        END AS work_hours,

        a.source,
        a.status,

        s.name AS shift_name,
        TIME_FORMAT(s.start_time, '%H:%i') AS shift_start,
        TIME_FORMAT(s.end_time, '%H:%i') AS shift_end,

        /* 💰 Paid / Unpaid logic */
        CASE
          WHEN a.source = 'LEAVE' AND a.status = 'PAID' THEN 1
          WHEN a.check_in IS NOT NULL THEN 1
          ELSE 0
        END AS is_paid

      FROM attendance a
      JOIN employees e ON e.id = a.employee_id
      LEFT JOIN shifts s ON s.id = e.shift_id

      WHERE a.employee_id = ?
        AND a.date BETWEEN ? AND ?

      ORDER BY a.date ASC
      `, [employeeId, startDate, endDate]
        );

        res.json({
            employee,
            attendance,
        });
    } catch (err) {
        console.error("Attendance Salary View Error:", err);
        res.status(500).json({ message: "Failed to load attendance" });
    }
};

/* ================== ALL ATTENDANCE (HR/Admin) ================== */
export const getAllAttendance = async(req, res) => {
    try {
        const { from, to, employee_id, shift_id } = req.query;

        let where = "1=1";
        const params = [];

        if (from) {
            where += " AND a.date >= ?";
            params.push(from);
        }
        if (to) {
            where += " AND a.date <= ?";
            params.push(to);
        }
        if (employee_id) {
            where += " AND a.employee_id = ?";
            params.push(employee_id);
        }
        if (shift_id) {
            where += " AND e.shift_id = ?"; // ✅ FIX HERE
            params.push(shift_id);
        }

        const [rows] = await pool.query(
            `
      SELECT
        a.id,
        a.employee_id,
        DATE(a.date) AS date,
        a.check_in,
        a.check_out,
        a.work_hours,
        a.status,
        a.device_name,
        a.browser,

        a.check_in_latitude,
        a.check_in_longitude,
        a.check_out_latitude,
        a.check_out_longitude,

        a.check_in_selfie,
        a.check_out_selfie,

        e.employee_code,
        e.first_name,
        e.last_name,

        s.id AS shift_id,
        s.name AS shift_name,
        s.start_time AS shift_start_time,
        s.end_time AS shift_end_time,

        CASE
          WHEN a.check_in_latitude IS NOT NULL
           AND a.check_in_longitude IS NOT NULL
          THEN 'INSIDE'
          ELSE 'OUTSIDE'
        END AS location_status

      FROM attendance a
      JOIN employees e ON e.id = a.employee_id
      LEFT JOIN shifts s ON s.id = e.shift_id   -- ✅ CORRECT JOIN
      WHERE ${where}
      ORDER BY a.date DESC, a.id DESC
      `,
            params
        );

        res.json(rows);
    } catch (err) {
        console.error("Get All Attendance Error:", err);
        res.status(500).json({ message: "Failed to load attendance" });
    }
};
export const hrOverrideAttendance = async(req, res) => {
    const { id } = req.params;
    const { check_in, check_out, remarks } = req.body;

    await pool.query(
        `
    UPDATE attendance
    SET check_in = ?, check_out = ?, remarks = ?
    WHERE id = ?
    `, [check_in, check_out, remarks || null, id]
    );

    res.json({ message: "Attendance updated successfully" });
};


/* ================= EXPORT TO EXCEL ================= */
export const exportAttendanceExcel = async(req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT 
        e.employee_code,
        CONCAT(e.first_name,' ',e.last_name) AS name,
        a.date,
        a.check_in,
        a.check_out,
        a.status,
        ROUND(TIMESTAMPDIFF(MINUTE, a.check_in, a.check_out) / 60, 2) AS work_hours,
        s.name AS shift_name
      FROM attendance a
      JOIN employees e ON e.id = a.employee_id
      LEFT JOIN shifts s ON s.id = e.shift_id
      ORDER BY a.date DESC
    `);

        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet("Attendance");

        sheet.columns = [
            { header: "Emp Code", key: "employee_code", width: 15 },
            { header: "Name", key: "name", width: 25 },
            { header: "Date", key: "date", width: 15 },
            { header: "Shift", key: "shift_name", width: 15 },
            { header: "Check In", key: "check_in", width: 15 },
            { header: "Check Out", key: "check_out", width: 15 },
            { header: "Work Hours", key: "work_hours", width: 15 },
            { header: "Status", key: "status", width: 15 },
        ];

        rows.forEach((r) => sheet.addRow(r));

        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );
        res.setHeader(
            "Content-Disposition",
            "attachment; filename=attendance.xlsx"
        );

        await workbook.xlsx.write(res);
        res.end();
    } catch (err) {
        console.error("EXPORT EXCEL ERROR:", err);
        res.status(500).json({ message: "Failed to export excel" });
    }
};



export const getTeamAttendance = async(req, res) => {
    try {
        const manager_id = req.user.id; // HR / Manager token

        const [rows] = await pool.query(
            `
      SELECT 
        a.id,
        a.date,
        a.check_in,
        a.check_out,
        a.status,
        a.work_hours,
        e.first_name,
        e.last_name,
        e.employee_code
      FROM attendance a
      JOIN employees e ON e.id = a.employee_id
      WHERE e.reporting_manager_id = ?
      ORDER BY a.date DESC
      `, [manager_id]
        );

        res.json(rows);
    } catch (err) {
        console.error("Get Team Attendance Error:", err);
        res.status(500).json({ message: "Failed to load team attendance" });
    }
};