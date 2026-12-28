import { dbService } from "../services/dbService.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import { requireString, sanitizeString, validateNumber } from "../utils/validators.js";
const listStockMovements = asyncHandler(async (req, res) => {
  const typeFilter = sanitizeString(req.query.type, 30);
  const search = sanitizeString(req.query.search, 100).toLowerCase();
  let movements = await dbService.listStockMovementsPopulated();
  if (typeFilter && typeFilter !== "all") {
    movements = movements.filter((m) => m.type === typeFilter);
  }
  if (search) {
    movements = movements.filter((m) => {
      const prod = m.product;
      return String(prod?.name || "").toLowerCase().includes(search) || String(prod?.sku || "").toLowerCase().includes(search) || String(m.reference || "").toLowerCase().includes(search) || String(m.reason || "").toLowerCase().includes(search);
    });
  }
  res.json({ success: true, data: movements });
});
const getStockAlerts = asyncHandler(async (_req, res) => {
  const products = await dbService.listProductsPopulated();
  const lowStock = products.filter(
    (p) => Number(p.currentStock) > 0 && Number(p.currentStock) <= Number(p.minStockLevel)
  );
  const outOfStock = products.filter((p) => Number(p.currentStock) === 0);
  res.json({ success: true, data: { lowStock, outOfStock } });
});
const adjustStock = asyncHandler(async (req, res) => {
  const productId = requireString(req.body?.product, "Product", 1, 64);
  const type = requireString(req.body?.type, "Movement type", 1, 20);
  if (!["STOCK_IN", "STOCK_OUT", "ADJUSTMENT"].includes(type)) {
    throw new ApiError(400, "Movement type must be STOCK_IN, STOCK_OUT, or ADJUSTMENT.");
  }
  if (req.user.role === "staff" && type === "ADJUSTMENT") {
    throw new ApiError(403, "Only administrators can perform manual stock adjustments.");
  }
  const quantity = validateNumber(req.body?.quantity, "Quantity", { integer: true });
  if (quantity === 0) {
    throw new ApiError(400, "Adjustment quantity cannot be zero.");
  }
  if ((type === "STOCK_IN" || type === "STOCK_OUT") && quantity < 0) {
    throw new ApiError(400, "Enter a positive quantity for Stock In or Stock Out.");
  }
  const reason = requireString(req.body?.reason, "Reason", 2, 300);
  const reference = sanitizeString(req.body?.reference, 100);
  const result = await dbService.adjustStock({
    productId,
    type,
    quantity,
    reason,
    reference,
    actorId: req.user.id
  });
  res.status(201).json({
    success: true,
    message: "Stock updated and recorded in movement ledger.",
    data: result
  });
});
export {
  adjustStock,
  getStockAlerts,
  listStockMovements
};
