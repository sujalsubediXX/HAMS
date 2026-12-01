// utils/sendDoctorWelcomeEmail.js
import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}[character]));

const sendDoctorWelcomeEmail = async (doctorEmail, doctorName, password) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.error("Doctor onboarding email is not configured.");
      return false;
    }
    const auth = { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS };
    const transporter = nodemailer.createTransport(process.env.SMTP_HOST
      ? {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: process.env.SMTP_SECURE === "true",
          auth,
        }
      : { service: "gmail", auth });

    const mailOptions = {
      from: `"HAMS - Healthcare Appointment Management System" <${process.env.EMAIL_USER}>`,
      to: doctorEmail,
      subject: `Welcome to HAMS, Dr. ${doctorName}!`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2 style="color: #3f51b5;">Welcome to HAMS, Dr. ${escapeHtml(doctorName)}</h2>
          <p>We are pleased to have you as part of our healthcare network.</p>
          <p><strong>Your login credentials:</strong></p>
          <ul>
            <li><strong>Email:</strong> ${escapeHtml(doctorEmail)}</li>
            <li><strong>Temporary password:</strong> ${escapeHtml(password)}</li>
          </ul>
          <p>You can sign in at <a href="${escapeHtml((process.env.FRONTEND_URL || "http://localhost:5173").split(",")[0].trim())}/login">Doctor Login</a>.</p>
          <p style="color: grey;">For your security, change this temporary password after signing in.</p>
          <br/>
          <p>Warm regards,<br/>HAMS Team</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Doctor onboarding email sent to ${doctorEmail}.`);
    return true;
  } catch (error) {
    console.error("Failed to send doctor onboarding email:", error.message);
    return false;
  }
};

export default sendDoctorWelcomeEmail;
