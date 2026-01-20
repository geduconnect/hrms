import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./routes/authRoutes.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import payrollRoutes from "./routes/payrollRoutes.js";
import documentRoutes from "./routes/documentRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import hrRoutes from "./routes/hrRoutes.js";
import employeeAuthRoutes from "./routes/employeeAuthRoutes.js";
import leaveRoutes from "./routes/leaveRoutes.js";
import shiftRoutes from "./routes/shiftRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import salaryRoutes from "./routes/salaryRoutes.js";
import { startLeaveCreditCron } from "./leaveCreditCron.js";

const app = express();
const PORT = process.env.PORT || 8007;
const NODE_ENV = process.env.NODE_ENV || "development";

const __filename = fileURLToPath(
    import.meta.url);
const __dirname = path.dirname(__filename);

/* ================= MIDDLEWARES ================= */

// ✅ CORS (prod + dev safe)
const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    process.env.CLIENT_URL,
];

app.use(
    cors({
        origin: function(origin, callback) {
            // allow server-to-server & Postman
            if (!origin) return callback(null, true);

            if (allowedOrigins.includes(origin)) {
                callback(null, true);
            } else {
                callback(new Error("CORS not allowed"));
            }
        },
        credentials: true,
    })
);


// ✅ Body parser
app.use(express.json());

// ✅ Cookie parser
app.use(cookieParser());

// ✅ Static uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

/* ================= ROUTES ================= */

app.use("/api/auth", authRoutes);
app.use("/api/hr", hrRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/payroll", payrollRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/employee/auth", employeeAuthRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api", shiftRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/salary", salaryRoutes);

// ✅ Health check
app.get("/api/health", (req, res) => {
    res.json({
        status: "HRMS Backend Running",
        env: NODE_ENV,
    });
});

// ❌ 404 fallback
app.use((req, res) => {
    res.status(404).json({ message: "API route not found" });
});

/* ================= SERVER START ================= */

if (NODE_ENV !== "test") {
    app.listen(PORT, () => {
        console.log(`🚀 HRMS Backend running on port ${PORT}`);
    });

    // ✅ Start cron ONLY once in production
    if (NODE_ENV === "production") {
        startLeaveCreditCron();
    }
}

export default app;