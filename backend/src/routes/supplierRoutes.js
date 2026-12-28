import { Router } from "express";
import {
  createSupplier,
  deleteSupplier,
  getSupplierProducts,
  listSuppliers,
  updateSupplier
} from "../controllers/supplierController.js";
import { authenticate, authorizeRoles } from "../middleware/auth.js";
const router = Router();
router.use(authenticate);
router.get("/", listSuppliers);
router.get("/:id/products", getSupplierProducts);
router.post("/", authorizeRoles("admin"), createSupplier);
router.put("/:id", authorizeRoles("admin"), updateSupplier);
router.delete("/:id", authorizeRoles("admin"), deleteSupplier);
var stdin_default = router;
export {
  stdin_default as default
};
