import mongoose from "mongoose";
import bcrypt from "bcrypt";

const settingsSchema = new mongoose.Schema(
  {
    theme: { type: String, enum: ["dark", "light", "system"], default: "dark" },
    notifications: {
      messages: { type: Boolean, default: true },
      friends: { type: Boolean, default: true },
      groups: { type: Boolean, default: true },
      mentions: { type: Boolean, default: true },
      calls: { type: Boolean, default: true },
      sound: { type: Boolean, default: true },
    },
  },
  { _id: false }
);

const privacySchema = new mongoose.Schema(
  {
    lastSeen: { type: String, enum: ["everyone", "friends", "nobody"], default: "everyone" },
    profilePhoto: { type: String, enum: ["everyone", "friends", "nobody"], default: "everyone" },
    about: { type: String, enum: ["everyone", "friends", "nobody"], default: "everyone" },
    readReceipts: { type: Boolean, default: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Email is Required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is Required"],
      select: false,
    },
    username: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 30,
    },
    firstName: { type: String, trim: true },
    lastName: { type: String, trim: true },
    image: { type: String },
    bio: { type: String, maxlength: 300, default: "" },
    statusMessage: { type: String, maxlength: 100, default: "" },
    profileSetup: { type: Boolean, default: false },
    color: { type: Number, default: 0 },
    role: { type: String, enum: ["user", "admin", "moderator"], default: "user" },
    isOnline: { type: Boolean, default: false },
    lastSeen: { type: Date, default: Date.now },
    language: { type: String, enum: ["en", "hi", "mr"], default: "en" },
    emailVerified: { type: Boolean, default: false },
    emailVerificationToken: { type: String, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    friends: [{ type: mongoose.Schema.Types.ObjectId, ref: "Users" }],
    blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "Users" }],
    friendRequests: [
      {
        from: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
        status: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    settings: { type: settingsSchema, default: () => ({}) },
    privacy: { type: privacySchema, default: () => ({}) },
    archivedChats: [
      {
        chatId: { type: mongoose.Schema.Types.ObjectId },
        chatType: { type: String, enum: ["contact", "channel"] },
      },
    ],
    pinnedChats: [
      {
        chatId: { type: mongoose.Schema.Types.ObjectId },
        chatType: { type: String, enum: ["contact", "channel"] },
      },
    ],
    favoriteChats: [
      {
        chatId: { type: mongoose.Schema.Types.ObjectId },
        chatType: { type: String, enum: ["contact", "channel"] },
      },
    ],
    starredMessages: [{ type: mongoose.Schema.Types.ObjectId, ref: "Messages" }],
  },
  { timestamps: true }
);

userSchema.index({ firstName: "text", lastName: "text", username: "text", email: "text" });
userSchema.index({ isOnline: 1 });
userSchema.index({ lastSeen: -1 });

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

const User = mongoose.model("Users", userSchema);
export default User;
