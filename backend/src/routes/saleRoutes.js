import { Router } from "express";
import { createSale, listSales } from "../controllers/saleController.js";
import { authenticate, authorizeRoles } from "../middleware/auth.js";
const router = Router();
router.use(authenticate);
router.get("/", listSales);
router.post("/", authorizeRoles("admin", "staff"), createSale);
var stdin_default = router;
export {
  stdin_default as default
};
