import { dbService } from "../services/dbService.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import {
  requireString,
  sanitizeImageUrl,
  sanitizeString,
  validateEmail
} from "../utils/validators.js";
const listSuppliers = asyncHandler(async (_req, res) => {
  const suppliers = await dbService.listSuppliers();
  res.json({ success: true, data: suppliers });
});
const getSupplierProducts = asyncHandler(async (req, res) => {
  const supplier = await dbService.getSupplierById(req.params.id);
  if (!supplier) throw new ApiError(404, "Supplier not found.");
  const products = await dbService.listProductsPopulated();
  const filtered = products.filter((p) => {
    const s = p.supplier;
    return s?._id === req.params.id;
  });
  res.json({ success: true, data: { supplier, products: filtered } });
});
const createSupplier = asyncHandler(async (req, res) => {
  const rawEmail = sanitizeString(req.body?.email, 180);
  const created = await dbService.createSupplier({
    name: requireString(req.body?.name, "Supplier name", 2, 120),
    companyName: requireString(req.body?.companyName, "Company name", 2, 160),
    phone: requireString(req.body?.phone, "Phone number", 5, 40),
    email: rawEmail ? validateEmail(rawEmail) : "",
    address: sanitizeString(req.body?.address, 400),
    image: sanitizeImageUrl(req.body?.image)
  });
  res.status(201).json({ success: true, message: "Supplier added.", data: created });
});
const updateSupplier = asyncHandler(async (req, res) => {
  const rawEmail = sanitizeString(req.body?.email, 180);
  const updated = await dbService.updateSupplier(req.params.id, {
    name: requireString(req.body?.name, "Supplier name", 2, 120),
    companyName: requireString(req.body?.companyName, "Company name", 2, 160),
    phone: requireString(req.body?.phone, "Phone number", 5, 40),
    email: rawEmail ? validateEmail(rawEmail) : "",
    address: sanitizeString(req.body?.address, 400),
    image: sanitizeImageUrl(req.body?.image)
  });
  res.json({ success: true, message: "Supplier updated.", data: updated });
});
const deleteSupplier = asyncHandler(async (req, res) => {
  await dbService.deleteSupplier(req.params.id);
  res.json({ success: true, message: "Supplier deleted." });
});
export {
  createSupplier,
  deleteSupplier,
  getSupplierProducts,
  listSuppliers,
  updateSupplier
};
