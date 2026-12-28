import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { dbService } from "../services/dbService.js";
import { ApiError } from "../utils/apiError.js";
const AUTH_COOKIE_NAME = "smbd_token";
function signAuthToken(user) {
  return jwt.sign(
    { sub: String(user._id), role: user.role, email: user.email },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
}
function setAuthCookie(res, token) {
  const maxAgeMs = 7 * 24 * 60 * 60 * 1e3;
  res.setHeader(
    "Set-Cookie",
    `${AUTH_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${Math.floor(maxAgeMs / 1e3)}`
  );
}
function clearAuthCookie(res) {
  res.setHeader(
    "Set-Cookie",
    `${AUTH_COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0`
  );
}
function parseCookieHeader(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  }
  return out;
}
function verifyCsrfForCookieMutation(req) {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return;
  if (!req.authViaCookie) return;
  const xRequestedWith = req.headers["x-requested-with"];
  if (xRequestedWith === "StockMasterBD") return;
  const origin = req.headers.origin;
  const host = req.headers["x-forwarded-host"] || req.headers.host || "";
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host.split(",")[0].trim()) return;
    } catch {
    }
  }
  throw new ApiError(403, "CSRF validation failed for cookie-authenticated request.");
}
async function authenticate(req, _res, next) {
  try {
    let token = "";
    let viaCookie = false;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.slice(7).trim();
    } else {
      const cookies = parseCookieHeader(req.headers.cookie);
      if (cookies[AUTH_COOKIE_NAME]) {
        token = cookies[AUTH_COOKIE_NAME];
        viaCookie = true;
      }
    }
    if (!token) {
      throw new ApiError(401, "Authentication required. Please sign in.");
    }
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (!decoded?.sub) {
      throw new ApiError(401, "Invalid authentication token.");
    }
    const user = await dbService.findUserById(decoded.sub);
    if (!user || !user.isActive) {
      throw new ApiError(401, "Account is unavailable or deactivated.");
    }
    req.user = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone || "",
      avatar: user.avatar || "",
      isActive: user.isActive
    };
    req.authViaCookie = viaCookie;
    verifyCsrfForCookieMutation(req);
    next();
  } catch (err) {
    if (err instanceof ApiError) {
      next(err);
      return;
    }
    next(new ApiError(401, "Invalid or expired session token."));
  }
}
function authorizeRoles(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      next(new ApiError(401, "Authentication required."));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new ApiError(403, "You do not have permission to perform this action."));
      return;
    }
    next();
  };
}
export {
  AUTH_COOKIE_NAME,
  authenticate,
  authorizeRoles,
  clearAuthCookie,
  setAuthCookie,
  signAuthToken,
  verifyCsrfForCookieMutation
};
