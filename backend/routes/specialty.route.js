import {getAllSpecialties,addSpecialty,updateSpecialty,deleteSpecialty} from "../controller/specialty.controller.js";
import express from "express";
import { allowRoles, requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();
router.get("/getAllSpecialties", getAllSpecialties);
router.post("/addSpecialty", requireAuth, allowRoles("Admin"), addSpecialty);
router.put("/updateSpecialty/:id", requireAuth, allowRoles("Admin"), updateSpecialty);
router.delete("/deleteSpecialty/:id", requireAuth, allowRoles("Admin"), deleteSpecialty);

export default router;