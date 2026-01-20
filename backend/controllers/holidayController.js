import pool from "../db.js";

/* ========== GET ALL HOLIDAYS (EMPLOYEE) ========== */
export const getHolidays = async (req, res) => {
  try {
    const year = new Date().getFullYear();

    const [rows] = await pool.query(
      `SELECT id, title, holiday_date 
       FROM public_holidays 
       WHERE year = ? AND status = 1
       ORDER BY holiday_date`,
      [year]
    );

    res.json(rows);
  } catch (err) {
    console.error("getHolidays error:", err);
    res.status(500).json({ message: "Failed to fetch holidays" });
  }
};

/* ========== ADD HOLIDAY (ADMIN) ========== */
export const addHoliday = async (req, res) => {
  const { title, holiday_date } = req.body;

  try {
    const year = new Date(holiday_date).getFullYear();

    await pool.query(
      `INSERT INTO public_holidays (title, holiday_date, year) VALUES (?, ?, ?)`,
      [title, holiday_date, year]
    );

    res.json({ message: "Holiday added" });
  } catch (err) {
    console.error("addHoliday error:", err);
    res.status(500).json({ message: "Failed to add holiday" });
  }
};
export const getMyCalendar = async (req, res) => {
  try {
    const employee_id = req.user.employee_id;

    const [leaves] = await pool.query(
      `SELECT start_date, end_date, status, lt.name AS type
       FROM leaves l
       JOIN leave_types lt ON lt.id = l.leave_type_id
       WHERE l.employee_id = ?`,
      [employee_id]
    );

    const year = new Date().getFullYear();

    const [holidays] = await pool.query(
      `SELECT holiday_date, title FROM public_holidays WHERE year = ? AND status = 1`,
      [year]
    );

    res.json({ leaves, holidays });
  } catch (err) {
    console.error("getMyCalendar error:", err);
    res.status(500).json({ message: "Failed to load calendar" });
  }
};
