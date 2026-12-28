import { Router } from "express";
import { exportReportCsv, getReport } from "../controllers/reportController.js";
import { authenticate, authorizeRoles } from "../middleware/auth.js";
const router = Router();
router.use(authenticate, authorizeRoles("admin", "staff"));
router.get("/", getReport);
router.get("/export/csv", exportReportCsv);
var stdin_default = router;
export {
  stdin_default as default
};
