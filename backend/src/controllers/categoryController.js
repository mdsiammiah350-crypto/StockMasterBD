import { dbService } from "../services/dbService.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import { requireString, sanitizeImageUrl, sanitizeString } from "../utils/validators.js";
const listCategories = asyncHandler(async (_req, res) => {
  const categories = await dbService.listCategories();
  res.json({ success: true, data: categories });
});
const getCategoryProducts = asyncHandler(async (req, res) => {
  const cat = await dbService.getCategoryById(req.params.id);
  if (!cat) throw new ApiError(404, "Category not found.");
  const products = await dbService.listProductsPopulated();
  const filtered = products.filter((p) => {
    const c = p.category;
    return c?._id === req.params.id;
  });
  res.json({ success: true, data: { category: cat, products: filtered } });
});
const createCategory = asyncHandler(async (req, res) => {
  const created = await dbService.createCategory({
    name: requireString(req.body?.name, "Category name", 2, 100),
    description: sanitizeString(req.body?.description, 500),
    image: sanitizeImageUrl(req.body?.image)
  });
  res.status(201).json({ success: true, message: "Category created.", data: created });
});
const updateCategory = asyncHandler(async (req, res) => {
  const updated = await dbService.updateCategory(req.params.id, {
    name: requireString(req.body?.name, "Category name", 2, 100),
    description: sanitizeString(req.body?.description, 500),
    image: sanitizeImageUrl(req.body?.image)
  });
  res.json({ success: true, message: "Category updated.", data: updated });
});
const deleteCategory = asyncHandler(async (req, res) => {
  await dbService.deleteCategory(req.params.id);
  res.json({ success: true, message: "Category deleted." });
});
export {
  createCategory,
  deleteCategory,
  getCategoryProducts,
  listCategories,
  updateCategory
};
