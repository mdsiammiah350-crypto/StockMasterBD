import { Router } from "express";
import {
  createCategory,
  deleteCategory,
  getCategoryProducts,
  listCategories,
  updateCategory
} from "../controllers/categoryController.js";
import { authenticate, authorizeRoles } from "../middleware/auth.js";
const router = Router();
router.use(authenticate);
router.get("/", listCategories);
router.get("/:id/products", getCategoryProducts);
router.post("/", authorizeRoles("admin"), createCategory);
router.put("/:id", authorizeRoles("admin"), updateCategory);
router.delete("/:id", authorizeRoles("admin"), deleteCategory);
var stdin_default = router;
export {
  stdin_default as default
};
