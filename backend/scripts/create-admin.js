import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import dbconnect from "../utils/DBconnection.js";
import Admin from "../modules/admin.module.js";

dotenv.config();

const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
  console.error("Set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD (at least 12 characters) before running this one-time command.");
  process.exit(1);
}

try {
  await dbconnect();
  const email = ADMIN_EMAIL.trim().toLowerCase();
  const existingAdmin = await Admin.findOne({ email });
  if (existingAdmin) throw new Error("An admin with this email already exists.");

  const password = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await Admin.create({ fullname: ADMIN_NAME.trim(), email, password });
  console.log(`Admin account created for ${email}. Remove the bootstrap credentials from the environment now.`);
} catch (error) {
  console.error("Admin bootstrap failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}