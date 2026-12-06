import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import { signToken } from "./auth.js";
import apiRouter from "./routes.js";

const app = express();
app.use(express.json());

app.post("/api/register", async (req, res) => {
  const { name = "", email = "", password = "", role, course = "", section = "" } = req.body;
  const nm = String(name).trim().replace(/\s+/g, " ");
  const em = String(email).trim().toLowerCase();
  const isStudent = role !== "Professor";
  const cs = String(course).trim();
  const sec = String(section).trim();
  const errors = {};

  if (!nm) errors.name = "Please enter your full name.";
  if (isStudent && !cs) errors.course = "Please enter your course.";
  if (isStudent && !sec) errors.section = "Please enter your section.";

  if (!/^[^\s@]+@cvsu\.edu\.ph$/.test(em))
    errors.email = "Please use your CvSU email (@cvsu.edu.ph).";
  else if (await User.exists({ email: em }))
    errors.email = "An account is already registered with this CvSU email address.";

  if (String(password).length < 8)
    errors.pw = "Password must be at least 8 characters.";

  if (Object.keys(errors).length) return res.status(400).json({ errors });

  await User.create({
    name: nm,
    email: em,
    passwordHash: await bcrypt.hash(String(password), 10),
    role: isStudent ? "Student" : "Professor",
    course: isStudent ? cs : "",
    section: isStudent ? sec : "",
  });
  res.status(201).json({ ok: true });
});

app.post("/api/login", async (req, res) => {
  const em = String(req.body.email || "").trim().toLowerCase();
  const user = await User.findOne({ email: em });
  const ok = user && (await bcrypt.compare(String(req.body.password || ""), user.passwordHash));
  if (!ok) return res.status(401).json({ message: "Invalid email or password." });
  res.json({
    token: signToken(user._id),
    user: {
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      course: user.course,
      section: user.section,
    },
  });
});

app.use("/api", apiRouter);

// Unknown API route -> JSON 404
app.use("/api", (_req, res) => res.status(404).json({ message: "Not found." }));

app.use((err, req, res, next) => {
  if (err.name === "CastError") return res.status(404).json({ message: "Not found." });
  if (err.name === "ValidationError") return res.status(400).json({ message: "Invalid input." });
  if (err.status && err.status < 500) return res.status(err.status).json({ message: "Bad request." });
  console.error(err);
  res.status(500).json({ message: "Server error." });
});

console.log("Connecting to MongoDB...");
try {
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
} catch (err) {
  console.error("Could not connect:", err.message);
  process.exit(1);
}
console.log("MongoDB connected");
// Older versions had a unique username index that would block new sign-ups.
await User.collection.dropIndex("usernameLower_1").catch(() => {});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log("API running on http://localhost:" + port));