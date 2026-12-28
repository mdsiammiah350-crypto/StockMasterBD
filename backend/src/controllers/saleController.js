import { dbService } from "../services/dbService.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import { requireString, sanitizeString, validateNumber } from "../utils/validators.js";
const listSales = asyncHandler(async (_req, res) => {
  const sales = await dbService.listSalesPopulated();
  res.json({ success: true, data: sales });
});
const createSale = asyncHandler(async (req, res) => {
  const customerName = requireString(req.body?.customerName, "Customer name", 2, 140);
  const customerPhone = sanitizeString(req.body?.customerPhone, 40);
  const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
  if (rawItems.length === 0) {
    throw new ApiError(400, "Please add at least one product to the sale invoice.");
  }
  const items = rawItems.map((entry) => ({
    productId: requireString(entry?.product, "Product", 1, 64),
    quantity: validateNumber(entry?.quantity, "Quantity", { min: 1, integer: true }),
    sellingPrice: entry?.sellingPrice !== void 0 && entry?.sellingPrice !== "" ? validateNumber(entry.sellingPrice, "Selling price", { min: 0 }) : void 0
  }));
  const rawDate = sanitizeString(req.body?.saleDate, 40);
  const saleDate = rawDate && !Number.isNaN(new Date(rawDate).getTime()) ? new Date(rawDate).toISOString() : (/* @__PURE__ */ new Date()).toISOString();
  const created = await dbService.createSale({
    customerName,
    customerPhone,
    items,
    saleDate,
    invoiceNumber: sanitizeString(req.body?.invoiceNumber, 60),
    notes: sanitizeString(req.body?.notes, 500),
    actorId: req.user.id
  });
  res.status(201).json({
    success: true,
    message: "Sale completed and stock updated.",
    data: created
  });
});
export {
  createSale,
  listSales
};
