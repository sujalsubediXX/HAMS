import express from "express";
import { addHospitalBranch,hospitalBranchlocation} from "../controller/hospitalBranch.controller.js";
import { allowRoles, requireAuth } from "../middleware/auth.middleware.js";
const router = express.Router();

router.post("/addHospitalbranch", requireAuth, allowRoles("Admin"), addHospitalBranch);
router.get("/location", hospitalBranchlocation);

export default router;
