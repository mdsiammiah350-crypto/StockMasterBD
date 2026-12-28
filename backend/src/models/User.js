import mongoose, { Schema } from "mongoose";
const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 180
    },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["admin", "staff"], default: "staff", required: true },
    phone: { type: String, default: "", trim: true, maxlength: 40 },
    avatar: { type: String, default: "", trim: true },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date }
  },
  { timestamps: true }
);
const UserModel = mongoose.models.User || mongoose.model("User", userSchema);
export {
  UserModel
};
