import express from "express";
import { auth, employeeAuth, hrOnly } from "../middleware/auth.js";
import {
    punchIn,
    punchOut,
    getMyAttendance,
    getAllAttendance,
    getTeamAttendance,
    exportAttendanceExcel,
    hrOverrideAttendance,
    getEmployeeAttendanceForSalary,
} from "../controllers/attendanceController.js";
import multer from "multer";
import path from "path";
const router = express.Router();

/* ============ MULTER CONFIG ============ */

const storage = multer.diskStorage({
    destination: "uploads/attendance",
    filename: (req, file, cb) => {
        cb(null, Date.now() + "_" + file.originalname);
    },
});

const upload = multer({ storage });

/* ============ ROUTES ============ */
router.post("/punch-in", employeeAuth, upload.single("selfie"), punchIn);
router.post("/punch-out", employeeAuth, upload.single("selfie"), punchOut);

router.get("/my", employeeAuth, getMyAttendance);
router.get("/team", auth, getTeamAttendance);
router.get("/all", auth, getAllAttendance);
router.get("/export", auth, hrOnly, exportAttendanceExcel);
router.put("/:id/override", auth, hrOnly, hrOverrideAttendance);
router.get(
    "/employee/:employeeId",
    auth,
    hrOnly,
    getEmployeeAttendanceForSalary
);

export default router;