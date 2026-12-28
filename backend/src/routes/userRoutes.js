import { Router } from "express";
import {
  createUser,
  deleteUser,
  listUsers,
  patchUserStatus,
  updateUser
} from "../controllers/userController.js";
import { authenticate, authorizeRoles } from "../middleware/auth.js";
const router = Router();
router.use(authenticate, authorizeRoles("admin"));
router.get("/", listUsers);
router.post("/", createUser);
router.put("/:id", updateUser);
router.patch("/:id/status", patchUserStatus);
router.delete("/:id", deleteUser);
var stdin_default = router;
export {
  stdin_default as default
};
