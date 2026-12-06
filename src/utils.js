export const ROOMS = ["CEIT Lab 1", "CEIT Lab 2", "CEIT Lab 3"];
export const CONDITIONS = ["Good", "Damaged", "Under repair"];
export const EQUIPMENT_CATEGORIES = ["Electronics", "Computer", "AV", "Networking", "Tools", "Other"];
export const ISSUE_STATUSES = ["Reported", "In progress", "Resolved", "Unrepairable"];
export const ISSUE_TYPES = {
  Hardware: ["Broken screen", "Keyboard / mouse", "No power", "Network port", "Other"],
  Software: ["Missing software", "Not opening / crashing", "License / activation", "Other"],
};

// [route, label]
export const MENU = {
  user: [
    ["/equipment", "Check Equipment"],
    ["/borrow", "Borrow Equipment"],
    ["/report", "Report Issue"],
    ["/records", "My Records"],
  ],
  admin: [
    ["/dashboard", "Dashboard"],
    ["/inventory", "Manage Inventory"],
    ["/requests", "Review Requests"],
    ["/returns", "Record Returns"],
    ["/issues", "Monitor Issues"],
    ["/history", "History"],
  ],
};

const ADMIN_TITLES = {
  "/inventory": "Equipment Inventory",
  "/requests": "Borrowing Requests",
  "/returns": "Borrowed Items",
  "/issues": "Reported Issues",
};

export function pageTitle(pathname, admin) {
  const items = MENU[admin ? "admin" : "user"];
  const hit = items.find(([to]) => pathname === to || pathname.startsWith(to + "/"));
  if (!hit) return "LabTrack";
  return (admin && ADMIN_TITLES[hit[0]]) || hit[1];
}

const BADGE_CLASS = {
  Good: "ok",
  Damaged: "er",
  "Under repair": "inf",
  Pending: "pe",
  Approved: "ok",
  Borrowed: "inf",
  Returned: "gr",
  Rejected: "er",
  Cancelled: "gr",
  Overdue: "er",
  Reported: "pe",
  "In progress": "inf",
  Resolved: "ok",
  Unrepairable: "er",
  Hardware: "er",
  Software: "inf",
};
export const badgeClass = (status) => BADGE_CLASS[status] || "gr";

export const isAdmin = (user) => String((user && user.role) || "").toLowerCase() === "admin";

export function todayStr() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// "2026-12-05" -> "12/05/2026"
export function fmtDate(d) {
  if (!d) return "—";
  const [y, m, day] = d.split("-");
  return `${m}/${day}/${y}`;
}

// "2026-12-05" -> "12/05"
export function fmtShort(d) {
  if (!d) return "—";
  const [, m, day] = d.split("-");
  return `${m}/${day}`;
}

// A borrowed item past its return date is shown as Overdue.
export function displayStatus(r) {
  return r.st === "Borrowed" && r.due < todayStr() ? "Overdue" : r.st;
}

export const courseSection = (r) => [r.course, r.section].filter(Boolean).join(" · ") || "—";
export const isBorrowable = (e) => e.avail > 0 && e.cond === "Good";
export const equipmentName = (list, id, fallback) =>
  (list.find((e) => e.id === id) || {}).name || fallback || "(deleted)";

export function inRange(dateStr, range) {
  if (!range) return true;
  const today = new Date(todayStr() + "T00:00:00");
  let from;
  if (range === "Last 7 days") {
    from = new Date(today);
    from.setDate(from.getDate() - 7);
  } else if (range === "Last 30 days") {
    from = new Date(today);
    from.setDate(from.getDate() - 30);
  } else {
    from = new Date(today.getFullYear(), today.getMonth(), 1);
  }
  const x = new Date(dateStr + "T00:00:00");
  return x >= from && x <= today;
}