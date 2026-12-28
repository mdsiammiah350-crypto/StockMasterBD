import cors from "cors";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { connectDatabase } from "./config/db.js";
import { env, getAllowedOrigins } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { apiRateLimiter } from "./middleware/rateLimiter.js";
import authRoutes from "./routes/authRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import purchaseRoutes from "./routes/purchaseRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import saleRoutes from "./routes/saleRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import stockRoutes from "./routes/stockRoutes.js";
import supplierRoutes from "./routes/supplierRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import { ensureSeededIfMongo } from "./services/dbService.js";
import { UPLOADS_DIR } from "./utils/imageUpload.js";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..", "..");
async function startServer() {
  const dbMode = await connectDatabase();
  await ensureSeededIfMongo();
  const app = express();
  app.set("trust proxy", 1);
  app.disable("x-powered-by");
  const allowedOrigins = getAllowedOrigins();
  app.use(
    cors({
      credentials: true,
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        const normalized = origin.replace(/\/$/, "");
        if (allowedOrigins.includes(normalized)) {
          callback(null, true);
          return;
        }
        try {
          const parsed = new URL(normalized);
          if (parsed.hostname.endsWith(".run.app") || parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") {
            callback(null, true);
            return;
          }
        } catch {
        }
        callback(null, false);
      }
    })
  );
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true, limit: "2mb" }));
  app.use(
    "/uploads",
    express.static(UPLOADS_DIR, {
      dotfiles: "ignore",
      index: false,
      setHeaders: (res) => {
        res.setHeader("X-Content-Type-Options", "nosniff");
      }
    })
  );
  app.use(
    "/src/assets",
    express.static(path.resolve(ROOT_DIR, "frontend", "src", "assets"), {
      dotfiles: "ignore",
      index: false
    })
  );
  app.use("/api", apiRateLimiter);
  app.get("/api/health", (_req, res) => {
    res.json({ success: true, app: "StockMasterBD", dbMode });
  });
  app.use("/api/auth", authRoutes);
  app.use("/api/dashboard", dashboardRoutes);
  app.use("/api/products", productRoutes);
  app.use("/api/categories", categoryRoutes);
  app.use("/api/suppliers", supplierRoutes);
  app.use("/api/purchases", purchaseRoutes);
  app.use("/api/sales", saleRoutes);
  app.use("/api/stock", stockRoutes);
  app.use("/api/reports", reportRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/upload", uploadRoutes);
  app.use("/api/settings", settingsRoutes);
  app.use(notFoundHandler);
  const distPath = path.resolve(ROOT_DIR, "dist");
  const isProduction = env.NODE_ENV === "production" && fs.existsSync(distPath);
  if (isProduction) {
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  } else {
    let viteLoaded = false;
    const rootViteConfig = path.resolve(ROOT_DIR, "vite.config.js");
    if (fs.existsSync(rootViteConfig)) {
      try {
        const { createServer: createViteServer } = await import("vite");
        const vite = await createViteServer({
          configFile: rootViteConfig,
          server: { middlewareMode: true },
          appType: "spa"
        });
        app.use(vite.middlewares);
        viteLoaded = true;
      } catch (err) {
        if (err && (err.code === "ERR_MODULE_NOT_FOUND" || err.code === "MODULE_NOT_FOUND")) {
          console.log("[StockMasterBD] Running in API-only mode (Vite not installed in backend).");
        } else {
          throw err;
        }
      }
    }
    if (!viteLoaded) {
      app.get("/", (_req, res) => {
        res.json({
          success: true,
          app: "StockMasterBD API",
          dbMode,
          health: "/api/health"
        });
      });
    }
  }
  app.use(errorHandler);
  app.listen(env.PORT, "0.0.0.0", () => {
    console.log(`[StockMasterBD] Server listening on http://localhost:${env.PORT} (${dbMode})`);
  });
}
startServer().catch((err) => {
  console.error("[StockMasterBD] Fatal startup error:", err);
  process.exit(1);
});
export {
  startServer
};
