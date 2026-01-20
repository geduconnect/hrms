import bcrypt from "bcrypt";
import pool from "./db.js";

const seedHrUser = async() => {
    try {
        const name = "HR Manager";
        const email = "hr@company.com";
        const password = "hr12345";
        const role = "HR";

        // Check if HR already exists
        const [existing] = await pool.query(
            "SELECT id FROM users WHERE email = ?", [email]
        );

        if (existing.length > 0) {
            console.log("⚠️ HR user already exists");
            process.exit(0);
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await pool.query(
            `INSERT INTO users (name, email, password, role, status)
       VALUES (?, ?, ?, ?, 'ACTIVE')`, [name, email, hashedPassword, role]
        );

        console.log("✅ HR user seeded successfully");
        console.log("📧 Email:", email);
        console.log("🔑 Password:", password);

        process.exit(0);
    } catch (error) {
        console.error("❌ Failed to seed HR user:", error);
        process.exit(1);
    }
};

seedHrUser();