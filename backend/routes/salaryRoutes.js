import express from "express";
import {
    getMyMonthlySalary,
    getEmployeeMonthlySalary,
    getPayslipHistory,
} from "../controllers/salaryController.js";
import { auth, employeeAuth, hrOnly } from "../middleware/auth.js";
import { generatePayslip } from "../controllers/payrollController.js";

const router = express.Router();

/* =========================================================
   EMPLOYEE – View Own Monthly Salary
   GET /my?month=YYYY-MM
   ========================================================= */
router.get(
    "/my",
    employeeAuth,
    getMyMonthlySalary
);
router.get("/payslips", employeeAuth, getPayslipHistory);

// Generate payslip PDF
router.get("/payslip", employeeAuth, generatePayslip);
/* =========================================================
   HR / ADMIN – View Any Employee Monthly Salary
   GET /employee/:employee_id?month=YYYY-MM
   ========================================================= */
router.get(
    "/employee/:employee_id",
    auth,
    getEmployeeMonthlySalary
);

export default router;