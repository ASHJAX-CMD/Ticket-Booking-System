const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // DB-level guard; service layer should still give a clear error
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false, // never returned by queries unless explicitly requested
    },
    role: { type: String, enum: ["user", "admin"], default: "user" },
  },
  { timestamps: true }
);

// TODO: pre("save") hook -> hash password with bcrypt, only if modified
// TODO: instance method comparePassword(plain) for login

module.exports = mongoose.model("User", userSchema);