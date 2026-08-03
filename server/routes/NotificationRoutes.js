import { Router } from "express";
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} from "../controllers/NotificationController.js";
import { verifyToken } from "../middlewares/AuthMiddleware.js";

const notificationRoutes = Router();
notificationRoutes.get("/", verifyToken, getNotifications);
notificationRoutes.patch("/read-all", verifyToken, markAllNotificationsRead);
notificationRoutes.patch("/:id/read", verifyToken, markNotificationRead);
notificationRoutes.delete("/:id", verifyToken, deleteNotification);

export default notificationRoutes;
