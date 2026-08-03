import Call from "../model/CallModel.js";
import User from "../model/UserModel.js";
import Notification from "../model/NotificationModel.js";
import { AppError, asyncHandler } from "../utils/errors.js";

export const getCallHistory = asyncHandler(async (req, res) => {
  const calls = await Call.find({
    $or: [{ caller: req.userId }, { callee: req.userId }],
  })
    .sort({ createdAt: -1 })
    .limit(50)
    .populate("caller", "firstName lastName image color username")
    .populate("callee", "firstName lastName image color username");

  return res.status(200).json({ success: true, calls });
});

export const initiateCallRecord = asyncHandler(async (req, res) => {
  const { calleeId, callType } = req.body;
  if (!calleeId || !["voice", "video"].includes(callType)) {
    throw new AppError("calleeId and valid callType required", 400);
  }

  const callee = await User.findById(calleeId);
  if (!callee) throw new AppError("User not found", 404);

  const me = await User.findById(req.userId);
  if (me?.blockedUsers?.some((id) => id.toString() === calleeId)) {
    throw new AppError("Cannot call blocked user", 403);
  }
  if (callee?.blockedUsers?.some((id) => id.toString() === req.userId)) {
    throw new AppError("Cannot call blocked user", 403);
  }

  const call = await Call.create({
    caller: req.userId,
    callee: calleeId,
    callType,
    status: "ringing",
  });

  return res.status(201).json({ success: true, call });
});

export const updateCallStatus = asyncHandler(async (req, res) => {
  const { callId, status, duration } = req.body;
  const call = await Call.findById(callId);
  if (!call) throw new AppError("Call not found", 404);

  const uid = req.userId;
  if (call.caller.toString() !== uid && call.callee.toString() !== uid) {
    throw new AppError("Forbidden", 403);
  }

  call.status = status;
  if (status === "accepted") call.startedAt = new Date();
  if (["ended", "rejected", "missed"].includes(status)) {
    call.endedAt = new Date();
    if (duration) call.duration = duration;
    else if (call.startedAt) {
      call.duration = Math.floor((Date.now() - call.startedAt.getTime()) / 1000);
    }
  }

  if (status === "missed") {
    await Notification.create({
      recipient: call.callee,
      sender: call.caller,
      type: "call_missed",
      title: "Missed call",
      body: `You missed a ${call.callType} call`,
      data: { callId: call._id },
    });
  }

  await call.save();
  return res.status(200).json({ success: true, call });
});
