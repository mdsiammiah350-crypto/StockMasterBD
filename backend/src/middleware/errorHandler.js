import multer from "multer";
import { ApiError } from "../utils/apiError.js";
function notFoundHandler(req, _res, next) {
  if (req.path.startsWith("/api/")) {
    next(new ApiError(404, `API endpoint not found: ${req.method} ${req.path}`));
    return;
  }
  next();
}
function errorHandler(err, _req, res, _next) {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...err.details ? { details: err.details } : {}
    });
    return;
  }
  if (err instanceof multer.MulterError) {
    const message = err.code === "LIMIT_FILE_SIZE" ? "Image size must be 5 MB or smaller." : "File upload failed.";
    res.status(400).json({ success: false, message });
    return;
  }
  if (typeof err === "object" && err !== null && "code" in err && err.code === 11e3) {
    const keyValue = err.keyValue || {};
    const field = Object.keys(keyValue)[0] || "field";
    res.status(409).json({
      success: false,
      message: `A record with this ${field} already exists.`
    });
    return;
  }
  if (typeof err === "object" && err !== null && "name" in err && err.name === "ValidationError") {
    res.status(400).json({
      success: false,
      message: err instanceof Error ? err.message : "Validation failed."
    });
    return;
  }
  console.error("[StockMasterBD Error]", err);
  res.status(500).json({
    success: false,
    message: "An unexpected server error occurred."
  });
}
export {
  errorHandler,
  notFoundHandler
};
