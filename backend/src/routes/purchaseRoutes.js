import { Router } from "express";
import { createPurchase, listPurchases } from "../controllers/purchaseController.js";
import { authenticate, authorizeRoles } from "../middleware/auth.js";
const router = Router();
router.use(authenticate);
router.get("/", listPurchases);
router.post("/", authorizeRoles("admin", "staff"), createPurchase);
var stdin_default = router;
export {
  stdin_default as default
};
