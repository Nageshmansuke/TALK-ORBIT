import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import path from "path";
import fs from "fs";

import authRoutes from "./routes/AuthRoutes.js";
import contactsRoutes from "./routes/ContactRoutes.js";
import messagesRoutes from "./routes/MessagesRoute.js";
import channelRoutes from "./routes/ChannelRoutes.js";
import settingsRoutes from "./routes/SettingsRoutes.js";
import notificationRoutes from "./routes/NotificationRoutes.js";
import callRoutes from "./routes/CallRoutes.js";
import config from "./config/index.js";
import { globalLimiter } from "./middlewares/rateLimit.js";
import { errorHandler, notFound } from "./utils/errors.js";
import { connectDb, ensureDb } from "./connect-db.js";

dotenv.config();

[config.uploadRoot, `${config.uploadRoot}/profiles`, `${config.uploadRoot}/files`].forEach(
  (dir) => {
    try {
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    } catch (err) {
      console.warn(`Could not create ${dir}:`, err.message);
    }
  }
);

const allowedOrigins = new Set(
  [config.origin, "http://localhost:5173", "http://localhost:8080"]
    .filter(Boolean)
    .flatMap((value) => value.split(","))
    .map((value) => value.trim())
    .filter(Boolean)
);

const app = express();

app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false,
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.has(origin) || origin.endsWith(".vercel.app")) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  })
);

app.use(globalLimiter);
app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.use("/uploads/profiles", express.static(path.join(config.uploadRoot, "profiles")));
app.use("/uploads/files", express.static(path.join(config.uploadRoot, "files")));

app.get("/api/health", async (req, res) => {
  try {
    await connectDb();
    app.set("mongooseReady", true);
  } catch (err) {
    app.set("mongooseReady", false);
    console.error("Health DB check failed:", err.message);
  }

  res.json({
    success: true,
    status: "ok",
    time: new Date().toISOString(),
    db: Boolean(app.get("mongooseReady")),
  });
});

app.use(ensureDb);
app.use("/api/auth", authRoutes);
app.use("/api/contacts", contactsRoutes);
app.use("/api/messages", messagesRoutes);
app.use("/api/channel", channelRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/calls", callRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
