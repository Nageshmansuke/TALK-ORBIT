import { Server as SocketIOServer } from "socket.io";
import { parseCookie } from "cookie";
import jwt from "jsonwebtoken";
import Message from "./model/MessagesModel.js";
import Channel from "./model/ChannelModel.js";
import User from "./model/UserModel.js";
import Call from "./model/CallModel.js";
import Notification from "./model/NotificationModel.js";
import config from "./config/index.js";

const setupSocket = (server, app) => {
  const io = new SocketIOServer(server, {
    cors: {
      origin: config.origin,
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  const userSocketMap = new Map();

  const getSocketIds = (userId) => {
    const set = userSocketMap.get(userId?.toString());
    return set ? [...set] : [];
  };

  const toUser = (userId, event, payload) => {
    getSocketIds(userId).forEach((sid) => io.to(sid).emit(event, payload));
  };

  io.toUser = toUser;

  const populateMessage = (id) =>
    Message.findById(id)
      .populate("sender", "id email firstName lastName image color username")
      .populate("recipient", "id email firstName lastName image color username")
      .populate("replyTo")
      .exec();

  const authenticateSocket = (socket) => {
    try {
      const raw = socket.handshake.headers.cookie || "";
      const cookies = parseCookie(raw);
      const token =
        cookies.jwt ||
        socket.handshake.auth?.token ||
        socket.handshake.query?.token;

      if (!token) return null;
      const payload = jwt.verify(token, config.jwtKey);
      return payload.userId;
    } catch {
      return null;
    }
  };

  const emitPresence = (userId, isOnline) => {
    io.emit("presence-update", {
      userId,
      isOnline,
      lastSeen: new Date(),
    });
  };

  const sendMessage = async (socket, message) => {
    try {
      const senderId = socket.userId;
      if (!senderId || message.sender !== senderId) return;

      const sender = await User.findById(senderId);
      if (sender?.blockedUsers?.some((id) => id.toString() === message.recipient)) {
        return socket.emit("error-message", { message: "User is blocked" });
      }

      const createdMessage = await Message.create({
        ...message,
        sender: senderId,
        deliveredTo: getSocketIds(message.recipient).length ? [message.recipient] : [],
      });

      const messageData = await populateMessage(createdMessage._id);

      toUser(message.recipient, "receiveMessage", messageData);
      toUser(senderId, "receiveMessage", messageData);

      if (getSocketIds(message.recipient).length === 0) {
        await Notification.create({
          recipient: message.recipient,
          sender: senderId,
          type: "message",
          title: "New message",
          body: message.messageType === "text" ? message.content : "Sent an attachment",
          data: { chatId: senderId, chatType: "contact" },
        });
      } else {
        toUser(message.recipient, "message-delivered", {
          messageId: createdMessage._id,
          chatId: senderId,
        });
      }
    } catch (err) {
      console.error("sendMessage error:", err);
      socket.emit("error-message", { message: "Failed to send message" });
    }
  };

  const sendChannelMessage = async (socket, message) => {
    try {
      const senderId = socket.userId;
      const { channelId, content, messageType, fileUrl, audioUrl, audioDuration, audioWaveform, replyTo, fileName, fileSize, mimeType } = message;

      const channel = await Channel.findById(channelId);
      if (!channel || !channel.isMember(senderId)) {
        return socket.emit("error-message", { message: "Not a channel member" });
      }
      if ((channel.bannedMembers || []).some((id) => id.toString() === senderId)) {
        return socket.emit("error-message", { message: "You are banned" });
      }

      const muted = (channel.mutedMembers || []).find(
        (m) => m.user.toString() === senderId && (!m.until || m.until > new Date())
      );
      if (muted) {
        return socket.emit("error-message", { message: "You are muted in this channel" });
      }

      if (channel.permissions?.onlyAdminsCanPost && !channel.isAdmin(senderId)) {
        return socket.emit("error-message", { message: "Only admins can post" });
      }

      const createdMessage = await Message.create({
        sender: senderId,
        recipient: null,
        channelId,
        content,
        messageType,
        fileUrl,
        audioUrl,
        audioDuration,
        audioWaveform,
        replyTo,
        fileName,
        fileSize,
        mimeType,
        timestamp: new Date(),
      });

      await Channel.findByIdAndUpdate(channelId, {
        $push: { messages: createdMessage._id },
        updatedAt: new Date(),
      });

      const messageData = await populateMessage(createdMessage._id);
      const finalData = { ...messageData.toObject(), channelId: channel._id };

      const memberIds = new Set([
        channel.admin.toString(),
        ...channel.members.map((m) => m.toString()),
        ...channel.admins.map((a) => a.toString()),
      ]);

      memberIds.forEach((memberId) => {
        toUser(memberId, "recieve-channel-message", finalData);
      });
    } catch (err) {
      console.error("sendChannelMessage error:", err);
      socket.emit("error-message", { message: "Failed to send channel message" });
    }
  };

  const addChannelNotify = async (socket, channel) => {
    if (channel?.members) {
      channel.members.forEach((member) => {
        toUser(member.toString(), "new-channel-added", channel);
      });
    }
  };

  const handleTyping = (socket, { chatId, chatType, isTyping }) => {
    if (chatType === "contact") {
      toUser(chatId, "typing", {
        userId: socket.userId,
        chatId: socket.userId,
        chatType,
        isTyping,
      });
    } else if (chatType === "channel") {
      socket.to(`channel:${chatId}`).emit("typing", {
        userId: socket.userId,
        chatId,
        chatType,
        isTyping,
      });
    }
  };

  const handleRecording = (socket, { chatId, chatType, isRecording }) => {
    if (chatType === "contact") {
      toUser(chatId, "recording", {
        userId: socket.userId,
        chatId: socket.userId,
        isRecording,
      });
    }
  };

  const handleMessageRead = async (socket, { messageIds, chatId }) => {
    if (!messageIds?.length) return;
    await Message.updateMany(
      { _id: { $in: messageIds }, "readBy.user": { $ne: socket.userId } },
      { $push: { readBy: { user: socket.userId, readAt: new Date() } } }
    );
    toUser(chatId, "messages-read", {
      messageIds,
      readBy: socket.userId,
      chatId: socket.userId,
    });
  };

  const handleReact = async (socket, { messageId, emoji, recipientId, channelId }) => {
    const message = await Message.findById(messageId);
    if (!message) return;

    const existing = message.reactions.findIndex(
      (r) => r.user.toString() === socket.userId && r.emoji === emoji
    );
    if (existing >= 0) message.reactions.splice(existing, 1);
    else {
      message.reactions = message.reactions.filter((r) => r.user.toString() !== socket.userId);
      message.reactions.push({ user: socket.userId, emoji });
    }
    await message.save();

    const payload = { messageId, reactions: message.reactions };
    if (channelId) {
      io.to(`channel:${channelId}`).emit("message-reaction", payload);
    } else if (recipientId) {
      toUser(recipientId, "message-reaction", payload);
      toUser(socket.userId, "message-reaction", payload);
    }
  };

  const handleEdit = async (socket, { messageId, content, recipientId, channelId }) => {
    const message = await Message.findById(messageId);
    if (!message || message.sender.toString() !== socket.userId) return;
    if (message.messageType !== "text") return;

    message.content = content;
    message.edited = true;
    message.editedAt = new Date();
    await message.save();

    const populated = await populateMessage(messageId);
    const payload = { message: populated };
    if (channelId) io.to(`channel:${channelId}`).emit("message-edited", payload);
    else {
      toUser(recipientId, "message-edited", payload);
      toUser(socket.userId, "message-edited", payload);
    }
  };

  const handleDelete = async (socket, { messageId, forEveryone, recipientId, channelId }) => {
    const message = await Message.findById(messageId);
    if (!message) return;

    if (forEveryone) {
      if (message.sender.toString() !== socket.userId) return;
      message.deletedForEveryone = true;
      message.content = "This message was deleted";
      message.fileUrl = undefined;
      message.audioUrl = undefined;
    } else {
      if (!message.deletedFor.map(String).includes(socket.userId)) {
        message.deletedFor.push(socket.userId);
      }
    }
    await message.save();

    const payload = { messageId, forEveryone, deletedBy: socket.userId, message };
    if (channelId) io.to(`channel:${channelId}`).emit("message-deleted", payload);
    else {
      toUser(recipientId, "message-deleted", payload);
      toUser(socket.userId, "message-deleted", payload);
    }
  };

  // WebRTC signaling
  const handleCallUser = async (socket, { calleeId, callType, signalData, callId }) => {
    toUser(calleeId, "incoming-call", {
      callerId: socket.userId,
      callType,
      signalData,
      callId,
    });
  };

  const handleAnswerCall = (socket, { callerId, signalData, callId }) => {
    toUser(callerId, "call-accepted", {
      calleeId: socket.userId,
      signalData,
      callId,
    });
  };

  const handleIceCandidate = (socket, { targetId, candidate, callId }) => {
    toUser(targetId, "ice-candidate", {
      from: socket.userId,
      candidate,
      callId,
    });
  };

  const handleEndCall = async (socket, { targetId, callId, status = "ended", duration }) => {
    toUser(targetId, "call-ended", { from: socket.userId, callId, status });
    if (callId) {
      await Call.findByIdAndUpdate(callId, {
        status,
        endedAt: new Date(),
        duration: duration || 0,
      });
    }
  };

  const handleRejectCall = async (socket, { callerId, callId }) => {
    toUser(callerId, "call-rejected", { from: socket.userId, callId });
    if (callId) await Call.findByIdAndUpdate(callId, { status: "rejected", endedAt: new Date() });
  };

  const joinChannelRooms = async (socket, userId) => {
    const channels = await Channel.find({
      $or: [{ admin: userId }, { members: userId }, { admins: userId }],
    }).select("_id");
    channels.forEach((ch) => socket.join(`channel:${ch._id}`));
  };

  io.on("connection", async (socket) => {
    const userId = authenticateSocket(socket);
    if (!userId) {
      console.log("Unauthorized socket connection rejected");
      socket.emit("error-message", { message: "Unauthorized" });
      socket.disconnect(true);
      return;
    }

    socket.userId = userId;
    if (!userSocketMap.has(userId)) userSocketMap.set(userId, new Set());
    userSocketMap.get(userId).add(socket.id);

    await User.findByIdAndUpdate(userId, { isOnline: true, lastSeen: new Date() });
    emitPresence(userId, true);
    await joinChannelRooms(socket, userId);

    console.log(`User connected: ${userId} (${socket.id})`);

    socket.on("add-channel-notify", (channel) => addChannelNotify(socket, channel));
    socket.on("sendMessage", (msg) => sendMessage(socket, msg));
    socket.on("send-channel-message", (msg) => sendChannelMessage(socket, msg));
    socket.on("typing", (data) => handleTyping(socket, data));
    socket.on("recording", (data) => handleRecording(socket, data));
    socket.on("message-read", (data) => handleMessageRead(socket, data));
    socket.on("react-message", (data) => handleReact(socket, data));
    socket.on("edit-message", (data) => handleEdit(socket, data));
    socket.on("delete-message", (data) => handleDelete(socket, data));
    socket.on("join-channel", (channelId) => socket.join(`channel:${channelId}`));
    socket.on("leave-channel-room", (channelId) => socket.leave(`channel:${channelId}`));

    // Calls
    socket.on("call-user", (data) => handleCallUser(socket, data));
    socket.on("answer-call", (data) => handleAnswerCall(socket, data));
    socket.on("ice-candidate", (data) => handleIceCandidate(socket, data));
    socket.on("end-call", (data) => handleEndCall(socket, data));
    socket.on("reject-call", (data) => handleRejectCall(socket, data));

    socket.on("disconnect", async () => {
      const set = userSocketMap.get(userId);
      if (set) {
        set.delete(socket.id);
        if (set.size === 0) {
          userSocketMap.delete(userId);
          await User.findByIdAndUpdate(userId, {
            isOnline: false,
            lastSeen: new Date(),
          });
          emitPresence(userId, false);
        }
      }
      console.log(`User disconnected: ${userId}`);
    });
  });

  if (app) {
    app.set("io", io);
  }

  return io;
};

export default setupSocket;
