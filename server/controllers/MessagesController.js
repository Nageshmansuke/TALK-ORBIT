import Message from "../model/MessagesModel.js";
import User from "../model/UserModel.js";
import Report from "../model/ReportModel.js";
import Channel from "../model/ChannelModel.js";
import path from "path";
import { AppError, asyncHandler } from "../utils/errors.js";

const canAccessDirectMessage = (message, userId) => {
  const senderId = message.sender?.toString?.() || message.sender?.toString?.();
  const recipientId = message.recipient?.toString?.() || message.recipient?.toString?.();
  return senderId === userId || recipientId === userId;
};

const canAccessChannelMessage = async (message, userId) => {
  if (!message.channelId) return false;
  const channel = await Channel.findById(message.channelId).select("members admins admin bannedMembers");
  if (!channel) return false;
  if (channel.bannedMembers?.some((id) => id.toString() === userId)) return false;
  return channel.isMember(userId);
};

const canAccessMessage = async (message, userId) => {
  if (!message) return false;
  if (message.channelId) return canAccessChannelMessage(message, userId);
  return canAccessDirectMessage(message, userId);
};

export const getMessages = asyncHandler(async (req, res) => {
  const user1 = req.userId;
  const user2 = req.body.id;
  const { before, limit = 50 } = req.body;

  if (!user1 || !user2) throw new AppError("Both user IDs are required.", 400);

  const me = await User.findById(user1);
  if (me?.blockedUsers?.some((id) => id.toString() === user2)) {
    throw new AppError("Cannot load messages with blocked user", 403);
  }
  const other = await User.findById(user2);
  if (other?.blockedUsers?.some((id) => id.toString() === user1)) {
    throw new AppError("Cannot load messages with blocked user", 403);
  }

  const query = {
    $or: [
      { sender: user1, recipient: user2 },
      { sender: user2, recipient: user1 },
    ],
    deletedFor: { $ne: user1 },
  };

  if (before) {
    query.timestamp = { $lt: new Date(before) };
  }

  const messages = await Message.find(query)
    .sort({ timestamp: -1 })
    .limit(Math.min(Number(limit) || 50, 100))
    .populate("replyTo")
    .populate("sender", "firstName lastName email image color username")
    .populate("recipient", "firstName lastName email image color username");

  return res.status(200).json({
    messages: messages.reverse(),
    hasMore: messages.length === Math.min(Number(limit) || 50, 100),
  });
});

export const uploadFile = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError("File is required.", 400);

  const filePath = req.file.path.replace(/\\/g, "/");
  const safeName = path.basename(req.file.originalname).replace(/[^a-zA-Z0-9._-]/g, "_");

  return res.status(200).json({
    filePath,
    fileName: safeName || req.file.filename,
    fileSize: req.file.size,
    mimeType: req.file.mimetype,
  });
});

export const editMessage = asyncHandler(async (req, res) => {
  const { messageId, content } = req.body;
  if (!messageId || !content?.trim()) throw new AppError("Message ID and content required", 400);

  const message = await Message.findById(messageId);
  if (!message) throw new AppError("Message not found", 404);
  if (message.sender.toString() !== req.userId) throw new AppError("Forbidden", 403);
  if (message.deletedForEveryone) throw new AppError("Message deleted", 400);
  if (message.messageType !== "text") throw new AppError("Only text messages can be edited", 400);

  message.content = content.trim();
  message.edited = true;
  message.editedAt = new Date();
  await message.save();

  const populated = await Message.findById(messageId)
    .populate("sender", "firstName lastName email image color username")
    .populate("recipient", "firstName lastName email image color username");

  if (req.app.get("io")) {
    req.app.get("io").emitMessageUpdate?.(populated);
  }

  return res.status(200).json({ success: true, message: populated });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const { messageId, forEveryone = false } = req.body;
  if (!messageId) throw new AppError("Message ID required", 400);

  const message = await Message.findById(messageId);
  if (!message) throw new AppError("Message not found", 404);

  const isSender = message.sender.toString() === req.userId;
  if (forEveryone) {
    if (!isSender) throw new AppError("Only sender can delete for everyone", 403);
    message.deletedForEveryone = true;
    message.content = "This message was deleted";
    message.fileUrl = undefined;
    message.audioUrl = undefined;
  } else {
    if (!message.deletedFor.map(String).includes(req.userId)) {
      message.deletedFor.push(req.userId);
    }
  }
  await message.save();

  return res.status(200).json({ success: true, message });
});

export const reactToMessage = asyncHandler(async (req, res) => {
  const { messageId, emoji } = req.body;
  if (!messageId || !emoji) throw new AppError("Message ID and emoji required", 400);

  const message = await Message.findById(messageId);
  if (!message) throw new AppError("Message not found", 404);
  if (!(await canAccessMessage(message, req.userId))) {
    throw new AppError("Forbidden", 403);
  }

  const existing = message.reactions.findIndex(
    (r) => r.user.toString() === req.userId && r.emoji === emoji
  );

  if (existing >= 0) {
    message.reactions.splice(existing, 1);
  } else {
    message.reactions = message.reactions.filter((r) => r.user.toString() !== req.userId);
    message.reactions.push({ user: req.userId, emoji });
  }
  await message.save();

  return res.status(200).json({ success: true, reactions: message.reactions });
});

export const pinMessage = asyncHandler(async (req, res) => {
  const { messageId, pinned = true } = req.body;
  const message = await Message.findById(messageId);
  if (!message) throw new AppError("Message not found", 404);
  if (!(await canAccessMessage(message, req.userId))) {
    throw new AppError("Forbidden", 403);
  }

  if (message.channelId) {
    const channel = await Channel.findById(message.channelId);
    if (!channel?.isAdmin(req.userId)) {
      throw new AppError("Only channel admins can pin channel messages", 403);
    }
  } else if (message.sender.toString() !== req.userId) {
    throw new AppError("Forbidden", 403);
  }

  message.pinned = pinned;
  message.pinnedAt = pinned ? new Date() : undefined;
  message.pinnedBy = pinned ? req.userId : undefined;
  await message.save();

  return res.status(200).json({ success: true, message });
});

export const starMessage = asyncHandler(async (req, res) => {
  const { messageId } = req.body;
  const user = await User.findById(req.userId);
  if (!user) throw new AppError("User not found", 404);

  const idx = user.starredMessages.findIndex((id) => id.toString() === messageId);
  if (idx >= 0) user.starredMessages.splice(idx, 1);
  else user.starredMessages.push(messageId);
  await user.save({ validateBeforeSave: false });

  return res.status(200).json({
    success: true,
    starred: idx < 0,
    starredMessages: user.starredMessages,
  });
});

export const markAsRead = asyncHandler(async (req, res) => {
  const { messageIds, chatId, chatType } = req.body;

  if (messageIds?.length) {
    await Message.updateMany(
      {
        _id: { $in: messageIds },
        "readBy.user": { $ne: req.userId },
      },
      { $push: { readBy: { user: req.userId, readAt: new Date() } } }
    );
  } else if (chatId && chatType === "contact") {
    await Message.updateMany(
      {
        sender: chatId,
        recipient: req.userId,
        "readBy.user": { $ne: req.userId },
      },
      { $push: { readBy: { user: req.userId, readAt: new Date() } } }
    );
  }

  return res.status(200).json({ success: true });
});

export const clearChat = asyncHandler(async (req, res) => {
  const { chatId, chatType } = req.body;
  if (!chatId || !chatType) throw new AppError("chatId and chatType required", 400);

  if (chatType === "contact") {
    await Message.updateMany(
      {
        $or: [
          { sender: req.userId, recipient: chatId },
          { sender: chatId, recipient: req.userId },
        ],
      },
      { $addToSet: { deletedFor: req.userId } }
    );
  }

  return res.status(200).json({ success: true });
});

export const reportMessage = asyncHandler(async (req, res) => {
  const { messageId, reason } = req.body;
  if (!messageId || !reason) throw new AppError("messageId and reason required", 400);

  const message = await Message.findById(messageId);
  if (!message) throw new AppError("Message not found", 404);

  const report = await Report.create({
    reporter: req.userId,
    message: messageId,
    reportedUser: message.sender,
    reason,
  });

  return res.status(201).json({ success: true, report });
});

export const searchMessages = asyncHandler(async (req, res) => {
  const { q, chatId, chatType, limit = 30 } = req.query;
  if (!q) throw new AppError("Search query required", 400);

  const base = {
    deletedForEveryone: { $ne: true },
    deletedFor: { $ne: req.userId },
  };

  if (chatType === "contact" && chatId) {
    base.$or = [
      { sender: req.userId, recipient: chatId },
      { sender: chatId, recipient: req.userId },
    ];
  } else if (chatType === "channel" && chatId) {
    base.channelId = chatId;
  } else {
    base.$or = [{ sender: req.userId }, { recipient: req.userId }];
  }

  let messages = [];
  try {
    messages = await Message.find(
      { ...base, $text: { $search: q } },
      { score: { $meta: "textScore" } }
    )
      .sort({ score: { $meta: "textScore" } })
      .limit(Math.min(Number(limit), 50))
      .populate("sender", "firstName lastName image color");
  } catch {
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    messages = await Message.find({ ...base, content: regex })
      .sort({ timestamp: -1 })
      .limit(Math.min(Number(limit), 50))
      .populate("sender", "firstName lastName image color");
  }

  return res.status(200).json({ success: true, messages });
});
