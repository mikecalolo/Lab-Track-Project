/* eslint-disable */
let started = false;
export function initLabTrack() {
  if (started) return;
  started = true;

var TODAY = "2026-11-24";
var S = {
  user: null,
  view: "",
  menu: false,
  nid: 100,
  f: { q: "", cat: "", av: "" },
  inv: { q: "", cat: "", cond: "" },
  hist: "b",
  hq: "",
  hr: "",
  iss: { st: "", cat: "" },
  sel: 0,
  cat: "Hardware",
  msg: "",
  eq: [
    {
      id: 1,
      name: "Arduino Uno R3 Kit",
      cat: "Electronics",
      serial: "AR-0012",
      room: "CEIT Lab 2",
      total: 10,
      avail: 8,
      cond: "Good",
    },
    {
      id: 2,
      name: "Projector",
      cat: "AV",
      serial: "PJ-0003",
      room: "CEIT Lab 1",
      total: 2,
      avail: 0,
      cond: "Under repair",
    },
    {
      id: 3,
      name: "Desktop PC-05",
      cat: "Computer",
      serial: "PC-0005",
      room: "CEIT Lab 3",
      total: 1,
      avail: 1,
      cond: "Good",
    },
    {
      id: 4,
      name: "Multimeter",
      cat: "Electronics",
      serial: "MM-0021",
      room: "CEIT Lab 2",
      total: 6,
      avail: 6,
      cond: "Good",
    },
  ],
  rq: [
    {
      id: 1,
      uid: 1,
      user: "E. Benito",
      role: "Student",
      eq: 1,
      qty: 1,
      purpose: "Class activity",
      req: "2026-11-11",
      due: "2026-11-18",
      st: "Pending",
      ret: "",
      cond: "",
    },
    {
      id: 2,
      uid: 1,
      user: "E. Benito",
      role: "Student",
      eq: 4,
      qty: 2,
      purpose: "Circuits lab",
      req: "2026-11-02",
      due: "2026-11-09",
      st: "Returned",
      ret: "2026-11-09",
      cond: "Good",
    },
    {
      id: 3,
      uid: 2,
      user: "Prof. Reyes",
      role: "Professor",
      eq: 2,
      qty: 1,
      purpose: "Lecture",
      req: "2026-11-12",
      due: "2026-11-17",
      st: "Approved",
      ret: "",
      cond: "",
    },
    {
      id: 4,
      uid: 0,
      user: "M. Calolo",
      role: "Student",
      eq: 1,
      qty: 1,
      purpose: "Project",
      req: "2026-11-14",
      due: "2026-12-01",
      st: "Borrowed",
      ret: "",
      cond: "",
    },
    {
      id: 5,
      uid: 0,
      user: "A. Samson",
      role: "Student",
      eq: 2,
      qty: 1,
      purpose: "Presentation",
      req: "2026-11-03",
      due: "2026-11-10",
      st: "Borrowed",
      ret: "",
      cond: "",
    },
  ],
  is: [
    {
      id: 1,
      uid: 1,
      cat: "Software",
      type: "Missing software",
      item: "Desktop PC-05",
      room: "CEIT Lab 3",
      sw: "VS Code",
      by: "E. Benito",
      date: "2026-11-08",
      st: "In progress",
      desc: "VS Code not installed.",
    },
    {
      id: 2,
      uid: 0,
      cat: "Hardware",
      type: "Broken screen",
      item: "PC-12",
      room: "CEIT Lab 1",
      sw: "",
      by: "E. Layosa",
      date: "2026-11-09",
      st: "Reported",
      desc: "Cracked display.",
    },
  ],
};
var TYPES = {
  Hardware: [
    "Broken screen",
    "Keyboard / mouse",
    "No power",
    "Network port",
    "Other",
  ],
  Software: [
    "Missing software",
    "Not opening / crashing",
    "License / activation",
    "Other",
  ],
};
var ROOMS = ["CEIT Lab 1", "CEIT Lab 2", "CEIT Lab 3"],
  COND = ["Good", "Damaged", "Under repair"];
var MENU = {
  user: [
    ["equipment", "Check Equipment"],
    ["borrow", "Borrow Equipment"],
    ["report", "Report Issue"],
    ["records", "My Records"],
  ],
  admin: [
    ["dashboard", "Dashboard"],
    ["inventory", "Manage Inventory"],
    ["requests", "Review Requests"],
    ["returns", "Record Returns"],
    ["issues", "Monitor Issues"],
    ["history", "History"],
  ],
};
var BD = {
  Good: "ok",
  Damaged: "er",
  "Under repair": "inf",
  Pending: "pe",
  Approved: "ok",
  Borrowed: "inf",
  Returned: "gr",
  Rejected: "er",
  Overdue: "er",
  Reported: "pe",
  "In progress": "inf",
  Resolved: "ok",
  Unrepairable: "er",
  Hardware: "er",
  Software: "inf",
};
var $ = function (s) {
  return document.querySelector(s);
};
function isAdmin(u) {
  return String((u && u.role) || "").toLowerCase() === "admin";
}
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
}
function bd(s) {
  return '<span class="bd ' + (BD[s] || "gr") + '">' + esc(s) + "</span>";
}
function fd(d) {
  if (!d) return "—";
  var p = d.split("-");
  return p[1] + "/" + p[2] + "/" + p[0];
}
function fs(d) {
  if (!d) return "—";
  var p = d.split("-");
  return p[1] + "/" + p[2];
}
function inRange(d) {
  if (!S.hr) return true;
  var t = new Date(TODAY + "T00:00:00"),
    from;
  if (S.hr === "Last 7 days") {
    from = new Date(t);
    from.setDate(from.getDate() - 7);
  } else if (S.hr === "Last 30 days") {
    from = new Date(t);
    from.setDate(from.getDate() - 30);
  } else from = new Date(t.getFullYear(), t.getMonth(), 1);
  var x = new Date(d + "T00:00:00");
  return x >= from && x <= t;
}
function eqn(id) {
  var e = S.eq.filter(function (x) {
    return x.id == id;
  })[0];
  return e ? e.name : "(deleted)";
}
function eqo(id) {
  return S.eq.filter(function (x) {
    return x.id == id;
  })[0];
}
function stat(r) {
  return r.st === "Borrowed" && r.due < TODAY ? "Overdue" : r.st;
}
function opts(a, sel, blank) {
  return (
    (blank ? '<option value="">' + blank + "</option>" : "") +
    a
      .map(function (x) {
        return (
          "<option" + (x == sel ? " selected" : "") + ">" + esc(x) + "</option>"
        );
      })
      .join("")
  );
}
function eqopts(sel) {
  return S.eq
    .map(function (e) {
      return (
        '<option value="' +
        e.id +
        '"' +
        (e.id == sel ? " selected" : "") +
        ">" +
        esc(e.name) +
        "</option>"
      );
    })
    .join("");
}
function cats() {
  return S.eq
    .map(function (e) {
      return e.cat;
    })
    .filter(function (v, i, a) {
      return a.indexOf(v) === i;
    });
}
function tbl(h, rows) {
  return (
    '<div class="tw"><table><tr>' +
    h
      .map(function (x) {
        return "<th>" + x + "</th>";
      })
      .join("") +
    "</tr>" +
    (rows ||
      '<tr><td colspan="' +
        h.length +
        '" style="color:var(--m)">No records found.</td></tr>') +
    "</table></div>"
  );
}
function flow(a) {
  return (
    '<div class="flow">' +
    a
      .map(function (x, i) {
        return (
          (i ? "<i>" + (x === "|" ? "|" : "→") + "</i>" : "") +
          (x === "|" ? "" : bd(x))
        );
      })
      .join("") +
    "</div>"
  );
}
function dflow(a) {
  var h = "";
  a.forEach(function (x, i) {
    h +=
      (i ? "<i>" + (x[0] === "|" ? "|" : "→") + "</i>" : "") +
      bd(x.replace("|", ""));
  });
  return '<div class="flow">' + h + "</div>";
}

/* ---------- login / logout ---------- */
async function login() {
  var e = $("#em").value.trim().toLowerCase(),
    p = $("#pw").value;
  var u = null;
  try {
    var res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: e, password: p }),
    });
    if (res.ok) u = (await res.json()).user;
  } catch (err) {}
  if (!u) {
    $("#lerr").hidden = false;
    return;
  }
  $("#lerr").hidden = true;
  u.id = u.id || u._id;
  u.name = u.name || u.username || u.email;
  u.short = u.short || u.username || u.name;
  S.user = u;
  S.view = isAdmin(u) ? "dashboard" : "equipment";
  S.msg = "";
  S.menu = false;
  $("#login").hidden = true;
  $("#app").hidden = false;
  render();
}
function logout() {
  S.menu = false;
  S.user = null;
  $("#app").hidden = true;
  $("#login").hidden = false;
  $("#pw").value = "";
}

/* ---------- shell ---------- */
function render() {
  var u = S.user,
    adm = isAdmin(u),
    m = MENU[adm ? "admin" : "user"];
  var title = m.filter(function (x) {
    return x[0] === S.view;
  })[0][1];
  var TITLES = {
    inventory: "Equipment Inventory",
    requests: "Borrowing Requests",
    returns: "Borrowed Items",
    issues: "Reported Issues",
  };
  if (adm && TITLES[S.view]) title = TITLES[S.view];
  var right = adm
    ? S.view === "dashboard"
      ? '<span class="user">' + esc(u.name) + "</span>"
      : S.view === "inventory"
      ? '<button class="btn y" data-act="eqForm" data-id="0">+ Add Equipment</button>'
      : ""
    : '<span class="user">' + esc(u.name) + " · " + u.role + "</span>";
  $("#app").innerHTML =
    '<div class="mbar"><button class="burger" data-act="openMenu" aria-label="Open menu">☰</button>' +
    '<div class="logo">Lab<span>Track</span></div><span class="mrole">' +
    u.role +
    "</span></div>" +
    '<div class="scrim' +
    (S.menu ? " show" : "") +
    '" data-act="closeMenu"></div>' +
    '<nav class="side' +
    (S.menu ? " open" : "") +
    '"><div class="logo"><div>Lab<span>Track</span>' +
    (adm ? " <small>ADMIN</small>" : "") +
    '</div><button class="x" data-act="closeMenu" aria-label="Close menu">✕</button></div>' +
    m
      .map(function (x) {
        return (
          '<button class="i' +
          (x[0] === S.view ? " on" : "") +
          '" data-act="nav" data-v="' +
          x[0] +
          '">' +
          x[1] +
          "</button>"
        );
      })
      .join("") +
    '<button class="i out" data-act="logout">Log out</button></nav>' +
    '<main class="main"><div class="top"><h3>' +
    title +
    "</h3>" +
    right +
    '</div><div id="view">' +
    V[S.view]() +
    "</div></main>";
}
function go(v) {
  S.view = v;
  S.msg = "";
  S.menu = false;
  render();
  window.scrollTo(0, 0);
}

/* ---------- views ---------- */
var V = {
  equipment: function () {
    return (
      '<div class="row"><input id="fq" placeholder="Search equipment…" value="' +
      esc(S.f.q) +
      '"><select id="fc">' +
      opts(cats(), S.f.cat, "All categories") +
      '</select><select id="fa">' +
      opts(["Available", "Unavailable"], S.f.av, "Any availability") +
      '</select></div><div id="eqt">' +
      eqTable() +
      "</div>"
    );
  },
  borrow: function () {
    var e = eqo(S.sel) || S.eq[0];
    S.sel = e ? e.id : 0;
    return (
      '<div class="grid g2"><div class="card"><h4>Request Details</h4>' +
      (S.msg || "") +
      '<label>Equipment</label><select id="bq">' +
      eqopts(S.sel) +
      '</select><label>Quantity</label><input id="bn" type="number" min="1" value="1"><label>Purpose</label><textarea id="bp" rows="3" placeholder="Class activity…"></textarea><label>Due date</label><input id="bd" type="date" min="' +
      TODAY +
      '">' +
      '<button class="btn" data-act="submitReq">Submit Request</button> <button class="btn o" data-act="nav" data-v="equipment">Cancel</button></div><div class="card"><h4>Selected Item</h4><div id="sel">' +
      selInfo() +
      "</div></div></div>"
    );
  },
  report: function () {
    var c = S.cat,
      sw = c === "Software";
    return (
      '<div class="card" style="max-width:540px"><h4>Report an Issue</h4>' +
      (S.msg || "") +
      '<label>Issue category</label><div class="radio"><span class="bd ' +
      (sw ? "gr" : "ok") +
      '" data-act="cat" data-c="Hardware">' +
      (sw ? "○" : "●") +
      ' Hardware problem</span><span class="bd ' +
      (sw ? "ok" : "gr") +
      '" data-act="cat" data-c="Software">' +
      (sw ? "●" : "○") +
      " Software problem</span></div>" +
      '<label>Issue type</label><select id="rt">' +
      opts(TYPES[c]) +
      "</select><label>" +
      (sw ? "Affected computer" : "Affected equipment / computer") +
      '</label><select id="ri">' +
      S.eq
        .map(function (e) {
          return "<option>" + esc(e.name) + "</option>";
        })
        .join("") +
      '</select><label>Laboratory room</label><select id="rr">' +
      opts(ROOMS) +
      "</select>" +
      (sw
        ? '<label>Software name</label><input id="rs" placeholder="e.g. Visual Studio Code">'
        : "") +
      '<label>Description</label><textarea id="rd" rows="3" placeholder="Describe the problem…"></textarea>' +
      '<button class="btn" data-act="submitIss">Submit Report</button> <button class="btn o" data-act="nav" data-v="equipment">Cancel</button></div>'
    );
  },
  records: function () {
    var id = S.user.id;
    var a = S.rq
      .filter(function (r) {
        return r.uid === id;
      })
      .map(function (r) {
        return (
          "<tr><td>" +
          esc(eqn(r.eq)) +
          "</td><td>" +
          r.qty +
          "</td><td>" +
          fd(r.req) +
          "</td><td>" +
          fd(r.due) +
          "</td><td>" +
          bd(stat(r)) +
          "</td></tr>"
        );
      })
      .join("");
    var b = S.is
      .filter(function (r) {
        return r.uid === id;
      })
      .map(function (r) {
        return (
          "<tr><td>" +
          bd(r.cat) +
          "</td><td>" +
          esc(r.type) +
          "</td><td>" +
          esc(r.item) +
          " · " +
          esc(r.room) +
          "</td><td>" +
          fd(r.date) +
          "</td><td>" +
          bd(r.st) +
          "</td></tr>"
        );
      })
      .join("");
    return (
      '<div class="card"><h4>My Borrow Requests</h4>' +
      tbl(["Equipment", "Qty", "Requested", "Due", "Status"], a) +
      '</div><div class="card"><h4>My Issue Reports</h4>' +
      tbl(["Category", "Issue type", "Item / Room", "Date", "Status"], b) +
      "</div>"
    );
  },
  dashboard: function () {
    var tot = 0,
      av = 0;
    S.eq.forEach(function (e) {
      tot += e.total;
      av += e.avail;
    });
    var pe = S.rq.filter(function (r) {
        return r.st === "Pending";
      }).length,
      od = S.rq.filter(function (r) {
        return stat(r) === "Overdue";
      }).length,
      oi = S.is.filter(function (i) {
        return i.st === "Reported" || i.st === "In progress";
      }).length;
    return (
      '<div class="grid g4"><div class="stat"><b>' +
      tot +
      '</b><span>Total equipment</span></div><div class="stat bl"><b>' +
      av +
      '</b><span>Available</span></div><div class="stat y"><b>' +
      pe +
      '</b><span>Pending requests</span></div><div class="stat r"><b>' +
      (od + oi) +
      "</b><span>Overdue / open issues</span></div></div>" +
      '<div class="grid g2" style="margin-top:12px"><div class="card"><h4>Recent Borrowing Activity</h4>' +
      tbl(
        ["User", "Item", "Status"],
        S.rq
          .slice(-5)
          .reverse()
          .map(function (r) {
            return (
              "<tr><td>" +
              esc(r.user) +
              "</td><td>" +
              esc(eqn(r.eq)) +
              "</td><td>" +
              bd(stat(r)) +
              "</td></tr>"
            );
          })
          .join("")
      ) +
      '</div><div class="card"><h4>Recent Issue Activity</h4>' +
      tbl(
        ["Item", "Room", "Status"],
        S.is
          .slice(-5)
          .reverse()
          .map(function (r) {
            return (
              "<tr><td>" +
              esc(r.item) +
              "</td><td>" +
              esc(r.room) +
              "</td><td>" +
              bd(r.st) +
              "</td></tr>"
            );
          })
          .join("")
      ) +
      "</div></div>"
    );
  },
  inventory: function () {
    return (
      '<div class="row fl"><input id="iq" placeholder="Search…" value="' +
      esc(S.inv.q) +
      '"><select id="ic">' +
      opts(cats(), S.inv.cat, "All categories") +
      '</select><select id="id">' +
      opts(COND, S.inv.cond, "All conditions") +
      '</select></div><div id="invt">' +
      invTable() +
      "</div>"
    );
  },
  requests: function () {
    return (
      tbl(
        [
          "Requested by",
          "Role",
          "Equipment",
          "Qty",
          "Purpose",
          "Due",
          "Status",
          "Action",
        ],
        S.rq
          .map(function (r) {
            var a = "";
            if (r.st === "Pending")
              a =
                '<button class="btn" data-act="approve" data-id="' +
                r.id +
                '">Approve</button> <button class="btn r" data-act="reject" data-id="' +
                r.id +
                '">Reject</button>';
            else if (r.st === "Approved")
              a =
                '<button class="btn y" data-act="borrowed" data-id="' +
                r.id +
                '">Mark Borrowed</button>';
            return (
              "<tr><td>" +
              esc(r.user) +
              "</td><td>" +
              r.role +
              "</td><td>" +
              esc(eqn(r.eq)) +
              "</td><td>" +
              r.qty +
              "</td><td>" +
              esc(r.purpose) +
              "</td><td>" +
              fs(r.due) +
              "</td><td>" +
              bd(stat(r)) +
              "</td><td>" +
              a +
              "</td></tr>"
            );
          })
          .join("")
      ) +
      (S.msg || "") +
      dflow(["Pending", "Approved", "Borrowed", "Returned", "|Rejected"])
    );
  },
  returns: function () {
    return tbl(
      ["Borrower", "Equipment", "Qty", "Due date", "Status", ""],
      S.rq
        .filter(function (r) {
          return r.st === "Borrowed";
        })
        .map(function (r) {
          return (
            "<tr><td>" +
            esc(r.user) +
            "</td><td>" +
            esc(eqn(r.eq)) +
            "</td><td>" +
            r.qty +
            "</td><td>" +
            fs(r.due) +
            "</td><td>" +
            bd(stat(r)) +
            '</td><td><button class="btn" data-act="retForm" data-id="' +
            r.id +
            '">Record Return</button></td></tr>'
          );
        })
        .join("")
    );
  },
  issues: function () {
    return (
      '<div class="row fl"><select id="sf">' +
      opts(
        ["Reported", "In progress", "Resolved", "Unrepairable"],
        S.iss.st,
        "All statuses"
      ) +
      '</select><select id="cf">' +
      opts(["Hardware", "Software"], S.iss.cat, "All categories") +
      "</select></div>" +
      tbl(
        [
          "Category",
          "Issue type",
          "Item",
          "Room",
          "Software",
          "Reported by",
          "Date",
          "Status",
          "Update",
        ],
        S.is
          .filter(function (i) {
            return (
              (!S.iss.st || i.st === S.iss.st) &&
              (!S.iss.cat || i.cat === S.iss.cat)
            );
          })
          .map(function (i) {
            return (
              "<tr><td>" +
              bd(i.cat) +
              "</td><td>" +
              esc(i.type) +
              "</td><td>" +
              esc(i.item) +
              "</td><td>" +
              esc(i.room) +
              "</td><td>" +
              esc(i.sw || "—") +
              "</td><td>" +
              esc(i.by) +
              "</td><td>" +
              fs(i.date) +
              "</td><td>" +
              bd(i.st) +
              '</td><td><select data-chg="issst" data-id="' +
              i.id +
              '" style="margin:0">' +
              opts(
                ["Reported", "In progress", "Resolved", "Unrepairable"],
                "",
                "Set status"
              ) +
              "</select></td></tr>"
            );
          })
          .join("")
      ) +
      dflow(["Reported", "In progress", "Resolved", "|Unrepairable"])
    );
  },
  history: function () {
    var b = S.hist === "b";
    return (
      '<div class="row fl"><button class="btn' +
      (b ? "" : " o") +
      '" data-act="hist" data-h="b">Borrowing</button><button class="btn' +
      (b ? " o" : "") +
      '" data-act="hist" data-h="i">Issues</button><select id="hr">' +
      opts(["Last 7 days", "Last 30 days", "This month"], S.hr, "Date range") +
      '</select><input id="hq" placeholder="Search user / equipment…" value="' +
      esc(S.hq) +
      '"></div><div id="hist">' +
      histTable() +
      "</div>"
    );
  },
};

function eqTable() {
  var f = S.f,
    q = f.q.toLowerCase();
  return tbl(
    ["Equipment", "Category", "Lab Room", "Qty Available", "Condition", ""],
    S.eq
      .filter(function (e) {
        return (
          (!q || e.name.toLowerCase().indexOf(q) > -1) &&
          (!f.cat || e.cat === f.cat) &&
          (!f.av ||
            (f.av === "Available") === (e.avail > 0 && e.cond === "Good"))
        );
      })
      .map(function (e) {
        var ok = e.avail > 0 && e.cond === "Good";
        return (
          "<tr><td>" +
          esc(e.name) +
          "</td><td>" +
          esc(e.cat) +
          "</td><td>" +
          esc(e.room) +
          "</td><td>" +
          e.avail +
          " / " +
          e.total +
          "</td><td>" +
          bd(e.cond) +
          "</td><td>" +
          (ok
            ? '<button class="btn y" data-act="borrowEq" data-id="' +
              e.id +
              '">Borrow</button>'
            : '<button class="btn" disabled>Unavailable</button>') +
          "</td></tr>"
        );
      })
      .join("")
  );
}
function selInfo() {
  var e = eqo(S.sel);
  return e
    ? "<p style='margin:0'>" +
        esc(e.name) +
        "<br>Lab: " +
        esc(e.room) +
        "<br>Available: " +
        e.avail +
        " of " +
        e.total +
        "<br>Condition: " +
        bd(e.cond) +
        "</p>"
    : "No equipment.";
}
function invTable() {
  var f = S.inv,
    q = f.q.toLowerCase();
  return tbl(
    [
      "Name",
      "Category",
      "Serial No.",
      "Lab Room",
      "Total",
      "Avail.",
      "Condition",
      "Actions",
    ],
    S.eq
      .filter(function (e) {
        return (
          (!q || (e.name + e.serial).toLowerCase().indexOf(q) > -1) &&
          (!f.cat || e.cat === f.cat) &&
          (!f.cond || e.cond === f.cond)
        );
      })
      .map(function (e) {
        return (
          "<tr><td>" +
          esc(e.name) +
          "</td><td>" +
          esc(e.cat) +
          "</td><td>" +
          esc(e.serial) +
          "</td><td>" +
          esc(e.room) +
          "</td><td>" +
          e.total +
          "</td><td>" +
          e.avail +
          "</td><td>" +
          bd(e.cond) +
          '</td><td><button class="btn o" data-act="eqForm" data-id="' +
          e.id +
          '">Edit</button> <button class="btn r" data-act="delEq" data-id="' +
          e.id +
          '">Delete</button></td></tr>'
        );
      })
      .join("")
  );
}
function histTable() {
  var q = S.hq.toLowerCase();
  if (S.hist === "b")
    return tbl(
      [
        "User",
        "Equipment",
        "Qty",
        "Requested",
        "Due",
        "Returned",
        "Condition",
        "Status",
      ],
      S.rq
        .filter(function (r) {
          return (
            inRange(r.req) &&
            (!q || (r.user + eqn(r.eq)).toLowerCase().indexOf(q) > -1)
          );
        })
        .map(function (r) {
          return (
            "<tr><td>" +
            esc(r.user) +
            "</td><td>" +
            esc(eqn(r.eq)) +
            "</td><td>" +
            r.qty +
            "</td><td>" +
            fs(r.req) +
            "</td><td>" +
            fs(r.due) +
            "</td><td>" +
            fs(r.ret) +
            "</td><td>" +
            esc(r.cond || "—") +
            "</td><td>" +
            bd(stat(r)) +
            "</td></tr>"
          );
        })
        .join("")
    );
  return tbl(
    ["User", "Category", "Type", "Item", "Room", "Date", "Status"],
    S.is
      .filter(function (r) {
        return (
          inRange(r.date) &&
          (!q || (r.by + r.item).toLowerCase().indexOf(q) > -1)
        );
      })
      .map(function (r) {
        return (
          "<tr><td>" +
          esc(r.by) +
          "</td><td>" +
          bd(r.cat) +
          "</td><td>" +
          esc(r.type) +
          "</td><td>" +
          esc(r.item) +
          "</td><td>" +
          esc(r.room) +
          "</td><td>" +
          fs(r.date) +
          "</td><td>" +
          bd(r.st) +
          "</td></tr>"
        );
      })
      .join("")
  );
}

/* ---------- modals ---------- */
function modal(h, cls) {
  var m = $("#modal");
  m.className = "modal";
  m.innerHTML =
    "<div" + (cls ? ' class="' + cls + '"' : "") + ">" + h + "</div>";
  m.hidden = false;
}
function closeM() {
  $("#modal").hidden = true;
}
function eqForm(id) {
  var e = eqo(id) || {
    name: "",
    cat: "",
    serial: "",
    room: ROOMS[0],
    total: 1,
    cond: "Good",
    desc: "",
  };
  modal(
    "<h4>" +
      (id ? "Edit" : "Add") +
      ' Equipment</h4><div id="merr" class="msg er" hidden></div>' +
      '<div class="grid g3"><div><label>Name</label><input id="mn" value="' +
      esc(e.name) +
      '"></div><div><label>Serial number</label><input id="ms" value="' +
      esc(e.serial) +
      '"></div><div><label>Total quantity</label><input id="mt" type="number" min="1" value="' +
      e.total +
      '"></div><div><label>Category</label><input id="mc" value="' +
      esc(e.cat) +
      '"></div><div><label>Lab room</label><select id="mr">' +
      opts(ROOMS, e.room) +
      '</select></div><div><label>Condition</label><select id="mo">' +
      opts(COND, e.cond) +
      '</select></div></div><label>Description</label><input id="md" value="' +
      esc(e.desc) +
      '"><button class="btn" data-act="saveEq" data-id="' +
      id +
      '">Save</button> <button class="btn o" data-act="closeM">Cancel</button>',
    "wide"
  );
}
function retForm(id) {
  var r = S.rq.filter(function (x) {
    return x.id == id;
  })[0];
  modal(
    '<h4>Record Return</h4><p style="margin:0 0 10px">' +
      esc(r.user) +
      " · " +
      esc(eqn(r.eq)) +
      " × " +
      r.qty +
      " · due " +
      fd(r.due) +
      '</p><label>Return condition</label><select id="rc">' +
      opts(["Good", "Damaged"]) +
      '</select><label>Date returned</label><input id="rd2" type="date" value="' +
      TODAY +
      '"><div id="late" class="msg er" hidden>Returned after due date → overdue recorded</div><button class="btn" data-act="confirmRet" data-id="' +
      id +
      '">Confirm Return</button> <button class="btn o" data-act="closeM">Cancel</button>'
  );
  var d = $("#rd2"),
    f = function () {
      $("#late").hidden = !(d.value && d.value > r.due);
    };
  d.oninput = f;
  f();
}

/* ---------- actions ---------- */
var A = {
  nav: function (d) {
    go(d.v);
  },
  openMenu: function () {
    S.menu = true;
    render();
  },
  closeMenu: function () {
    S.menu = false;
    render();
  },
  logout: logout,
  closeM: closeM,
  cat: function (d) {
    S.cat = d.c;
    S.msg = "";
    render();
  },
  hist: function (d) {
    S.hist = d.h;
    S.hq = "";
    render();
  },
  borrowEq: function (d) {
    S.sel = +d.id;
    go("borrow");
  },
  submitReq: function () {
    var e = eqo($("#bq").value),
      n = +$("#bn").value,
      p = $("#bp").value.trim(),
      d = $("#bd").value,
      err = "";
    if (!p) err = "Please enter a purpose.";
    else if (!d) err = "Please choose a due date.";
    else if (!(n >= 1)) err = "Quantity must be at least 1.";
    else if (n > e.avail) err = "Only " + e.avail + " available.";
    if (err) {
      S.msg = '<div class="msg er">' + err + "</div>";
      S.sel = e.id;
      render();
      return;
    }
    S.rq.push({
      id: ++S.nid,
      uid: S.user.id,
      user: S.user.short,
      role: S.user.role,
      eq: e.id,
      qty: n,
      purpose: p,
      req: TODAY,
      due: d,
      st: "Pending",
      ret: "",
      cond: "",
    });
    S.msg = '<div class="msg ok">✔ Request submitted. Status: Pending.</div>';
    S.sel = e.id;
    render();
  },
  submitIss: function () {
    var d = $("#rd").value.trim(),
      sw = S.cat === "Software" ? $("#rs").value.trim() : "";
    if (!d || (S.cat === "Software" && !sw)) {
      S.msg =
        '<div class="msg er">Please fill in ' +
        (S.cat === "Software" ? "the software name and " : "") +
        "a description.</div>";
      render();
      return;
    }
    S.is.push({
      id: ++S.nid,
      uid: S.user.id,
      cat: S.cat,
      type: $("#rt").value,
      item: $("#ri").value,
      room: $("#rr").value,
      sw: sw,
      by: S.user.short,
      date: TODAY,
      st: "Reported",
      desc: d,
    });
    S.msg = '<div class="msg ok">✔ Report submitted. Status: Reported.</div>';
    render();
  },
  eqForm: function (d) {
    eqForm(+d.id);
  },
  saveEq: function (d) {
    var n = $("#mn").value.trim(),
      c = $("#mc").value.trim(),
      s = $("#ms").value.trim(),
      t = +$("#mt").value;
    if (!n || !c || !s || !(t >= 1)) {
      $("#merr").textContent =
        "Name, category, serial number and a quantity of 1 or more are required.";
      $("#merr").hidden = false;
      return;
    }
    var e = eqo(d.id);
    if (e) {
      e.avail = Math.max(0, Math.min(t, e.avail + (t - e.total)));
      e.name = n;
      e.cat = c;
      e.serial = s;
      e.total = t;
    } else {
      e = { id: ++S.nid, name: n, cat: c, serial: s, total: t, avail: t };
      S.eq.push(e);
    }
    e.room = $("#mr").value;
    e.cond = $("#mo").value;
    e.desc = $("#md").value.trim();
    closeM();
    render();
  },
  delEq: function (d) {
    var e = eqo(d.id);
    if (confirm("Delete " + e.name + "?")) {
      S.eq = S.eq.filter(function (x) {
        return x.id !== e.id;
      });
      render();
    }
  },
  approve: function (d) {
    var r = S.rq.filter(function (x) {
        return x.id == d.id;
      })[0],
      e = eqo(r.eq);
    if (!e || r.qty > e.avail) {
      S.msg =
        '<div class="msg er">Not enough quantity available to approve this request.</div>';
      render();
      return;
    }
    r.st = "Approved";
    S.msg = "";
    render();
  },
  reject: function (d) {
    S.rq.filter(function (x) {
      return x.id == d.id;
    })[0].st = "Rejected";
    render();
  },
  borrowed: function (d) {
    var r = S.rq.filter(function (x) {
        return x.id == d.id;
      })[0],
      e = eqo(r.eq);
    if (!e || r.qty > e.avail) {
      S.msg =
        '<div class="msg er">Not enough stock to hand over right now.</div>';
      render();
      return;
    }
    e.avail -= r.qty;
    r.st = "Borrowed";
    S.msg = "";
    render();
  },
  retForm: function (d) {
    retForm(+d.id);
  },
  confirmRet: function (d) {
    var r = S.rq.filter(function (x) {
        return x.id == d.id;
      })[0],
      e = eqo(r.eq),
      c = $("#rc").value;
    r.st = "Returned";
    r.ret = $("#rd2").value || TODAY;
    r.cond = c;
    if (e) {
      if (c === "Good") e.avail += r.qty;
      else e.cond = "Damaged";
    }
    closeM();
    render();
  },
};

/* ---------- events ---------- */
document.addEventListener("click", function (ev) {
  var f = ev.target.closest("[data-fill]");
  if (f) {
    ev.preventDefault();
    var p = f.dataset.fill.split("|");
    $("#em").value = p[0];
    $("#pw").value = p[1];
    return;
  }
  var el = ev.target.closest("[data-act]");
  if (el && A[el.dataset.act]) A[el.dataset.act](el.dataset);
});
document.addEventListener("input", function (ev) {
  var i = ev.target.id;
  if (i === "fq") {
    S.f.q = ev.target.value;
    $("#eqt").innerHTML = eqTable();
  } else if (i === "iq") {
    S.inv.q = ev.target.value;
    $("#invt").innerHTML = invTable();
  } else if (i === "hq") {
    S.hq = ev.target.value;
    $("#hist").innerHTML = histTable();
  }
});
document.addEventListener("change", function (ev) {
  var t = ev.target,
    i = t.id;
  if (i === "fc") {
    S.f.cat = t.value;
    $("#eqt").innerHTML = eqTable();
  } else if (i === "fa") {
    S.f.av = t.value;
    $("#eqt").innerHTML = eqTable();
  } else if (i === "ic") {
    S.inv.cat = t.value;
    $("#invt").innerHTML = invTable();
  } else if (i === "id") {
    S.inv.cond = t.value;
    $("#invt").innerHTML = invTable();
  } else if (i === "bq") {
    S.sel = +t.value;
    $("#sel").innerHTML = selInfo();
  } else if (i === "sf") {
    S.iss.st = t.value;
    render();
  } else if (i === "cf") {
    S.iss.cat = t.value;
    render();
  } else if (i === "hr") {
    S.hr = t.value;
    $("#hist").innerHTML = histTable();
  } else if (t.dataset.chg === "issst") {
    if (t.value) {
      S.is.filter(function (x) {
        return x.id == t.dataset.id;
      })[0].st = t.value;
      render();
    }
  }
});
$("#lgo").onclick = login;
["em", "pw"].forEach(function (id) {
  $("#" + id).addEventListener("keydown", function (e) {
    if (e.key === "Enter") login();
  });
});
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") closeM();
});
}