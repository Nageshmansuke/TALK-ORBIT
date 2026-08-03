import crypto from "crypto";
import mongoose from "mongoose";
import Channel from "../model/ChannelModel.js";
import User from "../model/UserModel.js";
import Message from "../model/MessagesModel.js";
import { AppError, asyncHandler } from "../utils/errors.js";

const addLog = (channel, action, by, target, meta) => {
  channel.logs.push({ action, by, target, meta, at: new Date() });
};

export const createChannel = asyncHandler(async (req, res) => {
  const { name, members = [], description = "" } = req.body;
  const userId = req.userId;

  if (!name?.trim()) throw new AppError("Channel name is required", 400);

  const admin = await User.findById(userId);
  if (!admin) throw new AppError("Admin user not found.", 400);

  const uniqueMembers = [...new Set(members.map(String))].filter((id) => id !== userId);
  const validMembers = await User.find({ _id: { $in: uniqueMembers } });
  if (validMembers.length !== uniqueMembers.length) {
    throw new AppError("Some members are not valid users.", 400);
  }

  const inviteCode = crypto.randomBytes(6).toString("hex");
  const newChannel = new Channel({
    name: name.trim(),
    description,
    members: uniqueMembers,
    admin: userId,
    admins: [userId],
    inviteCode,
  });
  addLog(newChannel, "created", userId);
  await newChannel.save();

  return res.status(201).json({ channel: newChannel });
});

export const getUserChannels = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.userId);
  const channels = await Channel.find({
    $or: [{ admin: userId }, { members: userId }, { admins: userId }],
    bannedMembers: { $ne: userId },
  })
    .populate("members", "firstName lastName image color username isOnline")
    .populate("admin", "firstName lastName image color username")
    .sort({ updatedAt: -1 });

  return res.status(200).json({ channels });
});

export const getChannelMessages = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  const { before, limit = 50 } = req.query;

  const channel = await Channel.findById(channelId);
  if (!channel) throw new AppError("Channel not found", 404);
  if (!channel.isMember(req.userId)) throw new AppError("Not a channel member", 403);
  if (channel.bannedMembers.some((id) => id.toString() === req.userId)) {
    throw new AppError("You are banned from this channel", 403);
  }

  const query = {
    channelId,
    deletedFor: { $ne: req.userId },
  };
  if (before) query.timestamp = { $lt: new Date(before) };

  const messages = await Message.find(query)
    .sort({ timestamp: -1 })
    .limit(Math.min(Number(limit) || 50, 100))
    .populate("sender", "firstName lastName email _id image color username")
    .populate("replyTo");

  return res.status(200).json({
    messages: messages.reverse(),
    hasMore: messages.length === Math.min(Number(limit) || 50, 100),
  });
});

export const updateChannel = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  const { name, description, permissions } = req.body;

  const channel = await Channel.findById(channelId);
  if (!channel) throw new AppError("Channel not found", 404);
  if (!channel.isMember(req.userId)) {
    throw new AppError("Not a channel member", 403);
  }
  if (!channel.isAdmin(req.userId) && channel.permissions.onlyAdminsCanEditInfo) {
    throw new AppError("Only admins can edit channel info", 403);
  }

  if (name) channel.name = name.trim();
  if (description !== undefined) channel.description = description;
  if (permissions) channel.permissions = { ...channel.permissions.toObject?.() || channel.permissions, ...permissions };
  addLog(channel, "updated_info", req.userId);
  await channel.save();

  return res.status(200).json({ success: true, channel });
});

export const addMembers = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  const { members = [] } = req.body;

  const channel = await Channel.findById(channelId);
  if (!channel) throw new AppError("Channel not found", 404);
  if (!channel.isMember(req.userId)) {
    throw new AppError("Not a channel member", 403);
  }
  if (!channel.isAdmin(req.userId) && channel.permissions.onlyAdminsCanAddMembers) {
    throw new AppError("Only admins can add members", 403);
  }

  for (const memberId of members) {
    if (
      !channel.members.some((m) => m.toString() === memberId) &&
      channel.admin.toString() !== memberId
    ) {
      channel.members.push(memberId);
      addLog(channel, "member_added", req.userId, memberId);
    }
  }
  await channel.save();

  return res.status(200).json({ success: true, channel });
});

export const removeMember = asyncHandler(async (req, res) => {
  const { channelId, memberId } = req.params;
  const channel = await Channel.findById(channelId);
  if (!channel) throw new AppError("Channel not found", 404);
  if (!channel.isAdmin(req.userId)) throw new AppError("Only admins can remove members", 403);
  if (channel.admin.toString() === memberId) throw new AppError("Cannot remove owner", 400);

  channel.members = channel.members.filter((m) => m.toString() !== memberId);
  channel.admins = channel.admins.filter((a) => a.toString() !== memberId);
  addLog(channel, "member_removed", req.userId, memberId);
  await channel.save();

  return res.status(200).json({ success: true, channel });
});

export const leaveChannel = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  const channel = await Channel.findById(channelId);
  if (!channel) throw new AppError("Channel not found", 404);
  if (channel.admin.toString() === req.userId) {
    throw new AppError("Owner must transfer ownership or delete the channel", 400);
  }

  channel.members = channel.members.filter((m) => m.toString() !== req.userId);
  channel.admins = channel.admins.filter((a) => a.toString() !== req.userId);
  addLog(channel, "member_left", req.userId);
  await channel.save();

  return res.status(200).json({ success: true });
});

export const promoteAdmin = asyncHandler(async (req, res) => {
  const { channelId, memberId } = req.params;
  const channel = await Channel.findById(channelId);
  if (!channel) throw new AppError("Channel not found", 404);
  if (channel.admin.toString() !== req.userId) throw new AppError("Only owner can promote", 403);

  if (!channel.admins.some((a) => a.toString() === memberId)) {
    channel.admins.push(memberId);
  }
  addLog(channel, "admin_promoted", req.userId, memberId);
  await channel.save();

  return res.status(200).json({ success: true, channel });
});

export const demoteAdmin = asyncHandler(async (req, res) => {
  const { channelId, memberId } = req.params;
  const channel = await Channel.findById(channelId);
  if (!channel) throw new AppError("Channel not found", 404);
  if (channel.admin.toString() !== req.userId) throw new AppError("Only owner can demote", 403);
  if (channel.admin.toString() === memberId) throw new AppError("Cannot demote owner", 400);

  channel.admins = channel.admins.filter((a) => a.toString() !== memberId);
  addLog(channel, "admin_demoted", req.userId, memberId);
  await channel.save();

  return res.status(200).json({ success: true, channel });
});

export const banMember = asyncHandler(async (req, res) => {
  const { channelId, memberId } = req.params;
  const channel = await Channel.findById(channelId);
  if (!channel) throw new AppError("Channel not found", 404);
  if (!channel.isAdmin(req.userId)) throw new AppError("Only admins can ban", 403);

  channel.members = channel.members.filter((m) => m.toString() !== memberId);
  channel.admins = channel.admins.filter((a) => a.toString() !== memberId);
  if (!channel.bannedMembers.some((id) => id.toString() === memberId)) {
    channel.bannedMembers.push(memberId);
  }
  addLog(channel, "member_banned", req.userId, memberId);
  await channel.save();

  return res.status(200).json({ success: true, channel });
});

export const muteMember = asyncHandler(async (req, res) => {
  const { channelId, memberId } = req.params;
  const { minutes = 60 } = req.body;
  const channel = await Channel.findById(channelId);
  if (!channel) throw new AppError("Channel not found", 404);
  if (!channel.isAdmin(req.userId)) throw new AppError("Only admins can mute", 403);

  channel.mutedMembers = channel.mutedMembers.filter((m) => m.user.toString() !== memberId);
  channel.mutedMembers.push({
    user: memberId,
    until: new Date(Date.now() + Number(minutes) * 60 * 1000),
  });
  addLog(channel, "member_muted", req.userId, memberId, { minutes });
  await channel.save();

  return res.status(200).json({ success: true, channel });
});

export const deleteChannel = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  const channel = await Channel.findById(channelId);
  if (!channel) throw new AppError("Channel not found", 404);
  if (channel.admin.toString() !== req.userId) throw new AppError("Only owner can delete", 403);

  await Channel.findByIdAndDelete(channelId);
  return res.status(200).json({ success: true });
});

export const joinByInvite = asyncHandler(async (req, res) => {
  const { inviteCode } = req.body;
  const channel = await Channel.findOne({ inviteCode });
  if (!channel) throw new AppError("Invalid invite code", 404);
  if (channel.bannedMembers.some((id) => id.toString() === req.userId)) {
    throw new AppError("You are banned from this channel", 403);
  }

  if (!channel.isMember(req.userId)) {
    channel.members.push(req.userId);
    addLog(channel, "joined_via_invite", req.userId);
    await channel.save();
  }

  return res.status(200).json({ success: true, channel });
});

export const getChannelLogs = asyncHandler(async (req, res) => {
  const channel = await Channel.findById(req.params.channelId)
    .populate("logs.by", "firstName lastName")
    .populate("logs.target", "firstName lastName");
  if (!channel) throw new AppError("Channel not found", 404);
  if (!channel.isAdmin(req.userId)) throw new AppError("Only admins can view logs", 403);

  return res.status(200).json({ success: true, logs: channel.logs });
});

export const uploadChannelImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError("File required", 400);
  const channel = await Channel.findById(req.params.channelId);
  if (!channel) throw new AppError("Channel not found", 404);
  if (!channel.isAdmin(req.userId)) throw new AppError("Only admins can update image", 403);

  channel.image = req.file.path.replace(/\\/g, "/");
  addLog(channel, "image_updated", req.userId);
  await channel.save();

  return res.status(200).json({ success: true, image: channel.image });
});
