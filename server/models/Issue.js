import mongoose from "mongoose";

// uid = reporting user, by = their display name, date = YYYY-MM-DD, st = status.
const issueSchema = new mongoose.Schema(
  {
    uid: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    cat: { type: String, enum: ["Hardware", "Software"], required: true },
    type: { type: String, required: true, trim: true },
    item: { type: String, required: true, trim: true },
    room: { type: String, required: true, trim: true },
    sw: { type: String, default: "", trim: true },
    by: { type: String, required: true },
    date: { type: String, required: true },
    st: {
      type: String,
      enum: ["Reported", "In progress", "Resolved", "Unrepairable"],
      default: "Reported",
    },
    desc: { type: String, required: true, trim: true },
    hidden: { type: Boolean, default: false }, // user "deleted" it from their own page; admin still sees it
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform(_doc, ret) {
        ret.id = String(ret._id);
        ret.uid = String(ret.uid);
        delete ret._id;
        delete ret.createdAt;
        delete ret.updatedAt;
        return ret;
      },
    },
  }
);

export default mongoose.model("Issue", issueSchema);