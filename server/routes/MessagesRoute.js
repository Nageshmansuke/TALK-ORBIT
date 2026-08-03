import { Router } from "express";
import {
  getMessages,
  uploadFile,
  editMessage,
  deleteMessage,
  reactToMessage,
  pinMessage,
  starMessage,
  markAsRead,
  clearChat,
  reportMessage,
  searchMessages,
} from "../controllers/MessagesController.js";
import { verifyToken } from "../middlewares/AuthMiddleware.js";
import { upload } from "../middlewares/upload.js";
import { uploadLimiter } from "../middlewares/rateLimit.js";

const messagesRoutes = Router();

messagesRoutes.post("/get-messages", verifyToken, getMessages);
messagesRoutes.get("/search", verifyToken, searchMessages);
messagesRoutes.post("/upload-file", verifyToken, uploadLimiter, upload.single("file"), uploadFile);
messagesRoutes.patch("/edit", verifyToken, editMessage);
messagesRoutes.post("/delete", verifyToken, deleteMessage);
messagesRoutes.post("/react", verifyToken, reactToMessage);
messagesRoutes.post("/pin", verifyToken, pinMessage);
messagesRoutes.post("/star", verifyToken, starMessage);
messagesRoutes.post("/read", verifyToken, markAsRead);
messagesRoutes.post("/clear", verifyToken, clearChat);
messagesRoutes.post("/report", verifyToken, reportMessage);

export default messagesRoutes;
