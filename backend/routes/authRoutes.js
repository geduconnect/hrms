import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import pool from "../db.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();
const isProd = process.env.NODE_ENV === "production";

/* ---------- LOGIN ---------- */
router.post("/login", async(req, res) => {
    try {
        const { username, password, role } = req.body;

        if (!username || !password || !role) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const [users] = await pool.query(
            "SELECT * FROM users WHERE email = ? AND role = ? AND status = 'ACTIVE'", [username, role]
        );

        if (!users.length) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const user = users[0];

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign({ id: user.id, role: user.role },
            process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
        );

        // 🔐 Secure cookie (prod-safe)
        res.cookie("token", token, {
            httpOnly: true,
            secure: isProd,
            sameSite: isProd ? "none" : "lax",
            maxAge: 24 * 60 * 60 * 1000,
            path: "/",
        });

        res.json({ success: true });
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ message: "Server error" });
    }
});

/* ---------- CHECK AUTH ---------- */
router.get("/check-auth", auth, (req, res) => {
    res.json({
        authenticated: true,
        user: req.user,
    });
});

/* ---------- LOGOUT ---------- */
router.post("/logout", (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? "none" : "lax",
        path: "/",
    });

    res.json({ success: true });
});

export default router;