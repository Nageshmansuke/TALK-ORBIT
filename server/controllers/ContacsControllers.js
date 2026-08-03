import mongoose from "mongoose";
import User from "../model/UserModel.js";
import Message from "../model/MessagesModel.js";
import Notification from "../model/NotificationModel.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { sanitizeUser } from "../utils/auth.js";

export const getAllContacts = asyncHandler(async (req, res) => {
  const users = await User.find(
    { _id: { $ne: req.userId }, blockedUsers: { $ne: req.userId } },
    "firstName lastName _id username image color"
  );

  const contacts = users.map((user) => ({
    label: user.firstName && user.lastName
      ? `${user.firstName} ${user.lastName}`
      : user.username || user._id.toString(),
    value: user._id,
  }));

  return res.status(200).json({ contacts });
});

export const searchContacts = asyncHandler(async (req, res) => {
  const { searchTerm } = req.body;
  if (searchTerm === undefined || searchTerm === null) {
    throw new AppError("Search Term is required.", 400);
  }

  const sanitizedSearchTerm = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(sanitizedSearchTerm, "i");

  const me = await User.findById(req.userId);
  const blocked = (me?.blockedUsers || []).map(String);

  const contacts = await User.find({
    $and: [
      { _id: { $ne: req.userId } },
      { _id: { $nin: blocked } },
      {
        $or: [
          { firstName: regex },
          { lastName: regex },
          { email: regex },
          { username: regex },
        ],
      },
    ],
  }).select("firstName lastName email username image color isOnline lastSeen bio statusMessage");

  return res.status(200).json({ contacts });
});

export const getContactsForList = asyncHandler(async (req, res) => {
  let { userId } = req;
  userId = new mongoose.Types.ObjectId(userId);

  const contacts = await Message.aggregate([
    {
      $match: {
        $or: [{ sender: userId }, { recipient: userId }],
        deletedFor: { $ne: userId },
        channelId: { $exists: false },
      },
    },
    { $sort: { timestamp: -1 } },
    {
      $group: {
        _id: {
          $cond: {
            if: { $eq: ["$sender", userId] },
            then: "$recipient",
            else: "$sender",
          },
        },
        lastMessageTime: { $first: "$timestamp" },
        lastMessage: { $first: "$content" },
        lastMessageType: { $first: "$messageType" },
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "contactInfo",
      },
    },
    { $unwind: "$contactInfo" },
    {
      $project: {
        _id: 1,
        lastMessageTime: 1,
        lastMessage: 1,
        lastMessageType: 1,
        email: "$contactInfo.email",
        firstName: "$contactInfo.firstName",
        lastName: "$contactInfo.lastName",
        image: "$contactInfo.image",
        color: "$contactInfo.color",
        username: "$contactInfo.username",
        isOnline: "$contactInfo.isOnline",
        lastSeen: "$contactInfo.lastSeen",
        statusMessage: "$contactInfo.statusMessage",
      },
    },
    { $sort: { lastMessageTime: -1 } },
  ]);

  return res.status(200).json({ contacts });
});

export const sendFriendRequest = asyncHandler(async (req, res) => {
  const { userId } = req.body;
  if (!userId) throw new AppError("userId required", 400);
  if (userId === req.userId) throw new AppError("Cannot friend yourself", 400);

  const target = await User.findById(userId);
  const me = await User.findById(req.userId);
  if (!target || !me) throw new AppError("User not found", 404);

  if (me.friends.some((id) => id.toString() === userId)) {
    throw new AppError("Already friends", 400);
  }
  if (me.blockedUsers.some((id) => id.toString() === userId)) {
    throw new AppError("User is blocked", 400);
  }

  const existing = target.friendRequests.find(
    (r) => r.from.toString() === req.userId && r.status === "pending"
  );
  if (existing) throw new AppError("Request already sent", 400);

  target.friendRequests.push({ from: req.userId, status: "pending" });
  await target.save({ validateBeforeSave: false });

  await Notification.create({
    recipient: userId,
    sender: req.userId,
    type: "friend_request",
    title: "Friend request",
    body: `${me.firstName || me.email} sent you a friend request`,
    data: { from: req.userId },
  });

  const io = req.app.get("io");
  io?.toUser?.(userId, "notification", {
    type: "friend_request",
    from: sanitizeUser(me),
  });

  return res.status(200).json({ success: true, message: "Friend request sent" });
});

export const respondFriendRequest = asyncHandler(async (req, res) => {
  const { fromUserId, accept } = req.body;
  const me = await User.findById(req.userId);
  const from = await User.findById(fromUserId);
  if (!me || !from) throw new AppError("User not found", 404);

  const request = me.friendRequests.find(
    (r) => r.from.toString() === fromUserId && r.status === "pending"
  );
  if (!request) throw new AppError("Request not found", 404);

  request.status = accept ? "accepted" : "rejected";

  if (accept) {
    if (!me.friends.some((id) => id.toString() === fromUserId)) me.friends.push(fromUserId);
    if (!from.friends.some((id) => id.toString() === req.userId)) from.friends.push(req.userId);
    await from.save({ validateBeforeSave: false });

    await Notification.create({
      recipient: fromUserId,
      sender: req.userId,
      type: "friend_accepted",
      title: "Friend request accepted",
      body: `${me.firstName || me.email} accepted your friend request`,
    });
  }

  await me.save({ validateBeforeSave: false });
  return res.status(200).json({ success: true, accepted: !!accept });
});

export const removeFriend = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const me = await User.findById(req.userId);
  const other = await User.findById(userId);
  if (!me || !other) throw new AppError("User not found", 404);

  me.friends = me.friends.filter((id) => id.toString() !== userId);
  other.friends = other.friends.filter((id) => id.toString() !== req.userId);
  await me.save({ validateBeforeSave: false });
  await other.save({ validateBeforeSave: false });

  return res.status(200).json({ success: true });
});

export const blockUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const me = await User.findById(req.userId);
  if (!me) throw new AppError("User not found", 404);

  if (!me.blockedUsers.some((id) => id.toString() === userId)) {
    me.blockedUsers.push(userId);
  }
  me.friends = me.friends.filter((id) => id.toString() !== userId);
  await me.save({ validateBeforeSave: false });

  return res.status(200).json({ success: true });
});

export const unblockUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const me = await User.findById(req.userId);
  if (!me) throw new AppError("User not found", 404);

  me.blockedUsers = me.blockedUsers.filter((id) => id.toString() !== userId);
  await me.save({ validateBeforeSave: false });

  return res.status(200).json({ success: true });
});

export const getFriends = asyncHandler(async (req, res) => {
  const me = await User.findById(req.userId).populate(
    "friends",
    "firstName lastName username image color isOnline lastSeen statusMessage bio"
  );
  return res.status(200).json({ success: true, friends: me?.friends || [] });
});

export const getFriendRequests = asyncHandler(async (req, res) => {
  const me = await User.findById(req.userId).populate(
    "friendRequests.from",
    "firstName lastName username image color email"
  );
  const pending = (me?.friendRequests || []).filter((r) => r.status === "pending");
  return res.status(200).json({ success: true, requests: pending });
});

export const getSuggestedFriends = asyncHandler(async (req, res) => {
  const me = await User.findById(req.userId);
  const exclude = [
    req.userId,
    ...(me?.friends || []).map(String),
    ...(me?.blockedUsers || []).map(String),
  ];

  const suggestions = await User.find({
    _id: { $nin: exclude },
    profileSetup: true,
  })
    .select("firstName lastName username image color bio isOnline")
    .limit(20);

  return res.status(200).json({ success: true, suggestions });
});

export const manageChatMeta = asyncHandler(async (req, res) => {
  const { chatId, chatType, action } = req.body;
  if (!chatId || !chatType || !action) throw new AppError("chatId, chatType, action required", 400);

  const me = await User.findById(req.userId);
  if (!me) throw new AppError("User not found", 404);

  const entry = { chatId, chatType };
  const match = (arr) =>
    arr.findIndex((c) => c.chatId.toString() === chatId && c.chatType === chatType);

  const toggle = (field) => {
    const idx = match(me[field]);
    if (idx >= 0) me[field].splice(idx, 1);
    else me[field].push(entry);
  };

  if (action === "archive") toggle("archivedChats");
  else if (action === "pin") toggle("pinnedChats");
  else if (action === "favorite") toggle("favoriteChats");
  else if (action === "unarchive") {
    const idx = match(me.archivedChats);
    if (idx >= 0) me.archivedChats.splice(idx, 1);
  } else throw new AppError("Invalid action", 400);

  await me.save({ validateBeforeSave: false });
  return res.status(200).json({
    success: true,
    archivedChats: me.archivedChats,
    pinnedChats: me.pinnedChats,
    favoriteChats: me.favoriteChats,
  });
});
