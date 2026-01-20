import express from "express";
import {
    employeeLogin,
    getMe,
    employeeLogout
} from "../controllers/employeeAuthController.js";
import { employeeAuth } from "../middleware/auth.js";

const router = express.Router();

router.post("/login", employeeLogin);
router.get("/me", employeeAuth, getMe);
router.post("/logout", employeeLogout);

export default router;