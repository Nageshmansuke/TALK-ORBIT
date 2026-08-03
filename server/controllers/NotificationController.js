import Notification from "../model/NotificationModel.js";
import { AppError, asyncHandler } from "../utils/errors.js";

export const getNotifications = asyncHandler(async (req, res) => {
  const { limit = 50, unreadOnly } = req.query;
  const filter = { recipient: req.userId };
  if (unreadOnly === "true") filter.read = false;

  const notifications = await Notification.find(filter)
    .sort({ createdAt: -1 })
    .limit(Math.min(Number(limit), 100))
    .populate("sender", "firstName lastName image color username");

  const unreadCount = await Notification.countDocuments({
    recipient: req.userId,
    read: false,
  });

  return res.status(200).json({ success: true, notifications, unreadCount });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const notification = await Notification.findOneAndUpdate(
    { _id: id, recipient: req.userId },
    { read: true },
    { new: true }
  );
  if (!notification) throw new AppError("Notification not found", 404);
  return res.status(200).json({ success: true, notification });
});

export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipient: req.userId, read: false },
    { read: true }
  );
  return res.status(200).json({ success: true });
});

export const deleteNotification = asyncHandler(async (req, res) => {
  await Notification.deleteOne({ _id: req.params.id, recipient: req.userId });
  return res.status(200).json({ success: true });
});
