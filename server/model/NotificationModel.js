import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
      required: true,
      index: true,
    },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
    type: {
      type: String,
      enum: [
        "message",
        "friend_request",
        "friend_accepted",
        "group_invite",
        "group_message",
        "mention",
        "call_missed",
        "call_incoming",
        "system",
      ],
      required: true,
    },
    title: { type: String, required: true },
    body: { type: String },
    data: { type: mongoose.Schema.Types.Mixed },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, read: 1 });

const Notification = mongoose.model("Notifications", notificationSchema);
export default Notification;
