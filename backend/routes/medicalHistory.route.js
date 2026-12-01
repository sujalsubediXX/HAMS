import express from "express";
import {insertMedicalData,UpatemedicalHistory,getMedicalhistory} from "../controller/medicalHistory.controller.js"
import { allowRoles, requireAuth } from "../middleware/auth.middleware.js";
const router=express.Router();
router.post("/insertmedicaldata", requireAuth, allowRoles("Doctor", "Admin"), insertMedicalData);
router.put("/updateMedicalData", requireAuth, allowRoles("Doctor", "Admin"), UpatemedicalHistory);
router.get("/getMedicalHistory", requireAuth, allowRoles("User", "Doctor", "Admin"), getMedicalhistory);

export default router