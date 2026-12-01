import { Router } from "express";
import { adminLogin ,adminRegister} from "../controller/admin.controller.js";
import { allowRoles, requireAuth } from "../middleware/auth.middleware.js";


const router=Router();
router.post("/login",adminLogin);
router.post("/register", requireAuth, allowRoles("Admin"), adminRegister);

export default router;