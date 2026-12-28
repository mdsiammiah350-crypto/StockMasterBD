import { generateReport } from "../services/reportService.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import { sanitizeCsvCell, sanitizeString } from "../utils/validators.js";
const VALID_TYPES = /* @__PURE__ */ new Set([
  "daily-sales",
  "weekly-sales",
  "monthly-sales",
  "purchases",
  "stock",
  "low-stock",
  "profit"
]);
const getReport = asyncHandler(async (req, res) => {
  const type = sanitizeString(req.query.type, 30) || "monthly-sales";
  if (!VALID_TYPES.has(type)) {
    throw new ApiError(400, "Invalid report type.");
  }
  const startDate = sanitizeString(req.query.startDate, 20);
  const endDate = sanitizeString(req.query.endDate, 20);
  const search = sanitizeString(req.query.search, 100);
  const report = await generateReport(type, startDate, endDate, search);
  res.json({ success: true, data: report });
});
const exportReportCsv = asyncHandler(async (req, res) => {
  const type = sanitizeString(req.query.type, 30) || "monthly-sales";
  if (!VALID_TYPES.has(type)) {
    throw new ApiError(400, "Invalid report type.");
  }
  const startDate = sanitizeString(req.query.startDate, 20);
  const endDate = sanitizeString(req.query.endDate, 20);
  const search = sanitizeString(req.query.search, 100);
  const report = await generateReport(type, startDate, endDate, search);
  const rows = report.rows;
  const headers = rows.length > 0 ? Object.keys(rows[0]) : ["no_data"];
  const lines = [
    headers.map(sanitizeCsvCell).join(","),
    ...rows.map((r) => headers.map((h) => sanitizeCsvCell(r[h])).join(","))
  ];
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="stockmasterbd-${type}-report.csv"`
  );
  res.send(lines.join("\r\n"));
});
export {
  exportReportCsv,
  getReport
};
