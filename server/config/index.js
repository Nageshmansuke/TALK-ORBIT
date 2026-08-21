import dotenv from "dotenv";
dotenv.config();

const isVercel = Boolean(process.env.VERCEL);

export const config = {
  port: process.env.PORT || 8747,
  databaseUrl: process.env.DATABASE_URL || process.env.DATABSE_URL,
  jwtKey: process.env.JWT_KEY,
  jwtRefreshKey: process.env.JWT_REFRESH_KEY || `${process.env.JWT_KEY}_refresh`,
  origin: process.env.ORIGIN || "http://localhost:5173",
  nodeEnv: process.env.NODE_ENV || "development",
  isProd: process.env.NODE_ENV === "production" || isVercel,
  isVercel,
  uploadRoot: isVercel ? "/tmp/uploads" : "uploads",
  accessTokenTtl: "3d",
  refreshTokenTtl: "30d",
  accessTokenMaxAge: 3 * 24 * 60 * 60 * 1000,
  refreshTokenMaxAge: 30 * 24 * 60 * 60 * 1000,
  maxFileSize: 25 * 1024 * 1024,
  allowedImageMimes: ["image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml"],
  allowedFileMimes: [
    "image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml",
    "video/mp4", "video/webm", "audio/mpeg", "audio/wav", "audio/webm", "audio/ogg",
    "application/pdf", "application/zip", "application/x-zip-compressed",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
  ],
};

export default config;
