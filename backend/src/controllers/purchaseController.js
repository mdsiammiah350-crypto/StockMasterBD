import { dbService } from "../services/dbService.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import { requireString, sanitizeString, validateNumber } from "../utils/validators.js";
const listPurchases = asyncHandler(async (_req, res) => {
  const purchases = await dbService.listPurchasesPopulated();
  res.json({ success: true, data: purchases });
});
const createPurchase = asyncHandler(async (req, res) => {
  const supplierId = requireString(req.body?.supplier, "Supplier", 1, 64);
  const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
  if (rawItems.length === 0) {
    throw new ApiError(400, "Please add at least one product to the purchase order.");
  }
  const items = rawItems.map((entry) => ({
    productId: requireString(entry?.product, "Product", 1, 64),
    quantity: validateNumber(entry?.quantity, "Quantity", { min: 1, integer: true }),
    purchasePrice: validateNumber(entry?.purchasePrice, "Purchase price", { min: 0 })
  }));
  const rawDate = sanitizeString(req.body?.purchaseDate, 40);
  const purchaseDate = rawDate && !Number.isNaN(new Date(rawDate).getTime()) ? new Date(rawDate).toISOString() : (/* @__PURE__ */ new Date()).toISOString();
  const created = await dbService.createPurchase({
    supplierId,
    items,
    purchaseDate,
    invoiceNumber: sanitizeString(req.body?.invoiceNumber, 60),
    notes: sanitizeString(req.body?.notes, 500),
    actorId: req.user.id
  });
  res.status(201).json({
    success: true,
    message: "Purchase recorded and stock increased.",
    data: created
  });
});
export {
  createPurchase,
  listPurchases
};
