import jwt from "jsonwebtoken";
import User from "../modules/user.module.js";
import Doctor from "../modules/doctor.module.js";
import Admin from "../modules/admin.module.js";
import { AUTH_COOKIE } from "../utils/auth.js";

const modelsByRole = { User, Doctor, Admin };

export const csrfOriginGuard = (req, res, next) => {
  const unsafeMethod = ["POST", "PUT", "PATCH", "DELETE"].includes(req.method);
  if (!unsafeMethod || !req.cookies?.[AUTH_COOKIE]) return next();
  const trustedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173,http://localhost:4173")
    .split(",")
    .map((origin) => origin.trim());
  if (trustedOrigins.includes(req.get("origin"))) return next();
  return res.status(403).json({ message: "Request origin is not allowed." });
};

export const requireAuth = async (req, res, next) => {
  try {
    const token = req.cookies?.[AUTH_COOKIE];
    if (!token) {
      return res.status(401).json({ message: "Authentication required." });
    }

    const claims = jwt.verify(token, process.env.JWT_SECRET, {
      issuer: "hams-api",
      audience: "hams-web",
    });
    const Model = modelsByRole[claims.role];
    if (!Model) return res.status(401).json({ message: "Invalid session." });

    const account = await Model.findById(claims.sub).select("-password");
    if (!account || account.isActive === false) {
      return res.status(401).json({ message: "Session is no longer valid." });
    }

    req.auth = {
      id: account._id.toString(),
      email: account.email,
      role: claims.role,
      name: claims.name,
    };
    req.account = account;
    return next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Session expired. Please sign in again." });
    }
    return next(error);
  }
};

export const optionalAuth = async (req, res, next) => {
  if (!req.cookies?.[AUTH_COOKIE]) return next();
  return requireAuth(req, res, next);
};

export const allowRoles = (...roles) => (req, res, next) => {
  if (!req.auth || !roles.includes(req.auth.role)) {
    return res.status(403).json({ message: "You are not allowed to perform this action." });
  }
  return next();
};