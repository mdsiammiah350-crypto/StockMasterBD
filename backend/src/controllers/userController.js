import bcrypt from "bcryptjs";
import { dbService } from "../services/dbService.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import { requireString, sanitizeString, validateEmail } from "../utils/validators.js";
const listUsers = asyncHandler(async (_req, res) => {
  const users = await dbService.listUsers();
  res.json({ success: true, data: users });
});
const createUser = asyncHandler(async (req, res) => {
  const name = requireString(req.body?.name, "Full name", 2, 120);
  const email = validateEmail(req.body?.email);
  const password = requireString(req.body?.password, "Password", 6, 128);
  const phone = sanitizeString(req.body?.phone, 40);
  const role = req.body?.role === "admin" ? "admin" : "staff";
  const hashed = await bcrypt.hash(password, 12);
  const created = await dbService.createUser({
    name,
    email,
    password: hashed,
    role,
    phone
  });
  res.status(201).json({
    success: true,
    message: `${role === "admin" ? "Admin" : "Staff"} account created.`,
    data: created
  });
});
const updateUser = asyncHandler(async (req, res) => {
  const targetId = req.params.id;
  const updates = {};
  if (req.body?.name !== void 0) {
    updates.name = requireString(req.body.name, "Full name", 2, 120);
  }
  if (req.body?.phone !== void 0) {
    updates.phone = sanitizeString(req.body.phone, 40);
  }
  if (req.body?.role !== void 0) {
    const role = req.body.role === "admin" ? "admin" : "staff";
    if (targetId === req.user.id && role !== "admin") {
      throw new ApiError(400, "You cannot remove administrator access from your own account.");
    }
    updates.role = role;
  }
  if (req.body?.isActive !== void 0) {
    if (targetId === req.user.id && req.body.isActive === false) {
      throw new ApiError(400, "You cannot deactivate your own account.");
    }
    updates.isActive = Boolean(req.body.isActive);
  }
  const updated = await dbService.updateUser(targetId, updates);
  res.json({ success: true, message: "User updated.", data: updated });
});
const patchUserStatus = asyncHandler(async (req, res) => {
  const targetId = req.params.id;
  if (targetId === req.user.id && req.body?.isActive === false) {
    throw new ApiError(400, "You cannot deactivate your own account.");
  }
  const updated = await dbService.updateUser(targetId, {
    isActive: Boolean(req.body?.isActive)
  });
  res.json({
    success: true,
    message: updated.isActive ? "User activated." : "User deactivated.",
    data: updated
  });
});
const deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === req.user.id) {
    throw new ApiError(400, "You cannot delete your own account.");
  }
  await dbService.deleteUser(req.params.id);
  res.json({ success: true, message: "User deleted." });
});
export {
  createUser,
  deleteUser,
  listUsers,
  patchUserStatus,
  updateUser
};
