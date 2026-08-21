import { Router } from "express";
import {
  getUserInfo,
  login,
  signup,
  logout,
  updateProfile,
  addProfileImage,
  removeProfileImage,
  refreshToken,
  forgotPassword,
  resetPassword,
  verifyEmail,
  changePassword,
  getUserById,
  socketToken,
} from "../controllers/AuthController.js";
import { verifyToken } from "../middlewares/AuthMiddleware.js";
import { upload } from "../middlewares/upload.js";
import { authLimiter } from "../middlewares/rateLimit.js";

const authRoutes = Router();

authRoutes.post("/signup", authLimiter, signup);
authRoutes.post("/login", authLimiter, login);
authRoutes.post("/refresh", refreshToken);
authRoutes.post("/forgot-password", authLimiter, forgotPassword);
authRoutes.post("/reset-password", authLimiter, resetPassword);
authRoutes.post("/verify-email", verifyEmail);
authRoutes.post("/logout", verifyToken, logout);
authRoutes.get("/userinfo", verifyToken, getUserInfo);
authRoutes.get("/socket-token", verifyToken, socketToken);
authRoutes.get("/user/:id", verifyToken, getUserById);
authRoutes.post("/update-profile", verifyToken, updateProfile);
authRoutes.post("/change-password", verifyToken, changePassword);
authRoutes.post(
  "/add-profile-image",
  verifyToken,
  upload.single("profile-image"),
  addProfileImage
);
authRoutes.delete("/remove-profile-image", verifyToken, removeProfileImage);

export default authRoutes;
