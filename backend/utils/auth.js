import jwt from "jsonwebtoken";

export const AUTH_COOKIE = "hams_session";
export const SESSION_MAX_AGE = 8 * 60 * 60 * 1000;

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.COOKIE_SAME_SITE || "lax",
  path: "/",
  maxAge: SESSION_MAX_AGE,
});

export const serializeUser = (account, role) => ({
  id: account._id.toString(),
  email: account.email,
  role,
  name: role === "Admin"
    ? account.fullname
    : role === "Doctor"
      ? account.name
      : `${account.firstName || ""} ${account.lastName || ""}`.trim(),
});

export const createSession = (res, account, role) => {
  const user = serializeUser(account, role);
  const token = jwt.sign(user, process.env.JWT_SECRET, {
    subject: user.id,
    expiresIn: "8h",
    issuer: "hams-api",
    audience: "hams-web",
  });
  res.cookie(AUTH_COOKIE, token, cookieOptions());
  return user;
};

export const clearSession = (res) => {
  const { maxAge, ...options } = cookieOptions();
  res.clearCookie(AUTH_COOKIE, options);
};