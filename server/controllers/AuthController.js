import crypto from "crypto";
import User from "../model/UserModel.js";
import {
  setAuthCookies,
  clearAuthCookies,
  sanitizeUser,
  createAccessToken,
  cookieOptions,
} from "../utils/auth.js";
import config from "../config/index.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import jwt from "jsonwebtoken";

export const signup = asyncHandler(async (req, res) => {
  const { email, password, username } = req.body;
  if (!email || !password) {
    throw new AppError("Email and Password Required", 400);
  }
  if (password.length < 6) {
    throw new AppError("Password must be at least 6 characters", 400);
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) throw new AppError("Email already registered", 409);

  if (username) {
    const taken = await User.findOne({ username: username.toLowerCase() });
    if (taken) throw new AppError("Username already taken", 409);
  }

  const verificationToken = crypto.randomBytes(32).toString("hex");
  const user = await User.create({
    email: email.toLowerCase(),
    password,
    username: username?.toLowerCase(),
    emailVerificationToken: verificationToken,
  });

  setAuthCookies(res, user.email, user.id);

  return res.status(201).json({
    success: true,
    user: sanitizeUser(user),
    verificationToken: config.isProd ? undefined : verificationToken,
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new AppError("Email and Password Required", 400);

  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user) throw new AppError("User not found", 404);

  const auth = await user.comparePassword(password);
  if (!auth) throw new AppError("Invalid Password", 400);

  user.isOnline = true;
  user.lastSeen = new Date();
  await user.save({ validateBeforeSave: false });

  setAuthCookies(res, user.email, user.id);

  return res.status(200).json({ success: true, user: sanitizeUser(user) });
});

export const refreshToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) throw new AppError("Refresh token missing", 401);

  let payload;
  try {
    payload = jwt.verify(token, config.jwtRefreshKey);
  } catch {
    throw new AppError("Invalid refresh token", 403);
  }

  if (payload.type !== "refresh") throw new AppError("Invalid token type", 403);

  const user = await User.findById(payload.userId);
  if (!user) throw new AppError("User not found", 404);

  res.cookie(
    "jwt",
    createAccessToken(user.email, user.id),
    cookieOptions(config.accessTokenMaxAge)
  );

  return res.status(200).json({ success: true, user: sanitizeUser(user) });
});

export const getUserInfo = asyncHandler(async (req, res) => {
  const userData = await User.findById(req.userId);
  if (!userData) throw new AppError("User with the given id not found.", 404);
  return res.status(200).json(sanitizeUser(userData));
});

export const socketToken = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    token: createAccessToken(req.userEmail, req.userId),
  });
});

export const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select(
    "-password -emailVerificationToken -passwordResetToken -friendRequests"
  );
  if (!user) throw new AppError("User not found", 404);

  const me = await User.findById(req.userId);
  const isBlocked =
    me?.blockedUsers?.some((id) => id.toString() === user.id) ||
    user.blockedUsers?.some((id) => id.toString() === me?.id);

  if (isBlocked) throw new AppError("User not available", 403);

  return res.status(200).json({ success: true, user: sanitizeUser(user) });
});

export const logout = asyncHandler(async (req, res) => {
  if (req.userId) {
    await User.findByIdAndUpdate(req.userId, {
      isOnline: false,
      lastSeen: new Date(),
    });
  }
  clearAuthCookies(res);
  return res.status(200).json({ success: true, message: "Logout successful" });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { firstName, lastName, color, bio, statusMessage, username, language } = req.body;

  if (!firstName || !lastName) {
    throw new AppError("Firstname and Last name is required.", 400);
  }

  if (username) {
    const taken = await User.findOne({
      username: username.toLowerCase(),
      _id: { $ne: req.userId },
    });
    if (taken) throw new AppError("Username already taken", 409);
  }

  const update = {
    firstName,
    lastName,
    color,
    profileSetup: true,
  };
  if (bio !== undefined) update.bio = bio;
  if (statusMessage !== undefined) update.statusMessage = statusMessage;
  if (username) update.username = username.toLowerCase();
  if (language && ["en", "hi", "mr"].includes(language)) update.language = language;

  const userData = await User.findByIdAndUpdate(req.userId, update, {
    new: true,
    runValidators: true,
  });

  return res.status(200).json(sanitizeUser(userData));
});

export const addProfileImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError("File is required.", 400);

  const fileName = req.file.path.replace(/\\/g, "/");
  const updatedUser = await User.findByIdAndUpdate(
    req.userId,
    { image: fileName },
    { new: true, runValidators: true }
  );

  return res.status(200).json({ image: updatedUser.image });
});

export const removeProfileImage = asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) throw new AppError("User not found.", 404);

  if (user.image) {
    try {
      const { unlinkSync } = await import("fs");
      unlinkSync(user.image);
    } catch {
      /* file may already be gone */
    }
  }

  await User.findByIdAndUpdate(req.userId, { image: null });
  return res.status(200).json({ message: "Profile image removed successfully." });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) throw new AppError("Email is required", 400);

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    return res.status(200).json({
      success: true,
      message: "If that email exists, a reset link has been generated.",
    });
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  user.passwordResetToken = crypto.createHash("sha256").update(resetToken).digest("hex");
  user.passwordResetExpires = Date.now() + 60 * 60 * 1000;
  await user.save({ validateBeforeSave: false });

  return res.status(200).json({
    success: true,
    message: "If that email exists, a reset link has been generated.",
    ...(config.isProd ? {} : { resetToken }),
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) throw new AppError("Token and password are required", 400);
  if (password.length < 6) throw new AppError("Password must be at least 6 characters", 400);

  const hashed = crypto.createHash("sha256").update(token).digest("hex");
  const user = await User.findOne({
    passwordResetToken: hashed,
    passwordResetExpires: { $gt: Date.now() },
  }).select("+password +passwordResetToken +passwordResetExpires");

  if (!user) throw new AppError("Token is invalid or has expired", 400);

  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  setAuthCookies(res, user.email, user.id);
  return res.status(200).json({ success: true, message: "Password reset successful", user: sanitizeUser(user) });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.body;
  if (!token) throw new AppError("Token is required", 400);

  const user = await User.findOne({ emailVerificationToken: token }).select(
    "+emailVerificationToken"
  );
  if (!user) throw new AppError("Invalid verification token", 400);

  user.emailVerified = true;
  user.emailVerificationToken = undefined;
  await user.save({ validateBeforeSave: false });

  return res.status(200).json({ success: true, message: "Email verified" });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    throw new AppError("Current and new password are required", 400);
  }
  if (newPassword.length < 6) throw new AppError("Password must be at least 6 characters", 400);

  const user = await User.findById(req.userId).select("+password");
  if (!user) throw new AppError("User not found", 404);

  const valid = await user.comparePassword(currentPassword);
  if (!valid) throw new AppError("Current password is incorrect", 400);

  user.password = newPassword;
  await user.save();

  return res.status(200).json({ success: true, message: "Password changed successfully" });
});
