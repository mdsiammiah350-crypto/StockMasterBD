import bcrypt from "bcryptjs";
import { getDbMode } from "../config/db.js";
import { clearAuthCookie, setAuthCookie, signAuthToken } from "../middleware/auth.js";
import { dbService, stripPassword } from "../services/dbService.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import {
  requireString,
  sanitizeImageUrl,
  sanitizeString,
  validateEmail
} from "../utils/validators.js";
const getAuthStatus = asyncHandler(async (_req, res) => {
  const [userCount, settings] = await Promise.all([
    dbService.countUsers(),
    dbService.getSettings()
  ]);
  res.json({
    success: true,
    needsAdminSetup: userCount === 0,
    allowStaffRegistration: settings.allowStaffRegistration,
    dbMode: getDbMode(),
    companyName: settings.companyName,
    currencyCode: settings.currencyCode,
    currencySymbol: settings.currencySymbol
  });
});
const setupFirstAdmin = asyncHandler(async (req, res) => {
  const count = await dbService.countUsers();
  if (count > 0) {
    throw new ApiError(409, "Administrator account has already been configured.");
  }
  const name = requireString(req.body?.name, "Full name", 2, 120);
  const email = validateEmail(req.body?.email);
  const password = requireString(req.body?.password, "Password", 6, 128);
  const phone = sanitizeString(req.body?.phone, 40);
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await dbService.createUser({
    name,
    email,
    password: passwordHash,
    role: "admin",
    phone
  });
  await dbService.claimInitialRecords(user._id);
  const token = signAuthToken(user);
  setAuthCookie(res, token);
  res.status(201).json({
    success: true,
    message: "Administrator account created successfully.",
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar,
      isActive: user.isActive
    }
  });
});
const registerStaff = asyncHandler(async (req, res) => {
  const userCount = await dbService.countUsers();
  if (userCount === 0) {
    throw new ApiError(400, "Please complete first-time administrator setup first.");
  }
  const settings = await dbService.getSettings();
  if (!settings.allowStaffRegistration) {
    throw new ApiError(
      403,
      "Self-registration is disabled. Please ask an administrator to create your account."
    );
  }
  const name = requireString(req.body?.name, "Full name", 2, 120);
  const email = validateEmail(req.body?.email);
  const password = requireString(req.body?.password, "Password", 6, 128);
  const phone = sanitizeString(req.body?.phone, 40);
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await dbService.createUser({
    name,
    email,
    password: passwordHash,
    role: "staff",
    phone
  });
  const token = signAuthToken(user);
  setAuthCookie(res, token);
  res.status(201).json({
    success: true,
    message: "Staff account registered successfully.",
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar,
      isActive: user.isActive
    }
  });
});
const loginUser = asyncHandler(async (req, res) => {
  const email = validateEmail(req.body?.email);
  const password = requireString(req.body?.password, "Password", 1, 128);
  const user = await dbService.findUserByEmailWithPassword(email);
  if (!user) {
    throw new ApiError(401, "Invalid email or password.");
  }
  if (!user.isActive) {
    throw new ApiError(403, "This account has been deactivated. Contact an administrator.");
  }
  const matches = await bcrypt.compare(password, user.password);
  if (!matches) {
    throw new ApiError(401, "Invalid email or password.");
  }
  await dbService.updateUser(user._id, { lastLoginAt: (/* @__PURE__ */ new Date()).toISOString() });
  const safeUser = stripPassword(user);
  const token = signAuthToken(safeUser);
  setAuthCookie(res, token);
  res.json({
    success: true,
    message: "Signed in successfully.",
    token,
    user: {
      id: safeUser._id,
      name: safeUser.name,
      email: safeUser.email,
      role: safeUser.role,
      phone: safeUser.phone,
      avatar: safeUser.avatar,
      isActive: safeUser.isActive
    }
  });
});
const logoutUser = (_req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: "Signed out successfully." });
};
const getCurrentUser = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});
const updateProfile = asyncHandler(async (req, res) => {
  const name = requireString(req.body?.name, "Full name", 2, 120);
  const phone = sanitizeString(req.body?.phone, 40);
  const avatar = req.body?.avatar !== void 0 ? sanitizeImageUrl(req.body.avatar) : req.user.avatar;
  const updated = await dbService.updateUser(req.user.id, { name, phone, avatar });
  res.json({
    success: true,
    message: "Profile updated successfully.",
    user: {
      id: updated._id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      phone: updated.phone,
      avatar: updated.avatar,
      isActive: updated.isActive
    }
  });
});
const changePassword = asyncHandler(async (req, res) => {
  const currentPassword = requireString(req.body?.currentPassword, "Current password", 1, 128);
  const newPassword = requireString(req.body?.newPassword, "New password", 6, 128);
  const user = await dbService.findUserByEmailWithPassword(req.user.email);
  if (!user) throw new ApiError(404, "User not found.");
  const matches = await bcrypt.compare(currentPassword, user.password);
  if (!matches) throw new ApiError(400, "Current password is incorrect.");
  const hashed = await bcrypt.hash(newPassword, 12);
  await dbService.updateUser(user._id, { password: hashed });
  res.json({ success: true, message: "Password updated successfully." });
});
export {
  changePassword,
  getAuthStatus,
  getCurrentUser,
  loginUser,
  logoutUser,
  registerStaff,
  setupFirstAdmin,
  updateProfile
};
