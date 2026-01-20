import cron from "node-cron";
import pool from "./db.js";

export const startLeaveCreditCron = () => {
    // Runs at 00:05 on 1st of every month
    cron.schedule("5 0 1 * *", async() => {
        console.log("🕛 Running Monthly Leave Credit Job...");

        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();

            await connection.query(
                `
        UPDATE leave_balances lb
        JOIN leave_types lt ON lt.id = lb.leave_type_id
        JOIN employees e ON e.id = lb.employee_id

        SET lb.remaining_days = 
          LEAST(
            lt.max_days,
            lb.remaining_days + 
            CASE 
              WHEN lt.name = 'Paid Leave' THEN 1
              WHEN lt.name = 'Sick Leave' THEN 0.5
              ELSE 0
            END
          )

        WHERE 
          e.status = 'Active'
          AND lt.status = 1
          AND lt.name IN ('Paid Leave', 'Sick Leave')
        `
            );

            await connection.commit();
            console.log("✅ Monthly Leave Credit Completed");
        } catch (err) {
            await connection.rollback();
            console.error("❌ Leave Credit Cron Error:", err);
        } finally {
            connection.release();
        }
    });
};