import express from "express";
import { auth, employeeAuth } from "../middleware/auth.js";
import { getMyNotifications, markAsRead } from "../controllers/notificationController.js";

const router = express.Router();

/* ================= GET MY NOTIFICATIONS ================= */
router.get("/my", auth, getMyNotifications);
router.get("/my-employee", employeeAuth, getMyNotifications);
router.put("/:id/read-employee", employeeAuth, markAsRead);

/* ================= MARK AS READ ================= */
router.put("/:id/read", auth, markAsRead);

export default router;