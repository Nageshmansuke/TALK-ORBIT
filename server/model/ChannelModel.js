import mongoose from "mongoose";

const channelSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    maxlength: 500,
    default: "",
  },
  image: { type: String },
  members: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
      required: true,
    },
  ],
  admins: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
    },
  ],
  admin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Users",
    required: true,
  },
  mutedMembers: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
      until: { type: Date },
    },
  ],
  bannedMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: "Users" }],
  messages: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Messages",
      required: false,
    },
  ],
  inviteCode: {
    type: String,
    unique: true,
    sparse: true,
  },
  permissions: {
    onlyAdminsCanPost: { type: Boolean, default: false },
    onlyAdminsCanAddMembers: { type: Boolean, default: false },
    onlyAdminsCanEditInfo: { type: Boolean, default: true },
  },
  logs: [
    {
      action: String,
      by: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
      target: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
      meta: mongoose.Schema.Types.Mixed,
      at: { type: Date, default: Date.now },
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

channelSchema.index({ name: "text", description: "text" });
channelSchema.index({ members: 1 });
channelSchema.index({ inviteCode: 1 });

channelSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  if (!this.admins || this.admins.length === 0) {
    this.admins = [this.admin];
  }
  next();
});

channelSchema.pre("findOneAndUpdate", function (next) {
  this.set({ updatedAt: Date.now() });
  next();
});

const idOf = (value) => (value?._id ? value._id.toString() : value?.toString?.());

channelSchema.methods.isMember = function (userId) {
  const id = userId.toString();
  const admins = this.admins || [];
  return (
    idOf(this.admin) === id ||
    (this.members || []).some((m) => idOf(m) === id) ||
    admins.some((a) => idOf(a) === id)
  );
};

channelSchema.methods.isAdmin = function (userId) {
  const id = userId.toString();
  const admins = this.admins || [];
  return idOf(this.admin) === id || admins.some((a) => idOf(a) === id);
};

const Channel = mongoose.model("Channels", channelSchema);
export default Channel;
