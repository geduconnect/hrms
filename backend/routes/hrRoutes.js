import express from "express";
import {
    getDepartments,
    createDepartment,
    getDesignations,
    createDesignation,
    getEmployees,
    getEmployeeById, // 👈 ADD THIS
    createEmployee,
    updateEmployee,
    deactivateEmployee,
    createSalary,
    getSalaryByEmployee,
    createOfferLetter,
    getAllOfferLetters,
    getOfferLetterById,
    deleteOfferLetter

} from "../controllers/hrController.js";
import { auth } from "../middleware/auth.js";
import upload from "../middleware/upload.js";

const router = express.Router();
/* ===== DEPARTMENTS ===== */
router.get("/departments", auth, getDepartments);
router.post("/departments", auth, createDepartment);

/* ===== DESIGNATIONS ===== */
router.get("/designations", auth, getDesignations);
router.post("/designations", auth, createDesignation);

/* ===== EMPLOYEES ===== */
router.get("/employees", auth, getEmployees);
router.get("/employees/:id", auth, getEmployeeById); // 👈 IMPORTANT
router.post(
    "/employees",
    auth,
    upload.fields([
        { name: "resume", maxCount: 1 },
        { name: "id_proof", maxCount: 1 },
        { name: "offer_letter", maxCount: 1 },
    ]),
    createEmployee
);

router.put("/employees/:id", auth, updateEmployee);
router.put("/employees/:id/deactivate", auth, deactivateEmployee);
router.post("/salary", createSalary);
router.get("/salary/:employeeId", getSalaryByEmployee);

router.post("/offer-letter", createOfferLetter);
router.get("/offer-letters", getAllOfferLetters);
router.get("/offer-letter/:id", getOfferLetterById);
router.delete("/offer-letter/:id", deleteOfferLetter);
// router.get("/offer-letter/:employeeId", getOfferLetterByEmployee);
// router.post("/upload-offer-template", upload.single("template"), uploadTemplat);
// router.post("/generate-offer-from-template", generateFromTemplate);
export default router;