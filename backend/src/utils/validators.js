import { ApiError } from "./apiError.js";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function sanitizeString(value, maxLength = 500) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}
function requireString(value, fieldName, min = 1, max = 300) {
  const s = sanitizeString(value, max);
  if (s.length < min) {
    throw new ApiError(400, `${fieldName} is required (minimum ${min} characters).`);
  }
  return s;
}
function validateEmail(value) {
  const email = sanitizeString(value, 180).toLowerCase();
  if (!EMAIL_REGEX.test(email)) {
    throw new ApiError(400, "Please provide a valid email address.");
  }
  return email;
}
function validateNumber(value, fieldName, opts = {}) {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    throw new ApiError(400, `${fieldName} must be a valid number.`);
  }
  if (opts.integer && !Number.isInteger(num)) {
    throw new ApiError(400, `${fieldName} must be a whole number.`);
  }
  if (opts.min !== void 0 && num < opts.min) {
    throw new ApiError(400, `${fieldName} must be at least ${opts.min}.`);
  }
  if (opts.max !== void 0 && num > opts.max) {
    throw new ApiError(400, `${fieldName} must not exceed ${opts.max}.`);
  }
  return num;
}
function sanitizeImageUrl(value) {
  if (typeof value !== "string") return "";
  const url = value.trim();
  if (!url) return "";
  if (url.startsWith("/uploads/") || url.startsWith("/src/assets/images/")) {
    if (url.includes("..") || url.includes("\\")) {
      throw new ApiError(400, "Invalid image path.");
    }
    return url;
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new ApiError(400, "Image URL must use http or https.");
    }
    return parsed.toString();
  } catch {
    throw new ApiError(400, "Please provide a valid image URL.");
  }
}
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function sanitizeCsvCell(value) {
  const str = String(value ?? "");
  const escaped = str.replace(/"/g, '""');
  const needsPrefix = /^[=+\-@\t\r]/.test(escaped);
  return `"${needsPrefix ? "'" : ""}${escaped}"`;
}
export {
  escapeRegex,
  isPlainObject,
  requireString,
  sanitizeCsvCell,
  sanitizeImageUrl,
  sanitizeString,
  validateEmail,
  validateNumber
};
