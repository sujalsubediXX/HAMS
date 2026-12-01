import bcrypt from "bcryptjs";
import User from "../modules/user.module.js";
import Doctor from "../modules/doctor.module.js";
import { clearSession, createSession, serializeUser } from "../utils/auth.js";

export const loginByEmail = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const { password } = req.body;
    if (!email || typeof password !== "string" || !password || password.length > 128) {
      return res.status(400).json({ message: "Enter a valid email and password." });
    }

    const [patient, doctor] = await Promise.all([
      User.findOne({ email }),
      Doctor.findOne({ email }),
    ]);
    if (patient && doctor) {
      return res.status(409).json({
        message: "This email is assigned to multiple account types. Contact support to resolve it.",
      });
    }

    const account = patient || doctor;
    const role = patient ? "User" : doctor ? "Doctor" : null;
    if (!account || !(await bcrypt.compare(password, account.password))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }
    if (account.isActive === false) {
      return res.status(403).json({ message: "This account is deactivated. Contact support for assistance." });
    }

    const user = createSession(res, account, role);
    return res.status(200).json({ message: "Login successful.", user });
  } catch (error) {
    console.error("Email-based login failed:", error.message);
    return res.status(500).json({ message: "Unable to sign in right now." });
  }
};

export const getSession = (req, res) => {
  res.status(200).json({ user: serializeUser(req.account, req.auth.role) });
};

export const logout = (_req, res) => {
  clearSession(res);
  res.status(200).json({ message: "Signed out successfully." });
};