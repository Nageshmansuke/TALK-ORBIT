import User from "../model/UserModel.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { sanitizeUser } from "../utils/auth.js";

export const getSettings = asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) throw new AppError("User not found", 404);
  return res.status(200).json({
    success: true,
    settings: user.settings,
    privacy: user.privacy,
    language: user.language,
  });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const { settings, privacy, language } = req.body;
  const user = await User.findById(req.userId);
  if (!user) throw new AppError("User not found", 404);

  if (settings) {
    user.settings = {
      ...user.settings.toObject?.() || user.settings,
      ...settings,
      notifications: {
        ...(user.settings?.notifications?.toObject?.() || user.settings?.notifications || {}),
        ...(settings.notifications || {}),
      },
    };
  }
  if (privacy) {
    user.privacy = { ...(user.privacy.toObject?.() || user.privacy), ...privacy };
  }
  if (language && ["en", "hi", "mr"].includes(language)) {
    user.language = language;
  }

  await user.save({ validateBeforeSave: false });
  return res.status(200).json({
    success: true,
    user: sanitizeUser(user),
  });
});
