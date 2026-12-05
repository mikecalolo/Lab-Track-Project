import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true, trim: true }, // full name
    course: { type: String, default: "", trim: true }, // students only
    section: { type: String, default: "", trim: true }, // students only
    role: { type: String, enum: ["Student", "Professor", "Admin"], default: "Student" },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);