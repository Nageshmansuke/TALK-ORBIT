import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: "Users", required: true },
    message: { type: mongoose.Schema.Types.ObjectId, ref: "Messages" },
    reportedUser: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
    channel: { type: mongoose.Schema.Types.ObjectId, ref: "Channels" },
    reason: { type: String, required: true, maxlength: 500 },
    status: {
      type: String,
      enum: ["pending", "reviewed", "resolved", "dismissed"],
      default: "pending",
    },
  },
  { timestamps: true }
);

const Report = mongoose.model("Reports", reportSchema);
export default Report;
