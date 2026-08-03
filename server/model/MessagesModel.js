import mongoose from "mongoose";

const reactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "Users", required: true },
    emoji: { type: String, required: true },
  },
  { _id: false }
);

const messageSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Users",
    required: true,
    index: true,
  },
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Users",
    required: false,
    index: true,
  },
  channelId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Channels",
    index: true,
  },
  messageType: {
    type: String,
    enum: ["text", "audio", "file", "system"],
    required: true,
  },
  content: {
    type: String,
    required: function () {
      return this.messageType === "text" || this.messageType === "system";
    },
  },
  audioUrl: {
    type: String,
    required: function () {
      return this.messageType === "audio";
    },
  },
  audioDuration: { type: Number },
  audioWaveform: [{ type: Number }],
  fileUrl: {
    type: String,
    required: function () {
      return this.messageType === "file";
    },
  },
  fileName: { type: String },
  fileSize: { type: Number },
  mimeType: { type: String },
  replyTo: { type: mongoose.Schema.Types.ObjectId, ref: "Messages" },
  forwardedFrom: { type: mongoose.Schema.Types.ObjectId, ref: "Messages" },
  reactions: [reactionSchema],
  edited: { type: Boolean, default: false },
  editedAt: { type: Date },
  deletedFor: [{ type: mongoose.Schema.Types.ObjectId, ref: "Users" }],
  deletedForEveryone: { type: Boolean, default: false },
  pinned: { type: Boolean, default: false },
  pinnedAt: { type: Date },
  pinnedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
  deliveredTo: [{ type: mongoose.Schema.Types.ObjectId, ref: "Users" }],
  readBy: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
      readAt: { type: Date, default: Date.now },
    },
  ],
  mentionedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "Users" }],
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

messageSchema.index({ content: "text" });
messageSchema.index({ sender: 1, recipient: 1, timestamp: -1 });
messageSchema.index({ channelId: 1, timestamp: -1 });

const Message = mongoose.model("Messages", messageSchema);
export default Message;
