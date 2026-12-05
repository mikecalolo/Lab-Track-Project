import mongoose from "mongoose";

// Field names match what the front end already uses:
// uid = requesting user, user = their display name, eq = equipment id,
// req / need / due / ret = YYYY-MM-DD strings (due = date it will be returned), st = status, cond = condition on return.
const borrowRequestSchema = new mongoose.Schema(
  {
    uid: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    user: { type: String, required: true },
    role: { type: String, required: true },
    course: { type: String, default: "" }, // copied from the student at request time
    section: { type: String, default: "" },
    eq: { type: mongoose.Schema.Types.ObjectId, ref: "Equipment", required: true },
    eqName: { type: String, required: true }, // kept so history still reads well if the equipment is deleted
    qty: { type: Number, required: true, min: 1 },
    purpose: { type: String, required: true, trim: true },
    req: { type: String, required: true },
    need: { type: String, default: "" }, // date the equipment is needed
    due: { type: String, required: true }, // date it will be returned
    st: {
      type: String,
      enum: ["Pending", "Approved", "Borrowed", "Returned", "Rejected", "Cancelled"],
      default: "Pending",
    },
    ret: { type: String, default: "" },
    reason: { type: String, default: "" }, // why a request was rejected
    cond: { type: String, default: "" },
    hidden: { type: Boolean, default: false }, // user "deleted" it from their own page; admin still sees it
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform(_doc, ret) {
        ret.id = String(ret._id);
        ret.uid = String(ret.uid);
        ret.eq = String(ret.eq);
        delete ret._id;
        delete ret.createdAt;
        delete ret.updatedAt;
        return ret;
      },
    },
  }
);

export default mongoose.model("BorrowRequest", borrowRequestSchema);