import { clearSession, serializeUser } from "../utils/auth.js";

export const getSession = (req, res) => {
  res.status(200).json({ user: serializeUser(req.account, req.auth.role) });
};

export const logout = (_req, res) => {
  clearSession(res);
  res.status(200).json({ message: "Signed out successfully." });
};