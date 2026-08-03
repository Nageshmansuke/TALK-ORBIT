import { Router } from "express";
import {
  createChannel,
  getChannelMessages,
  getUserChannels,
  updateChannel,
  addMembers,
  removeMember,
  leaveChannel,
  promoteAdmin,
  demoteAdmin,
  banMember,
  muteMember,
  deleteChannel,
  joinByInvite,
  getChannelLogs,
  uploadChannelImage,
} from "../controllers/ChannelControllers.js";
import { verifyToken } from "../middlewares/AuthMiddleware.js";
import { upload } from "../middlewares/upload.js";

const channelRoutes = Router();

channelRoutes.post("/create-channel", verifyToken, createChannel);
channelRoutes.get("/get-user-channels", verifyToken, getUserChannels);
channelRoutes.get("/get-channel-messages/:channelId", verifyToken, getChannelMessages);
channelRoutes.patch("/:channelId", verifyToken, updateChannel);
channelRoutes.post("/:channelId/members", verifyToken, addMembers);
channelRoutes.delete("/:channelId/members/:memberId", verifyToken, removeMember);
channelRoutes.post("/:channelId/leave", verifyToken, leaveChannel);
channelRoutes.post("/:channelId/promote/:memberId", verifyToken, promoteAdmin);
channelRoutes.post("/:channelId/demote/:memberId", verifyToken, demoteAdmin);
channelRoutes.post("/:channelId/ban/:memberId", verifyToken, banMember);
channelRoutes.post("/:channelId/mute/:memberId", verifyToken, muteMember);
channelRoutes.delete("/:channelId", verifyToken, deleteChannel);
channelRoutes.post("/join", verifyToken, joinByInvite);
channelRoutes.get("/:channelId/logs", verifyToken, getChannelLogs);
channelRoutes.post(
  "/:channelId/image",
  verifyToken,
  upload.single("group-image"),
  uploadChannelImage
);

export default channelRoutes;
