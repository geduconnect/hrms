import express from "express";
import { employeeAuth, auth, hrOnly } from "../middleware/auth.js";
import {
    getLeaveTypes,
    applyLeave,
    getMyLeaves,
    getAllLeaves,
    updateLeaveStatus,
    getMyLeaveBalance,
    getMyMonthlyLeaveUsage,
    getAllLeaveBalances,
    updateLeaveBalance,
    getPendingLeaves,
    getLeaveCalendar,
    getMyLeaveCalendar,
    getAllLeavesForHR,
    getAllEmployeesLeaveBalance,
    getMyBlockedLeaveDates,
    cancelLeave,
    getEmployeeLeaveUsage,
} from "../controllers/leaveController.js";

const router = express.Router();

/* ===== EMPLOYEE ===== */
router.get("/types", employeeAuth, getLeaveTypes);
router.post("/apply", employeeAuth, applyLeave);
router.get("/my", employeeAuth, getMyLeaves);
router.get("/balance/my", employeeAuth, getMyLeaveBalance);
router.get("/usage/my", auth, getMyMonthlyLeaveUsage);
router.get(
    "/usage/employee/:employeeId",
    auth,
    hrOnly,
    getEmployeeLeaveUsage
);

/* ===== HR ===== */
router.get("/all", auth, getAllLeaves);
router.get("/pending", auth, getPendingLeaves);
router.post("/update-status", auth, updateLeaveStatus);
router.post("/cancel/:id", employeeAuth, cancelLeave);

router.get("/balance/all", auth, getAllLeaveBalances);
router.put("/balance/:id", auth, updateLeaveBalance);
router.get("/calendar", auth, getLeaveCalendar);
router.get("/calendar/my", employeeAuth, getMyLeaveCalendar);
router.get("/all", auth, getAllLeavesForHR);
router.get("/balances/all", auth, getAllEmployeesLeaveBalance);
router.get("/blocked-dates/my", employeeAuth, getMyBlockedLeaveDates);

export default router;