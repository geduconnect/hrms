import express from "express";
import { auth, hrOnly } from "../middleware/auth.js";
import { getDashboardStats } from "../controllers/dashboardController.js";

const router = express.Router();

router.get("/stats", auth, hrOnly, getDashboardStats);

export default router;