import crypto from "node:crypto";
import User from "./models/User.js";

// Set JWT_SECRET in server/.env so logins survive a server restart.
const SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString("hex");
if (!process.env.JWT_SECRET)
  console.warn("JWT_SECRET is not set in server/.env. Users will be logged out whenever the server restarts.");

const TOKEN_LIFETIME_MS = 8 * 60 * 60 * 1000;

function sign(body) {
  return crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
}

export function signToken(userId) {
  const body = Buffer.from(JSON.stringify({ id: String(userId), exp: Date.now() + TOKEN_LIFETIME_MS })).toString("base64url");
  return body + "." + sign(body);
}

function readToken(token) {
  const [body, sig] = String(token || "").split(".");
  if (!body || !sig) return null;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(body));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString());
    return payload.exp > Date.now() ? payload : null;
  } catch {
    return null;
  }
}

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const payload = readToken(header.startsWith("Bearer ") ? header.slice(7) : "");
  const user = payload && (await User.findById(payload.id));
  if (!user) return res.status(401).json({ message: "Please sign in again." });
  req.user = user;
  next();
}

export function isAdminUser(user) {
  return String(user.role || "").toLowerCase() === "admin";
}

export function requireAdmin(req, res, next) {
  if (!isAdminUser(req.user)) return res.status(403).json({ message: "Admin access required." });
  next();
}