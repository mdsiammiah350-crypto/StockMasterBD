import crypto from "crypto";
import dotenv from "dotenv";
dotenv.config();
const runtimeJwtSecret = crypto.randomBytes(32).toString("hex");
const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT) || 3e3,
  MONGODB_URI: (process.env.MONGODB_URI || "").trim(),
  JWT_SECRET: (process.env.JWT_SECRET || "").trim() || runtimeJwtSecret,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  APP_URL: (process.env.APP_URL || "").trim(),
  CLIENT_URL: (process.env.CLIENT_URL || "").trim(),
  CLOUDINARY_CLOUD_NAME: (process.env.CLOUDINARY_CLOUD_NAME || "").trim(),
  CLOUDINARY_API_KEY: (process.env.CLOUDINARY_API_KEY || "").trim(),
  CLOUDINARY_API_SECRET: (process.env.CLOUDINARY_API_SECRET || "").trim(),
  IMGBB_API_KEY: (process.env.IMGBB_API_KEY || "").trim()
};
function getAllowedOrigins() {
  const origins = /* @__PURE__ */ new Set([
    "http://localhost:3000",
    "http://localhost:5173",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173"
  ]);
  if (env.APP_URL) {
    origins.add(env.APP_URL.replace(/\/$/, ""));
  }
  if (env.CLIENT_URL) {
    for (const item of env.CLIENT_URL.split(",")) {
      const trimmed = item.trim().replace(/\/$/, "");
      if (trimmed) origins.add(trimmed);
    }
  }
  return Array.from(origins);
}
export {
  env,
  getAllowedOrigins
};
