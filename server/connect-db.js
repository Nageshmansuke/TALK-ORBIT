import mongoose from "mongoose";
import config from "./config/index.js";

let pending;

export async function connectDb() {
  if (mongoose.connection.readyState === 1) return;
  if (!config.databaseUrl) {
    throw new Error("DATABASE_URL is not set");
  }
  if (!pending) {
    pending = mongoose.connect(config.databaseUrl, {
      serverSelectionTimeoutMS: 8000,
    });
  }
  try {
    await pending;
  } catch (err) {
    pending = null;
    throw err;
  }
}

export async function ensureDb(req, res, next) {
  try {
    await connectDb();
    next();
  } catch (err) {
    console.error("DB connect failed:", err.message);
    res.status(503).json({
      success: false,
      message: "Database unavailable",
    });
  }
}
