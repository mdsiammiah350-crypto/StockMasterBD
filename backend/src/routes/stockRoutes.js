import { Router } from "express";
import {
  adjustStock,
  getStockAlerts,
  listStockMovements
} from "../controllers/stockController.js";
import { authenticate, authorizeRoles } from "../middleware/auth.js";
const router = Router();
router.use(authenticate);
router.get("/movements", listStockMovements);
router.get("/alerts", getStockAlerts);
router.post("/adjust", authorizeRoles("admin", "staff"), adjustStock);
var stdin_default = router;
export {
  stdin_default as default
};
