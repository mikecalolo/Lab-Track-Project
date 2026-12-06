// Creates (or promotes) an Admin account.
// Usage:  node createAdmin.js admin@cvsu.edu.ph "Lab Admin" YourPassword123
import dns from "node:dns";
import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "./models/User.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]); // same fix seedEquipment.js uses for Atlas

const [email, name, password] = process.argv.slice(2);
if (!email || !name || !password || password.length < 8) {
  console.log('Usage: node createAdmin.js <email> "<full name>" <password (8+ characters)>');
  process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
await User.findOneAndUpdate(
  { email: email.toLowerCase() },
  { email: email.toLowerCase(), name, role: "Admin", passwordHash: await bcrypt.hash(password, 10) },
  { upsert: true }
);
console.log("Admin account ready:", email.toLowerCase());
await mongoose.disconnect();