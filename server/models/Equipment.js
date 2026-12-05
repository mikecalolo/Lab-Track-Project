import mongoose from "mongoose";

const equipmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    cat: { type: String, required: true, trim: true },
    serial: { type: String, required: true, trim: true },
    room: { type: String, required: true, trim: true },
    total: { type: Number, required: true, min: 1 },
    avail: { type: Number, required: true, min: 0 },
    cond: { type: String, enum: ["Good", "Damaged", "Under repair"], default: "Good" },
    desc: { type: String, default: "", trim: true },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform(_doc, ret) {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.createdAt;
        delete ret.updatedAt;
        return ret;
      },
    },
  }
);

export default mongoose.model("Equipment", equipmentSchema);