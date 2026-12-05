/* eslint-disable */
let started = false;
export function initLabTrack() {
  if (started) return;
  started = true;

var clkStyle = document.createElement("style");
clkStyle.textContent = [
  ".clk{cursor:pointer}.clk:hover td{background:#eef6f0}",
  ".modal>div.dt{padding:0;border:0;max-width:600px;border-radius:14px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,.3)}",
  ".dt-head{display:flex;align-items:center;gap:12px;padding:16px 20px;background:var(--g);color:#fff}",
  ".dt-title{flex:1;min-width:0}",
  ".dt-title h4{margin:0;color:#fff;font-size:17px}",
  ".dt-title small{display:block;opacity:.85;font-size:12.5px;margin-top:2px}",
  ".dt-x{background:none;border:0;color:#fff;font-size:18px;line-height:1;cursor:pointer;opacity:.8;padding:4px}",
  ".dt-x:hover{opacity:1}",
  ".dt-body{padding:18px 20px;max-height:68vh;overflow:auto}",
  ".dt-info{display:grid;grid-template-columns:1fr 1fr;gap:14px 20px;background:var(--bg);border:1px solid var(--gl);border-radius:10px;padding:14px 16px;margin-bottom:16px}",
  ".dt-info .k{display:block;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.05em;color:var(--m);margin-bottom:3px}",
  ".dt-info b{font-size:14px;font-weight:600;color:var(--t);word-break:break-word}",
  ".dt-lab{display:block;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.05em;color:var(--m);margin-bottom:6px}",
  ".dt-box{border:1px solid var(--b);border-left:4px solid var(--y);border-radius:8px;padding:10px 12px;font-size:14px;line-height:1.5;white-space:pre-wrap;word-break:break-word;background:#fffdf5;margin-bottom:16px}",
  ".dt-body select{margin:0}",
  ".dt-foot{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;padding:14px 20px;border-top:1px solid var(--b);background:var(--bg)}",
  ".dt-foot .btn{padding:9px 20px;font-size:13px}",
  "@media(max-width:520px){.dt-info{grid-template-columns:1fr}}",
  "@media(min-width:761px){.side{position:sticky;top:0;height:100vh;align-self:flex-start;overflow-y:auto}}",
].join("");
document.head.appendChild(clkStyle);

var TODAY = (function () {
  var d = new Date();
  return (
    d.getFullYear() +
    "-" +
    ("0" + (d.getMonth() + 1)).slice(-2) +
    "-" +
    ("0" + d.getDate()).slice(-2)
  );
})();
var S = {
  user: null,
  view: "",
  menu: false,
  f: { q: "", cat: "", av: "" },
  inv: { q: "", cat: "", cond: "" },
  hist: "b",
  hq: "",
  hr: "",
  iss: { st: "", cat: "" },
  sel: 0,
  cat: "Hardware",
  msg: "",
  token: "",
  eq: [],
  rq: [],
  is: [],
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
var EQ_CATS = ["Electronics", "Computer", "AV", "Networking", "Tools", "Other"];
var ISSUE_ST = ["Reported", "In progress", "Resolved", "Unrepairable"];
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
  Cancelled: "gr",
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
function eqn(id, name) {
  var e = S.eq.filter(function (x) {
    return x.id == id;
  })[0];
  return e ? e.name : name || "(deleted)";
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
// Preset categories, plus any category already used by saved equipment.
function eqCats(current) {
  var all = EQ_CATS.slice();
  S.eq.map(function (e) {
    return e.cat;
  })
    .concat(current ? [current] : [])
    .forEach(function (c) {
      if (c && all.indexOf(c) < 0) all.push(c);
    });
  return all;
}
function courseSec(r) {
  return [r.course, r.section].filter(Boolean).join(" · ") || "—";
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

/* ---------- session (survives a page reload, cleared when the tab closes) ---------- */
function keep(k, v) {
  try {
    if (v) sessionStorage.setItem(k, v);
    else sessionStorage.removeItem(k);
  } catch (e) {}
}
function kept(k) {
  try {
    return sessionStorage.getItem(k) || "";
  } catch (e) {
    return "";
  }
}

/* ---------- api ---------- */
async function api(path, opts) {
  opts = opts || {};
  var res = await fetch("/api" + path, {
    method: opts.method || "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + S.token,
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  var data = await res.json().catch(function () {
    return {};
  });
  if (res.status === 401) {
    var authErr = new Error("Your session expired. Please sign in again.");
    authErr.auth = true;
    if (S.user) logout();
    throw authErr;
  }
  if (!res.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}
async function loadData() {
  var r = await Promise.all([
    api("/equipment"),
    api("/requests"),
    api("/issues"),
  ]);
  S.eq = r[0];
  S.rq = r[1];
  S.is = r[2];
}
function fail(e, inline) {
  if (inline) {
    S.msg = '<div class="msg er">' + esc(e.message) + "</div>";
    render();
  } else alert(e.message);
}
// Runs a server action, refreshes the data, then redraws the screen.
async function run(fn, inline) {
  try {
    await fn();
    await loadData();
    S.msg = "";
  } catch (e) {
    return fail(e, inline);
  }
  render();
}

/* ---------- login / logout ---------- */
async function login() {
  var e = $("#em").value.trim().toLowerCase(),
    p = $("#pw").value,
    err = $("#lerr");
  var u;
  try {
    var res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: e, password: p }),
    });
    var data = await res.json().catch(function () {
      return {};
    });
    if (res.status === 401 || res.status === 400) {
      err.textContent = "Invalid email or password.";
      err.hidden = false;
      return;
    }
    if (!res.ok) throw new Error("Server error. Please try again.");
    u = data.user;
    u.id = u.id || u._id;
    u.name = u.name || u.email;
    S.token = data.token;
    S.user = u;
    keep("lt_token", S.token);
    await loadData();
  } catch (x) {
    S.token = "";
    S.user = null;
    keep("lt_token", "");
    err.textContent =
      x instanceof TypeError ? "Cannot reach the server. Is it running?" : x.message;
    err.hidden = false;
    return;
  }
  err.hidden = true;
  S.view = isAdmin(u) ? "dashboard" : "equipment";
  keep("lt_view", S.view);
  S.msg = "";
  S.menu = false;
  $("#login").hidden = true;
  $("#app").hidden = false;
  render();
}
async function restore() {
  var t = kept("lt_token");
  if (!t) return;
  S.token = t;
  $("#login").hidden = true; // avoid flashing the login page
  try {
    var me = await api("/me");
    me.name = me.name || me.email;
    S.user = me;
    await loadData();
  } catch (e) {
    S.user = null;
    S.token = "";
    if (e.auth) keep("lt_token", ""); // expired: forget it; server down: keep it for the next reload
    $("#login").hidden = false;
    return;
  }
  var adm = isAdmin(S.user),
    v = kept("lt_view");
  var ok = MENU[adm ? "admin" : "user"].some(function (x) {
    return x[0] === v;
  });
  S.view = ok ? v : adm ? "dashboard" : "equipment";
  $("#app").hidden = false;
  render();
}
function logout() {
  S.menu = false;
  S.user = null;
  S.token = "";
  keep("lt_token", "");
  keep("lt_view", "");
  S.eq = [];
  S.rq = [];
  S.is = [];
  $("#modal").hidden = true;
  $("#app").hidden = true;
  $("#login").hidden = false;
  $("#pw").value = "";
}

/* ---------- shell ---------- */
function render() {
  if (!S.user) return;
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
async function go(v) {
  S.view = v;
  keep("lt_view", v);
  S.msg = "";
  S.menu = false;
  try {
    await loadData(); // pick up changes made by other users
  } catch (e) {}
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
      '</select><label>Quantity</label><input id="bn" type="number" min="1" value="1"><label>Purpose</label><textarea id="bp" rows="3" placeholder="Class activity…"></textarea><div class="grid g2"><div><label>When do you need it?</label><input id="bnd" type="date" min="' +
      TODAY +
      '"></div><div><label>When will you return it?</label><input id="bd" type="date" min="' +
      TODAY +
      '"></div></div>' +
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
      '</label><input id="ri" placeholder="' +
      (sw ? "e.g. PC-05" : "e.g. PC-12, Projector") +
      '"><label>Laboratory room</label><select id="rr">' +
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
        var note = "—";
        if (r.st === "Pending")
          note =
            '<button class="btn r" data-act="cancelReq" data-id="' +
            r.id +
            '">Cancel request</button>';
        else if (r.st === "Rejected" || r.st === "Cancelled" || r.st === "Returned")
          note =
            (r.st === "Rejected" && r.reason ? "Reason: " + esc(r.reason) + " " : "") +
            '<button class="btn r" data-act="delReq" data-id="' +
            r.id +
            '">Delete</button>';
        return (
          "<tr><td>" +
          esc(eqn(r.eq, r.eqName)) +
          "</td><td>" +
          r.qty +
          "</td><td>" +
          fd(r.req) +
          "</td><td>" +
          fd(r.need) +
          "</td><td>" +
          fd(r.due) +
          "</td><td>" +
          bd(stat(r)) +
          "</td><td>" +
          note +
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
          "</td><td>" +
          (r.st !== "In progress"
            ? '<button class="btn r" data-act="delIss" data-id="' + r.id + '">Delete</button>'
            : "—") +
          "</td></tr>"
        );
      })
      .join("");
    return (
      '<div class="card"><h4>My Borrow Requests</h4>' +
      tbl(["Equipment", "Qty", "Requested", "Needed", "Return by", "Status", "Action"], a) +
      '</div><div class="card"><h4>My Issue Reports</h4>' +
      tbl(["Category", "Issue type", "Item / Room", "Date", "Status", "Action"], b) +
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
      oi +
      "</b><span>Open issues</span></div></div>" +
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
              esc(eqn(r.eq, r.eqName)) +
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
          "Course / Section",
          "Role",
          "Equipment",
          "Qty",
          "Needed",
          "Return by",
          "Status",
        ],
        S.rq
          .map(function (r) {
            return (
              '<tr class="clk" title="Click to view details" data-act="reqView" data-id="' +
              r.id +
              '"><td>' +
              esc(r.user) +
              "</td><td>" +
              esc(courseSec(r)) +
              "</td><td>" +
              esc(r.role) +
              "</td><td>" +
              esc(eqn(r.eq, r.eqName)) +
              "</td><td>" +
              r.qty +
              "</td><td>" +
              fs(r.need) +
              "</td><td>" +
              fs(r.due) +
              "</td><td>" +
              bd(stat(r)) +
              "</td></tr>"
            );
          })
          .join("")
      ) +
      (S.msg || "")
    );
  },
  returns: function () {
    return tbl(
      ["Borrower", "Equipment", "Qty", "Return by", "Status", ""],
      S.rq
        .filter(function (r) {
          return r.st === "Borrowed";
        })
        .map(function (r) {
          return (
            "<tr><td>" +
            esc(r.user) +
            "</td><td>" +
            esc(eqn(r.eq, r.eqName)) +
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
      opts(ISSUE_ST, S.iss.st, "All statuses") +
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
              '<tr class="clk" title="Click to view details" data-act="issView" data-id="' +
              i.id +
              '"><td>' +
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
              "</td></tr>"
            );
          })
          .join("")
      )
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
        "Needed",
        "Return by",
        "Returned",
        "Condition",
        "Status",
        "Action",
      ],
      S.rq
        .filter(function (r) {
          return (
            inRange(r.req) &&
            (!q || (r.user + eqn(r.eq, r.eqName)).toLowerCase().indexOf(q) > -1)
          );
        })
        .map(function (r) {
          return (
            "<tr><td>" +
            esc(r.user) +
            "</td><td>" +
            esc(eqn(r.eq, r.eqName)) +
            "</td><td>" +
            r.qty +
            "</td><td>" +
            fs(r.req) +
            "</td><td>" +
            fs(r.need) +
            "</td><td>" +
            fs(r.due) +
            "</td><td>" +
            fs(r.ret) +
            "</td><td>" +
            esc(r.cond || "—") +
            "</td><td>" +
            bd(stat(r)) +
            "</td><td>" +
            (r.st === "Returned" || r.st === "Rejected" || r.st === "Cancelled"
              ? '<button class="btn r" data-act="delReq" data-id="' + r.id + '">Delete</button>'
              : "—") +
            "</td></tr>"
          );
        })
        .join("")
    );
  return tbl(
    ["User", "Category", "Type", "Item", "Room", "Date", "Status", "Action"],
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
          "</td><td>" +
          (r.st === "Resolved" || r.st === "Unrepairable"
            ? '<button class="btn r" data-act="delIss" data-id="' + r.id + '">Delete</button>'
            : "—") +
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
  var old = eqo(id);
  var e = old || {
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
      (old ? "Edit" : "Add") +
      ' Equipment</h4><div id="merr" class="msg er" hidden></div>' +
      '<div class="grid g3"><div><label>Name</label><input id="mn" value="' +
      esc(e.name) +
      '"></div><div><label>Serial number</label><input id="ms" value="' +
      esc(e.serial) +
      '"></div><div><label>Total quantity</label><input id="mt" type="number" min="1" value="' +
      e.total +
      '"></div><div><label>Category</label><select id="mc">' +
      opts(eqCats(e.cat), e.cat, e.cat ? "" : "Select category") +
      '</select></div><div><label>Lab room</label><select id="mr">' +
      opts(ROOMS, e.room) +
      '</select></div><div><label>Condition</label><select id="mo">' +
      opts(COND, e.cond) +
      '</select></div></div><label>Description</label><input id="md" value="' +
      esc(e.desc) +
      '"><button class="btn" data-act="saveEq" data-id="' +
      (old ? old.id : "") +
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
      esc(eqn(r.eq, r.eqName)) +
      " × " +
      r.qty +
      " · return by " +
      fd(r.due) +
      '</p><label>Return condition</label><select id="rc">' +
      opts(["Good", "Damaged"]) +
      '</select><label>Date returned</label><input id="rd2" type="date" value="' +
      TODAY +
      '"><div id="late" class="msg er" hidden>Returned after the return date → overdue recorded</div><button class="btn" data-act="confirmRet" data-id="' +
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

function info(label, val) {
  return '<div><span class="k">' + label + "</span><b>" + val + "</b></div>";
}
function dtWin(title, sub, badge, body, foot) {
  modal(
    '<div class="dt-head"><div class="dt-title"><h4>' +
      title +
      "</h4><small>" +
      sub +
      "</small></div>" +
      badge +
      '<button type="button" class="dt-x" data-act="closeM" aria-label="Close">✕</button></div>' +
      '<div class="dt-body"><div id="merr" class="msg er" hidden></div>' +
      body +
      '</div><div class="dt-foot">' +
      foot +
      "</div>",
    "wide dt"
  );
}
function reqForm(id) {
  var r = S.rq.filter(function (x) {
    return x.id == id;
  })[0];
  if (!r) return;
  var foot = '<button class="btn o" data-act="closeM">Close</button>';
  if (r.st === "Pending")
    foot +=
      '<button class="btn r" data-act="rejForm" data-id="' +
      r.id +
      '">Reject</button><button class="btn" data-act="reqDo" data-op="approve" data-id="' +
      r.id +
      '">Approve</button>';
  else if (r.st === "Approved")
    foot +=
      '<button class="btn y" data-act="reqDo" data-op="borrow" data-id="' +
      r.id +
      '">Mark Borrowed</button>';
  dtWin(
    "Borrow Request",
    esc(eqn(r.eq, r.eqName)) + " × " + r.qty,
    bd(stat(r)),
    '<div class="dt-info">' +
      info("Requested by", esc(r.user)) +
      info("Role", esc(r.role)) +
      (r.role === "Student"
        ? info("Course", esc(r.course || "—")) + info("Section", esc(r.section || "—"))
        : "") +
      info("Equipment", esc(eqn(r.eq, r.eqName))) +
      info("Quantity", r.qty) +
      info("Date requested", fd(r.req)) +
      info("Date needed", fd(r.need)) +
      info("Return date", fd(r.due)) +
      (r.st === "Returned"
        ? info("Date returned", fd(r.ret)) +
          info("Return condition", esc(r.cond || "—"))
        : "") +
      '</div><span class="dt-lab">Purpose</span><div class="dt-box">' +
      esc(r.purpose) +
      "</div>" +
      (r.st === "Rejected" && r.reason
        ? '<span class="dt-lab">Reason for rejection</span><div class="dt-box">' +
          esc(r.reason) +
          "</div>"
        : ""),
    foot
  );
}
function rejForm(id) {
  var r = S.rq.filter(function (x) {
    return x.id == id;
  })[0];
  if (!r) return;
  dtWin(
    "Reject Request",
    esc(r.user) + " · " + esc(eqn(r.eq, r.eqName)) + " × " + r.qty,
    bd(stat(r)),
    '<span class="dt-lab">Reason for rejecting</span><textarea id="rj" rows="4" placeholder="Tell the requester why this was rejected…"></textarea>',
    '<button class="btn o" data-act="reqView" data-id="' +
      r.id +
      '">Back</button><button class="btn r" data-act="confirmReject" data-id="' +
      r.id +
      '">Confirm Reject</button>'
  );
}
function issForm(id) {
  var i = S.is.filter(function (x) {
    return x.id == id;
  })[0];
  if (!i) return;
  dtWin(
    "Reported Issue",
    esc(i.item) + " · " + esc(i.room),
    bd(i.st),
    '<div class="dt-info">' +
      info("Category", bd(i.cat)) +
      info("Issue type", esc(i.type)) +
      info("Item / computer", esc(i.item)) +
      info("Laboratory room", esc(i.room)) +
      (i.sw ? info("Software", esc(i.sw)) : "") +
      info("Reported by", esc(i.by)) +
      info("Date reported", fd(i.date)) +
      '</div><span class="dt-lab">Description</span><div class="dt-box">' +
      esc(i.desc) +
      '</div><span class="dt-lab">Change status</span><select id="ist">' +
      opts(ISSUE_ST, i.st) +
      "</select>",
    '<button class="btn o" data-act="closeM">Cancel</button><button class="btn" data-act="saveIssSt" data-id="' +
      i.id +
      '">Save</button>'
  );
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
    S.sel = d.id;
    go("borrow");
  },
  submitReq: async function () {
    var e = eqo($("#bq").value),
      n = +$("#bn").value,
      p = $("#bp").value.trim(),
      nd = $("#bnd").value,
      d = $("#bd").value,
      err = "";
    if (!e) err = "There is no equipment to borrow.";
    else if (!p) err = "Please enter a purpose.";
    else if (!nd) err = "Please choose when you need it.";
    else if (!d) err = "Please choose when you will return it.";
    else if (d < nd) err = "The return date cannot be before the date needed.";
    else if (!(n >= 1)) err = "Quantity must be at least 1.";
    else if (n > e.avail) err = "Only " + e.avail + " available.";
    if (err) {
      S.msg = '<div class="msg er">' + esc(err) + "</div>";
      if (e) S.sel = e.id;
      render();
      return;
    }
    try {
      await api("/requests", {
        method: "POST",
        body: { eq: e.id, qty: n, purpose: p, need: nd, due: d },
      });
      await loadData();
      S.msg = '<div class="msg ok">✔ Request submitted. Status: Pending.</div>';
    } catch (x) {
      S.msg = '<div class="msg er">' + esc(x.message) + "</div>";
    }
    S.sel = e.id;
    render();
  },
  submitIss: async function () {
    var d = $("#rd").value.trim(),
      item = $("#ri").value.trim(),
      sw = S.cat === "Software" ? $("#rs").value.trim() : "";
    if (!item) {
      S.msg =
        '<div class="msg er">Please enter the ' +
        (S.cat === "Software" ? "affected computer" : "affected equipment / computer") +
        ".</div>";
      render();
      return;
    }
    if (!d || (S.cat === "Software" && !sw)) {
      S.msg =
        '<div class="msg er">Please fill in ' +
        (S.cat === "Software" ? "the software name and " : "") +
        "a description.</div>";
      render();
      return;
    }
    try {
      await api("/issues", {
        method: "POST",
        body: {
          cat: S.cat,
          type: $("#rt").value,
          item: item,
          room: $("#rr").value,
          sw: sw,
          desc: d,
        },
      });
      await loadData();
      S.msg = '<div class="msg ok">✔ Report submitted. Status: Reported.</div>';
    } catch (x) {
      S.msg = '<div class="msg er">' + esc(x.message) + "</div>";
    }
    render();
  },
  eqForm: function (d) {
    eqForm(d.id);
  },
  saveEq: async function (d) {
    var body = {
      name: $("#mn").value.trim(),
      cat: $("#mc").value.trim(),
      serial: $("#ms").value.trim(),
      total: +$("#mt").value,
      room: $("#mr").value,
      cond: $("#mo").value,
      desc: $("#md").value.trim(),
    };
    var err = $("#merr");
    if (!body.name || !body.cat || !body.serial || !(body.total >= 1)) {
      err.textContent =
        "Name, category, serial number and a quantity of 1 or more are required.";
      err.hidden = false;
      return;
    }
    try {
      await api("/equipment" + (d.id ? "/" + d.id : ""), {
        method: d.id ? "PUT" : "POST",
        body: body,
      });
      await loadData();
    } catch (x) {
      err.textContent = x.message;
      err.hidden = false;
      return;
    }
    closeM();
    render();
  },
  delEq: function (d) {
    var e = eqo(d.id);
    if (!e || !confirm("Delete " + e.name + "?")) return;
    run(function () {
      return api("/equipment/" + e.id, { method: "DELETE" });
    });
  },
  reqView: function (d) {
    reqForm(d.id);
  },
  reqDo: async function (d) {
    try {
      await api("/requests/" + d.id + "/" + d.op, { method: "POST" });
      await loadData();
    } catch (x) {
      var m = $("#merr");
      m.textContent = x.message;
      m.hidden = false;
      return;
    }
    closeM();
    S.msg = "";
    render();
  },
  rejForm: function (d) {
    rejForm(d.id);
  },
  confirmReject: async function (d) {
    var why = $("#rj").value.trim(),
      m = $("#merr");
    if (!why) {
      m.textContent = "Please enter a reason for rejecting.";
      m.hidden = false;
      return;
    }
    try {
      await api("/requests/" + d.id + "/reject", {
        method: "POST",
        body: { reason: why },
      });
      await loadData();
    } catch (x) {
      m.textContent = x.message;
      m.hidden = false;
      return;
    }
    closeM();
    S.msg = "";
    render();
  },
  cancelReq: function (d) {
    if (!confirm("Cancel this request?")) return;
    run(function () {
      return api("/requests/" + d.id + "/cancel", { method: "POST" });
    });
  },
  delReq: function (d) {
    var msg = isAdmin(S.user)
      ? "Delete this request permanently? This cannot be undone."
      : "Remove this request from your records?";
    if (!confirm(msg)) return;
    run(function () {
      return api("/requests/" + d.id, { method: "DELETE" });
    });
  },
  delIss: function (d) {
    var msg = isAdmin(S.user)
      ? "Delete this issue report permanently? This cannot be undone."
      : "Remove this issue report from your records?";
    if (!confirm(msg)) return;
    run(function () {
      return api("/issues/" + d.id, { method: "DELETE" });
    });
  },
  issView: function (d) {
    issForm(d.id);
  },
  saveIssSt: async function (d) {
    try {
      await api("/issues/" + d.id, {
        method: "PATCH",
        body: { st: $("#ist").value },
      });
      await loadData();
    } catch (x) {
      var m = $("#merr");
      m.textContent = x.message;
      m.hidden = false;
      return;
    }
    closeM();
    render();
  },
  retForm: function (d) {
    retForm(d.id);
  },
  confirmRet: async function (d) {
    try {
      await api("/requests/" + d.id + "/return", {
        method: "POST",
        body: { cond: $("#rc").value, ret: $("#rd2").value || TODAY },
      });
      await loadData();
    } catch (x) {
      alert(x.message);
      return;
    }
    closeM();
    render();
  },
};

/* ---------- events ---------- */
document.addEventListener("click", function (ev) {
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
  } else if (i === "bnd") {
    $("#bd").min = t.value || TODAY;
  } else if (i === "bq") {
    S.sel = t.value;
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
restore();
}