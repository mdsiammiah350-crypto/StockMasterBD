import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import { env } from "../config/env.js";
import { ApiError } from "./apiError.js";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.resolve(__dirname, "..", "..", "uploads");
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
const ALLOWED_MIME = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif"
};
function verifyMagicBytes(buffer, mime) {
  if (buffer.length < 12) return false;
  if (mime === "image/jpeg") {
    return buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255;
  }
  if (mime === "image/png") {
    return buffer[0] === 137 && buffer[1] === 80 && buffer[2] === 78 && buffer[3] === 71;
  }
  if (mime === "image/gif") {
    const header = buffer.subarray(0, 6).toString("ascii");
    return header === "GIF87a" || header === "GIF89a";
  }
  if (mime === "image/webp") {
    return buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP";
  }
  return false;
}
const imageUploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    // 5 MB
    files: 1
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME[file.mimetype]) {
      cb(new ApiError(400, "Only JPEG, PNG, WebP, and GIF images are allowed."));
      return;
    }
    cb(null, true);
  }
});
async function uploadToCloudinary(buffer, mime) {
  const timestamp = Math.floor(Date.now() / 1e3).toString();
  const folder = "stockmasterbd";
  const signString = `folder=${folder}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`;
  const signature = crypto.createHash("sha1").update(signString).digest("hex");
  const form = new FormData();
  const base64 = `data:${mime};base64,${buffer.toString("base64")}`;
  form.append("file", base64);
  form.append("api_key", env.CLOUDINARY_API_KEY);
  form.append("timestamp", timestamp);
  form.append("folder", folder);
  form.append("signature", signature);
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(env.CLOUDINARY_CLOUD_NAME)}/image/upload`,
    { method: "POST", body: form }
  );
  if (!response.ok) {
    throw new ApiError(502, "Cloudinary image upload failed.");
  }
  const data = await response.json();
  if (!data.secure_url) {
    throw new ApiError(502, "Cloudinary did not return an image URL.");
  }
  return data.secure_url;
}
async function uploadToImgBB(buffer) {
  const form = new FormData();
  form.append("image", buffer.toString("base64"));
  const response = await fetch(
    `https://api.imgbb.com/1/upload?key=${encodeURIComponent(env.IMGBB_API_KEY)}`,
    { method: "POST", body: form }
  );
  if (!response.ok) {
    throw new ApiError(502, "ImgBB image upload failed.");
  }
  const data = await response.json();
  if (!data.data?.url) {
    throw new ApiError(502, "ImgBB did not return an image URL.");
  }
  return data.data.url;
}
async function processImageUpload(file) {
  const ext = ALLOWED_MIME[file.mimetype];
  if (!ext || !verifyMagicBytes(file.buffer, file.mimetype)) {
    throw new ApiError(400, "Invalid or corrupted image file.");
  }
  if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
    const url = await uploadToCloudinary(file.buffer, file.mimetype);
    return { url, provider: "cloudinary" };
  }
  if (env.IMGBB_API_KEY) {
    const url = await uploadToImgBB(file.buffer);
    return { url, provider: "imgbb" };
  }
  const filename = `${crypto.randomUUID()}${ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, filename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    throw new ApiError(400, "Invalid upload destination.");
  }
  await fs.promises.writeFile(targetPath, file.buffer);
  return { url: `/uploads/${filename}`, provider: "local" };
}
export {
  UPLOADS_DIR,
  imageUploadMiddleware,
  processImageUpload
};
