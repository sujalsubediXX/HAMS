import { Router } from "express";
import { getSession, logout } from "../controller/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();
router.get("/me", requireAuth, getSession);
router.post("/logout", logout);
export default router;