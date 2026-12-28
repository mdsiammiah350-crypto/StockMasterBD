import { Router } from "express";
import { getSettings, updateSettings } from "../controllers/settingsController.js";
import { authenticate, authorizeRoles } from "../middleware/auth.js";
const router = Router();
router.use(authenticate);
router.get("/", getSettings);
router.put("/", authorizeRoles("admin"), updateSettings);
var stdin_default = router;
export {
  stdin_default as default
};
