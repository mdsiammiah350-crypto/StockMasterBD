import { rateLimit } from "express-rate-limit";
const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1e3,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please wait a moment and try again."
  }
});
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1e3,
  max: 35,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later."
  }
});
export {
  apiRateLimiter,
  authRateLimiter
};
