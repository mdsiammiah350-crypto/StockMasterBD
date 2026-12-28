import mongoose from "mongoose";
import { env } from "./env.js";
let mongoConnected = false;
async function connectDatabase() {
  if (!env.MONGODB_URI) {
    mongoConnected = false;
    return "local";
  }
  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5e3
    });
    mongoConnected = true;
    console.log("[StockMasterBD] Connected to MongoDB via Mongoose");
    return "mongodb";
  } catch (err) {
    console.warn(
      "[StockMasterBD] Could not connect to MONGODB_URI, using persistent local store:",
      err instanceof Error ? err.message : "Connection failed"
    );
    mongoConnected = false;
    return "local";
  }
}
function isMongoConnected() {
  return mongoConnected && mongoose.connection.readyState === 1;
}
function getDbMode() {
  return isMongoConnected() ? "mongodb" : "local";
}
export {
  connectDatabase,
  getDbMode,
  isMongoConnected
};
