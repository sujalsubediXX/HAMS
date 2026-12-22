import dotenv from "dotenv";
import express from "express";
import dbconnect from "./utils/DBconnection.js";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { keepServerAlive } from "./KeepAliveServer.js";
import userRouter from "./routes/user.routes.js";
import doctorRouter from "./routes/doctor.routes.js";
import adminRouter from "./routes/admin.route.js";
import bookAppointment from "./routes/bookappointment.route.js";
import medicalHistory from "./routes/medicalHistory.route.js";
import hospitalBranch from "./routes/hospitalBranch.route.js";
import doctorSpecialty from "./routes/specialty.route.js";
import authRouter from "./routes/auth.route.js";
import appointmentReminderJob from './utils/appointmentReminderJob.js';
import { csrfOriginGuard } from "./middleware/auth.middleware.js";
dotenv.config();
const app = express();
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be set to a random value of at least 32 characters.");
}
if (process.env.NODE_ENV === "production" && !process.env.FRONTEND_URL) {
  throw new Error("FRONTEND_URL must be configured in production.");
}
if (process.env.NODE_ENV === "production" && !process.env.API_PUBLIC_URL) {
  throw new Error("API_PUBLIC_URL must be configured in production for uploaded media links.");
}

const allowedOrigins = (process.env.API_PUBLIC_URL || "https://hams-omvc.onrender.com,https://hams-mu.vercel.app").replace(/\/+$/, "")
  .split(",")
  .map((origin) => origin.trim());

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS."));
  },
  credentials: true,
}));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(csrfOriginGuard);
app.use("/uploads", express.static(path.join(currentDirectory, "uploads"), {
  dotfiles: "deny",
  index: false,
  maxAge: "1d",
}));

const apiLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: "draft-8", legacyHeaders: false });
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: "draft-8", legacyHeaders: false });
const registrationLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: "draft-8", legacyHeaders: false });
app.use("/api", apiLimiter);
app.use("/api/user/login", loginLimiter);
app.use("/api/doctor/login", loginLimiter);
app.use("/api/admin/login", loginLimiter);
app.use("/api/auth/login", loginLimiter);
app.use("/api/user/register", registrationLimiter);
app.get("/health", (_req, res) => res.status(200).json({ status: "ok" }));

const port = process.env.PORT || 3000;


const startServer = async () => {
  await dbconnect();
  appointmentReminderJob();
  app.use("/api/auth", authRouter);
  app.use("/api/user", userRouter);
  app.use("/api/doctor", doctorRouter);
  app.use("/api/admin", adminRouter);
  app.use("/api/appointment", bookAppointment);
  app.use("/api/medicalhistory", medicalHistory);
  app.use("/api/hospital", hospitalBranch);
  app.use("/api/specialty", doctorSpecialty);


  app.use((err, _req, res, _next) => {
    console.error("Unhandled API error:", err);
    if (err.message?.startsWith("Origin is not allowed")) {
      return res.status(403).json({ message: "Request origin is not allowed." });
    }
    if (err.code?.startsWith("LIMIT_") || err.message?.startsWith("Only JPEG")) {
      return res.status(400).json({ message: err.message });
    }
    return res.status(500).json({ message: "Internal server error." });
  });


  app.get("/health", (_req, res) => {
    res.status(200).json({
      success: true,
      message: "HAMS server is alive",
    });
  });

  // Initial health check
  keepServerAlive();

  // Check every 14 minutes
  setInterval(keepServerAlive, 14 * 60 * 1000);

  app.listen(port, () => {
    console.log(`APP listening on port : ${port}`);
  });
};

startServer().catch((error) => {
  console.error("Failed to start API:", error);
  process.exit(1);
});
