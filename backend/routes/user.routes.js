import express from "express";
import { loginuser, registeruser ,userdata,UserImage,UpdatePassword,deleteAccount,getGenderStats,getAgeStats,ChangeLocation,getUserLocation,updateProfile} from "../controller/user.controller.js";
const router = express.Router();
import { Upload } from "../utils/upload.js";
import { allowRoles, requireAuth } from "../middleware/auth.middleware.js";
router.post("/login", loginuser);
router.post("/register", registeruser);
router.get("/userdata", requireAuth, allowRoles("User", "Admin"), userdata);

router.post("/insertimage", requireAuth, allowRoles("User"), Upload.single("image"), UserImage);
router.put("/updatepassword", requireAuth, allowRoles("User"), UpdatePassword);
router.delete("/deleteaccount", requireAuth, allowRoles("User"), deleteAccount);
router.get('/gender-stats', requireAuth, allowRoles("Admin"), getGenderStats);
router.get('/getAgeStats', requireAuth, allowRoles("Admin"), getAgeStats);
router.put('/changelocation', requireAuth, allowRoles("User"), ChangeLocation);
router.get('/getuserlocation', requireAuth, allowRoles("User"), getUserLocation);
router.put("/updateprofile", requireAuth, allowRoles("User"), updateProfile);

export default router;
