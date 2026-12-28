import { dbService } from "../services/dbService.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import {
  requireString,
  sanitizeImageUrl,
  sanitizeString,
  validateNumber
} from "../utils/validators.js";
const listProducts = asyncHandler(async (req, res) => {
  const search = sanitizeString(req.query.search, 100).toLowerCase();
  const categoryId = sanitizeString(req.query.category, 64);
  const stockStatus = sanitizeString(req.query.stockStatus, 30);
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
  let products = await dbService.listProductsPopulated();
  if (search) {
    products = products.filter((p) => {
      const name = String(p.name || "").toLowerCase();
      const sku = String(p.sku || "").toLowerCase();
      const barcode = String(p.barcode || "").toLowerCase();
      return name.includes(search) || sku.includes(search) || barcode.includes(search);
    });
  }
  if (categoryId && categoryId !== "all") {
    products = products.filter((p) => {
      const cat = p.category;
      const cid = typeof cat === "object" && cat ? cat._id : String(cat || "");
      return cid === categoryId;
    });
  }
  if (stockStatus === "in-stock") {
    products = products.filter((p) => Number(p.currentStock) > Number(p.minStockLevel));
  } else if (stockStatus === "low-stock") {
    products = products.filter(
      (p) => Number(p.currentStock) > 0 && Number(p.currentStock) <= Number(p.minStockLevel)
    );
  } else if (stockStatus === "out-of-stock") {
    products = products.filter((p) => Number(p.currentStock) === 0);
  }
  const total = products.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  const items = products.slice(start, start + limit);
  res.json({
    success: true,
    data: items,
    pagination: { page: safePage, limit, total, totalPages }
  });
});
const getProductById = asyncHandler(async (req, res) => {
  const product = await dbService.getProductByIdPopulated(req.params.id);
  if (!product) throw new ApiError(404, "Product not found.");
  res.json({ success: true, data: product });
});
const createProduct = asyncHandler(async (req, res) => {
  const payload = {
    name: requireString(req.body?.name, "Product name", 2, 180),
    sku: requireString(req.body?.sku, "SKU", 2, 60).toUpperCase(),
    barcode: sanitizeString(req.body?.barcode, 80),
    category: requireString(req.body?.category, "Category", 1, 64),
    supplier: requireString(req.body?.supplier, "Supplier", 1, 64),
    image: sanitizeImageUrl(req.body?.image),
    purchasePrice: validateNumber(req.body?.purchasePrice, "Purchase price", { min: 0 }),
    sellingPrice: validateNumber(req.body?.sellingPrice, "Selling price", { min: 0 }),
    currentStock: validateNumber(req.body?.currentStock ?? 0, "Current stock", {
      min: 0,
      integer: true
    }),
    minStockLevel: validateNumber(req.body?.minStockLevel ?? 5, "Minimum stock level", {
      min: 0,
      integer: true
    }),
    description: sanitizeString(req.body?.description, 1e3),
    unit: sanitizeString(req.body?.unit, 20) || "pcs"
  };
  const created = await dbService.createProduct(payload, req.user.id);
  res.status(201).json({
    success: true,
    message: "Product added successfully.",
    data: created
  });
});
const updateProduct = asyncHandler(async (req, res) => {
  const payload = {
    name: requireString(req.body?.name, "Product name", 2, 180),
    sku: requireString(req.body?.sku, "SKU", 2, 60).toUpperCase(),
    barcode: sanitizeString(req.body?.barcode, 80),
    category: requireString(req.body?.category, "Category", 1, 64),
    supplier: requireString(req.body?.supplier, "Supplier", 1, 64),
    image: sanitizeImageUrl(req.body?.image),
    purchasePrice: validateNumber(req.body?.purchasePrice, "Purchase price", { min: 0 }),
    sellingPrice: validateNumber(req.body?.sellingPrice, "Selling price", { min: 0 }),
    currentStock: validateNumber(req.body?.currentStock ?? 0, "Current stock", {
      min: 0,
      integer: true
    }),
    minStockLevel: validateNumber(req.body?.minStockLevel ?? 5, "Minimum stock level", {
      min: 0,
      integer: true
    }),
    description: sanitizeString(req.body?.description, 1e3),
    unit: sanitizeString(req.body?.unit, 20) || "pcs"
  };
  const updated = await dbService.updateProduct(req.params.id, payload, req.user.id);
  res.json({
    success: true,
    message: "Product updated successfully.",
    data: updated
  });
});
const deleteProduct = asyncHandler(async (req, res) => {
  await dbService.deleteProduct(req.params.id);
  res.json({ success: true, message: "Product deleted successfully." });
});
export {
  createProduct,
  deleteProduct,
  getProductById,
  listProducts,
  updateProduct
};
