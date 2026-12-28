import { getDbMode } from "../config/db.js";
import { dbService } from "../services/dbService.js";
import { asyncHandler } from "../utils/apiError.js";
import { sanitizeString, validateNumber } from "../utils/validators.js";
const getSettings = asyncHandler(async (_req, res) => {
  const settings = await dbService.getSettings();
  res.json({
    success: true,
    data: {
      ...settings,
      dbMode: getDbMode()
    }
  });
});
const updateSettings = asyncHandler(async (req, res) => {
  const currencyCode = req.body?.currencyCode === "USD" ? "USD" : "BDT";
  const updated = await dbService.updateSettings({
    companyName: sanitizeString(req.body?.companyName, 100) || "StockMasterBD",
    currencyCode,
    defaultLowStockThreshold: validateNumber(
      req.body?.defaultLowStockThreshold ?? 8,
      "Default low stock threshold",
      { min: 0, max: 1e4, integer: true }
    ),
    companyEmail: sanitizeString(req.body?.companyEmail, 160),
    companyPhone: sanitizeString(req.body?.companyPhone, 40),
    companyAddress: sanitizeString(req.body?.companyAddress, 300),
    invoicePrefixSale: sanitizeString(req.body?.invoicePrefixSale, 12).toUpperCase() || "SAL",
    invoicePrefixPurchase: sanitizeString(req.body?.invoicePrefixPurchase, 12).toUpperCase() || "PUR",
    allowStaffRegistration: Boolean(req.body?.allowStaffRegistration)
  });
  res.json({
    success: true,
    message: "Workspace settings saved.",
    data: { ...updated, dbMode: getDbMode() }
  });
});
export {
  getSettings,
  updateSettings
};
