import { buildDashboardSummary } from "../services/reportService.js";
import { asyncHandler } from "../utils/apiError.js";
const getDashboardSummary = asyncHandler(async (_req, res) => {
  const summary = await buildDashboardSummary();
  res.json({ success: true, data: summary });
});
export {
  getDashboardSummary
};
