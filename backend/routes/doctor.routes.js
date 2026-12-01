import express from "express"
import { appointDoctor,getDoctorInfo,loginDoctor ,UpdatePassword,DoctordeleteAccount,doctorimageUpload} from "../controller/doctor.controller.js";
import { Upload } from "../utils/upload.js";
import { allowRoles, optionalAuth, requireAuth } from "../middleware/auth.middleware.js";
const router = express.Router();

router.post("/appointdoctor", requireAuth, allowRoles("Admin"), appointDoctor);
router.post("/login", loginDoctor);
router.get("/doctordata", optionalAuth, getDoctorInfo);

router.put("/updatepassword", requireAuth, allowRoles("Doctor"), UpdatePassword);
router.delete("/deleteaccount", requireAuth, allowRoles("Admin", "Doctor"), DoctordeleteAccount);
router.post("/insertdoctorimage", requireAuth, allowRoles("Doctor"), Upload.single("image"), doctorimageUpload);

export default router;
