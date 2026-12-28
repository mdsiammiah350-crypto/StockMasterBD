import { Router } from "express";
import {
  changePassword,
  getAuthStatus,
  getCurrentUser,
  loginUser,
  logoutUser,
  registerStaff,
  setupFirstAdmin,
  updateProfile
} from "../controllers/authController.js";
import { authenticate } from "../middleware/auth.js";
import { authRateLimiter } from "../middleware/rateLimiter.js";
const router = Router();
router.get("/status", getAuthStatus);
router.post("/setup-admin", authRateLimiter, setupFirstAdmin);
router.post("/register", authRateLimiter, registerStaff);
router.post("/login", authRateLimiter, loginUser);
router.post("/logout", logoutUser);
router.get("/me", authenticate, getCurrentUser);
router.put("/profile", authenticate, updateProfile);
router.put("/change-password", authenticate, changePassword);
var stdin_default = router;
export {
  stdin_default as default
};
