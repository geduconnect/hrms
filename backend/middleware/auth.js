import jwt from "jsonwebtoken";

/* ================= AUTH ================= */
export const auth = (req, res, next) => {
    try {
        // ✅ cookies may not exist if middleware order is wrong
        if (!req.cookies) {
            return res.status(401).json({ authenticated: false });
        }

        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({ authenticated: false });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded; // { id, role }
        next();
    } catch (err) {
        return res.status(401).json({ authenticated: false });
    }
};

/* ================= HR ONLY ================= */
export const hrOnly = (req, res, next) => {
    // ✅ auth must run first
    if (!req.user) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    if (req.user.role !== "HR" && req.user.role !== "ADMIN") {
        return res.status(403).json({ message: "HR access only" });
    }

    next();
};
export const employeeAuth = (req, res, next) => {
    const token = req.cookies.employee_token;

    if (!token) {
        return res.status(401).json({ message: "Not authenticated" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 🔥 NORMALIZE – THIS FIXES 90% OF BUGS
        req.employee = {
            id: decoded.id || decoded.employee_id,
            email: decoded.email || null,
        };

        console.log("✅ EMPLOYEE AUTH OK:", req.employee);

        if (!req.employee.id) {
            return res.status(401).json({ message: "Invalid employee token" });
        }

        next();
    } catch (err) {
        console.log("❌ JWT ERROR:", err.message);
        return res.status(401).json({ message: "Invalid token" });
    }
};