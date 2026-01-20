import express from "express";
import {
    getHolidays,
    addHoliday,
    getMyCalendar,
} from "../controllers/holidayController.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

router.get("/", auth, getHolidays);
router.post("/", auth, addHoliday); // later restrict to admin
router.get("/calendar", auth, getMyCalendar);

export default router;