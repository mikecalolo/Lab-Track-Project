import { Router } from "express";
import Equipment from "./models/Equipment.js";
import BorrowRequest from "./models/BorrowRequest.js";
import Issue from "./models/Issue.js";
import { requireAuth, requireAdmin, isAdminUser } from "./auth.js";

const router = Router();
router.use(requireAuth);

const CONDITIONS = ["Good", "Damaged", "Under repair"];
const ISSUE_STATUSES = ["Reported", "In progress", "Resolved", "Unrepairable"];

const str = (v) => String(v ?? "").trim();
const bad = (res, message) => res.status(400).json({ message });
const missing = (res, message = "Not found.") => res.status(404).json({ message });

function today() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function isDate(s) {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(new Date(s + "T00:00:00").getTime());
}

/* ---------- current user ---------- */
router.get("/me", (req, res) => {
  const u = req.user;
  res.json({ id: u._id, email: u.email, name: u.name, role: u.role, course: u.course, section: u.section });
});

/* ---------- equipment ---------- */
function readEquipment(b) {
  const d = {
    name: str(b.name),
    cat: str(b.cat),
    serial: str(b.serial),
    room: str(b.room),
    cond: str(b.cond) || "Good",
    desc: str(b.desc),
    total: Number(b.total),
  };
  if (!d.name || !d.cat || !d.serial || !Number.isInteger(d.total) || d.total < 1)
    return { error: "Name, category, serial number and a quantity of 1 or more are required." };
  if (!d.room) return { error: "Please choose a lab room." };
  if (!CONDITIONS.includes(d.cond)) return { error: "Invalid condition." };
  return { d };
}

router.get("/equipment", async (_req, res) => {
  res.json(await Equipment.find().sort({ createdAt: 1 }));
});

router.get("/equipment/:id", async (req, res) => {
  const e = await Equipment.findById(req.params.id);
  if (!e) return missing(res, "Equipment not found.");
  res.json(e);
});

router.post("/equipment", requireAdmin, async (req, res) => {
  const { d, error } = readEquipment(req.body);
  if (error) return bad(res, error);
  res.status(201).json(await Equipment.create({ ...d, avail: d.total }));
});

router.put("/equipment/:id", requireAdmin, async (req, res) => {
  const { d, error } = readEquipment(req.body);
  if (error) return bad(res, error);
  const e = await Equipment.findById(req.params.id);
  if (!e) return missing(res, "Equipment not found.");
  // Changing the total shifts the available count by the same amount.
  e.avail = Math.max(0, Math.min(d.total, e.avail + (d.total - e.total)));
  Object.assign(e, d);
  res.json(await e.save());
});

router.delete("/equipment/:id", requireAdmin, async (req, res) => {
  const e = await Equipment.findByIdAndDelete(req.params.id);
  if (!e) return missing(res, "Equipment not found.");
  res.json({ ok: true });
});

/* ---------- borrow requests ---------- */
router.get("/requests", async (req, res) => {
  const filter = isAdminUser(req.user) ? {} : { uid: req.user._id, hidden: { $ne: true } };
  res.json(await BorrowRequest.find(filter).sort({ createdAt: 1 }));
});

router.get("/requests/:id", async (req, res) => {
  const r = await BorrowRequest.findById(req.params.id);
  const mine = r && String(r.uid) === String(req.user._id) && !r.hidden;
  if (!r || !(isAdminUser(req.user) || mine)) return missing(res, "Request not found.");
  res.json(r);
});

router.post("/requests", async (req, res) => {
  const b = req.body;
  const eq = await Equipment.findById(b.eq);
  const qty = Number(b.qty);
  const purpose = str(b.purpose);
  const need = str(b.need);
  const due = str(b.due);
  if (!eq) return bad(res, "Equipment not found.");
  if (!purpose) return bad(res, "Please enter a purpose.");
  if (!isDate(need)) return bad(res, "Please choose when you need it.");
  if (need < today()) return bad(res, "The date needed cannot be in the past.");
  if (!isDate(due)) return bad(res, "Please choose when you will return it.");
  if (due < need) return bad(res, "The return date cannot be before the date needed.");
  if (!Number.isInteger(qty) || qty < 1) return bad(res, "Quantity must be at least 1.");
  if (eq.cond !== "Good") return bad(res, "This equipment is not available for borrowing.");
  if (qty > eq.avail) return bad(res, "Only " + eq.avail + " available.");

  const created = await BorrowRequest.create({
    uid: req.user._id,
    user: req.user.name,
    role: req.user.role,
    course: req.user.course || "",
    section: req.user.section || "",
    eq: eq._id,
    eqName: eq.name,
    qty,
    purpose,
    req: today(),
    need,
    due,
  });
  res.status(201).json(created);
});

// Moves a request from one status to another only if it is currently in `from`.
const move = (id, from, patch) =>
  BorrowRequest.findOneAndUpdate({ _id: id, st: from }, patch, { returnDocument: "after" });

router.post("/requests/:id/approve", requireAdmin, async (req, res) => {
  const r = await BorrowRequest.findById(req.params.id);
  if (!r) return missing(res, "Request not found.");
  if (r.st !== "Pending") return bad(res, "Only pending requests can be approved.");
  const eq = await Equipment.findById(r.eq);
  if (!eq || r.qty > eq.avail) return bad(res, "Not enough quantity available to approve this request.");
  const updated = await move(r._id, "Pending", { st: "Approved" });
  if (!updated) return bad(res, "This request was already updated.");
  res.json(updated);
});

router.post("/requests/:id/reject", requireAdmin, async (req, res) => {
  const reason = str(req.body.reason).slice(0, 500);
  if (!reason) return bad(res, "Please enter a reason for rejecting.");
  const updated = await move(req.params.id, "Pending", { st: "Rejected", reason });
  if (!updated) return bad(res, "Only pending requests can be rejected.");
  res.json(updated);
});

// A user can cancel their own request while it is still pending.
router.post("/requests/:id/cancel", async (req, res) => {
  const updated = await BorrowRequest.findOneAndUpdate(
    { _id: req.params.id, uid: req.user._id, st: "Pending" },
    { st: "Cancelled" },
    { returnDocument: "after" }
  );
  if (!updated) return bad(res, "Only your own pending requests can be cancelled.");
  res.json(updated);
});

// Delete a finished request (Returned, Rejected or Cancelled).
// Admin: really removes it from the database.
// Student/Professor: only hides it from their own My Records page (admin still sees it).
router.delete("/requests/:id", async (req, res) => {
  const filter = { _id: req.params.id, st: { $in: ["Returned", "Rejected", "Cancelled"] } };
  let done;
  if (isAdminUser(req.user)) done = await BorrowRequest.findOneAndDelete(filter);
  else done = await BorrowRequest.findOneAndUpdate({ ...filter, uid: req.user._id }, { hidden: true });
  if (!done) return bad(res, "Only returned, rejected or cancelled requests can be deleted.");
  res.json({ ok: true });
});

router.post("/requests/:id/borrow", requireAdmin, async (req, res) => {
  const r = await move(req.params.id, "Approved", { st: "Borrowed" });
  if (!r) return bad(res, "Only approved requests can be handed over.");
  const taken = await Equipment.findOneAndUpdate(
    { _id: r.eq, avail: { $gte: r.qty } },
    { $inc: { avail: -r.qty } }
  );
  if (!taken) {
    await BorrowRequest.updateOne({ _id: r._id }, { st: "Approved" });
    return bad(res, "Not enough stock to hand over right now.");
  }
  res.json(r);
});

router.post("/requests/:id/return", requireAdmin, async (req, res) => {
  const cond = str(req.body.cond);
  const ret = str(req.body.ret) || today();
  if (!["Good", "Damaged"].includes(cond)) return bad(res, "Choose the return condition.");
  if (!isDate(ret)) return bad(res, "Please enter a valid return date.");
  const r = await move(req.params.id, "Borrowed", { st: "Returned", ret, cond });
  if (!r) return bad(res, "Only borrowed items can be returned.");
  // Good items go back into stock; damaged ones are flagged and stay out of stock.
  await Equipment.updateOne({ _id: r.eq }, cond === "Good" ? { $inc: { avail: r.qty } } : { cond: "Damaged" });
  res.json(r);
});

/* ---------- issues ---------- */
router.get("/issues", async (req, res) => {
  const filter = isAdminUser(req.user) ? {} : { uid: req.user._id, hidden: { $ne: true } };
  res.json(await Issue.find(filter).sort({ createdAt: 1 }));
});

router.get("/issues/:id", async (req, res) => {
  const i = await Issue.findById(req.params.id);
  const mine = i && String(i.uid) === String(req.user._id) && !i.hidden;
  if (!i || !(isAdminUser(req.user) || mine)) return missing(res, "Issue not found.");
  res.json(i);
});

router.post("/issues", async (req, res) => {
  const b = req.body;
  const cat = str(b.cat);
  const d = { type: str(b.type), item: str(b.item), room: str(b.room), sw: str(b.sw), desc: str(b.desc) };
  if (!["Hardware", "Software"].includes(cat)) return bad(res, "Choose an issue category.");
  if (!d.item) return bad(res, "Please enter the affected equipment or computer.");
  if (!d.type || !d.room) return bad(res, "Please choose the issue type and room.");
  if (cat === "Software" && !d.sw) return bad(res, "Please fill in the software name and a description.");
  if (!d.desc) return bad(res, "Please fill in a description.");
  if (cat === "Hardware") d.sw = "";

  res.status(201).json(
    await Issue.create({ ...d, cat, uid: req.user._id, by: req.user.name, date: today() })
  );
});

router.patch("/issues/:id", requireAdmin, async (req, res) => {
  const st = str(req.body.st);
  if (!ISSUE_STATUSES.includes(st)) return bad(res, "Invalid status.");
  const updated = await Issue.findByIdAndUpdate(req.params.id, { st }, { returnDocument: "after" });
  if (!updated) return missing(res, "Issue not found.");
  res.json(updated);
});

// Delete an issue report.
// Admin: really removes it from the database (only Resolved / Unrepairable).
// Student/Professor: only hides their own report from My Records (not while In progress).
router.delete("/issues/:id", async (req, res) => {
  let done;
  if (isAdminUser(req.user))
    done = await Issue.findOneAndDelete({ _id: req.params.id, st: { $in: ["Resolved", "Unrepairable"] } });
  else
    done = await Issue.findOneAndUpdate(
      { _id: req.params.id, uid: req.user._id, st: { $ne: "In progress" } },
      { hidden: true }
    );
  if (!done) return bad(res, "This issue report cannot be deleted.");
  res.json({ ok: true });
});

export default router;