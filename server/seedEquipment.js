// Adds starter equipment to the database. Safe to run more than once:
// items whose serial number already exists are skipped.
// Usage:  node seedEquipment.js
import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import "dotenv/config";
import mongoose from "mongoose";
import Equipment from "./models/Equipment.js";

// [name, category, serial, room, total]
const ITEMS = [
  ["Arduino Uno R3 Kit", "Electronics", "AR-0012", "CEIT Lab 2", 10],
  ["Digital Multimeter", "Electronics", "MM-0021", "CEIT Lab 2", 6],
  ["Breadboard Set", "Electronics", "BB-0007", "CEIT Lab 2", 15],

  ["Desktop PC", "Computer", "PC-0005", "CEIT Lab 3", 1],
  ["Laptop", "Computer", "LT-0003", "CEIT Lab 1", 4],
  ["Raspberry Pi 4 Kit", "Computer", "RP-0002", "CEIT Lab 3", 5],

  ["Projector", "AV", "PJ-0003", "CEIT Lab 1", 2],
  ["Wireless Microphone", "AV", "MC-0004", "CEIT Lab 1", 3],
  ["Portable Speaker", "AV", "SP-0006", "CEIT Lab 2", 2],

  ["Network Switch (24-port)", "Networking", "NS-0001", "CEIT Lab 3", 3],
  ["Wireless Router", "Networking", "WR-0008", "CEIT Lab 3", 4],
  ["LAN Cable Tester", "Networking", "LC-0010", "CEIT Lab 3", 5],

  ["Soldering Iron Kit", "Tools", "SI-0009", "CEIT Lab 2", 6],
  ["Screwdriver Set", "Tools", "SD-0011", "CEIT Lab 2", 8],
  ["Crimping Tool", "Tools", "CT-0013", "CEIT Lab 3", 4],

  ["Extension Cord", "Other", "EC-0014", "CEIT Lab 1", 10],
  ["Whiteboard Marker Set", "Other", "WM-0015", "CEIT Lab 1", 12],
  ["Anti-static Wrist Strap", "Other", "AS-0016", "CEIT Lab 2", 10],
];

await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });

let added = 0;
for (const [name, cat, serial, room, total] of ITEMS) {
  if (await Equipment.exists({ serial })) {
    console.log("Skipped (already exists):", serial, name);
    continue;
  }
  await Equipment.create({ name, cat, serial, room, total, avail: total, cond: "Good", desc: "" });
  added++;
  console.log("Added:", serial, name);
}

console.log(`Done. ${added} added, ${ITEMS.length - added} skipped.`);
await mongoose.disconnect();