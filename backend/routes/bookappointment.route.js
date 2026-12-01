import express from "express";
import {bookAppointment,getappointmentdata,patientByDoctorEmail,getAppointmentStats,getTopSpecialties,chartdayData,chartDoctorAppointments,CancelAppointment,getDoctorTimeSlots,rescheduleAppointment,matchDoctors} from "../controller/bookappointment.controller.js"
import { allowRoles, requireAuth } from "../middleware/auth.middleware.js";

const route=express.Router();
route.post("/bookappointment", requireAuth, allowRoles("User"), bookAppointment);
route.get("/getappointment", requireAuth, allowRoles("User", "Doctor", "Admin"), getappointmentdata);
route.get("/getappointmentdata", requireAuth, allowRoles("Admin"), getappointmentdata);

route.get("/patients-by-doctor-email", requireAuth, allowRoles("Doctor", "Admin"), patientByDoctorEmail);
route.get("/appointmentstats", requireAuth, allowRoles("Admin"), getAppointmentStats);
route.get("/getTopSpecialties", requireAuth, allowRoles("Admin"), getTopSpecialties);
route.get("/getchartdata", requireAuth, allowRoles("Admin"), chartdayData);
route.get("/chartDoctorAppointments", requireAuth, allowRoles("Admin"), chartDoctorAppointments);
route.put("/cancelappointment/:_id", requireAuth, allowRoles("User", "Doctor", "Admin"), CancelAppointment);
route.get("/getDoctorTimeSlots",getDoctorTimeSlots);
route.put("/reschedule", requireAuth, allowRoles("User", "Admin"), rescheduleAppointment);
route.post("/matchDoctors", requireAuth, allowRoles("User"), matchDoctors);



export default route;