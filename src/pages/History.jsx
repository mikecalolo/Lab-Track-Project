import { useState } from "react";
import { api } from "../api.js";
import { useData } from "../DataContext.jsx";
import { useAction } from "../hooks.js";
import Badge from "../components/Badge.jsx";
import DataTable from "../components/DataTable.jsx";
import { IssueModal, RequestModal } from "../components/DetailModals.jsx";
import Msg from "../components/Msg.jsx";
import StateView from "../components/StateView.jsx";
import { displayStatus, equipmentName, fmtShort, inRange } from "../utils.js";

export default function History() {
  const { equipment, requests, issues, loading, error, retry } = useData();
  const { error: actionError, run } = useAction();
  const [tab, setTab] = useState("b"); // b = borrowing, i = issues
  const [viewRequest, setViewRequest] = useState(null);
  const [viewIssue, setViewIssue] = useState(null);
  const [range, setRange] = useState("");
  const [q, setQ] = useState("");
  const query = q.toLowerCase();
  const borrowing = tab === "b";

  const reqRows = requests.filter(
    (r) =>
      inRange(r.req, range) &&
      (!query || (r.user + equipmentName(equipment, r.eq, r.eqName)).toLowerCase().includes(query))
  );
  const issueRows = issues.filter(
    (i) => inRange(i.date, range) && (!query || (i.by + i.item).toLowerCase().includes(query))
  );

  // Keep clicks on the buttons from also opening the floating window.
  const stop = (e) => e.stopPropagation();

  const del = (path, text) => (
    <button type="button" className="btn r" onClick={() => run(() => api(path, { method: "DELETE" }), text)}>
      Delete
    </button>
  );

  return (
    <StateView loading={loading} error={error} onRetry={retry}>
      <div className="row fl">
        <button type="button" className={"btn" + (borrowing ? "" : " o")} onClick={() => { setTab("b"); setQ(""); }}>
          Borrowing
        </button>
        <button type="button" className={"btn" + (borrowing ? " o" : "")} onClick={() => { setTab("i"); setQ(""); }}>
          Issues
        </button>
        <select value={range} onChange={(e) => setRange(e.target.value)}>
          <option value="">Date range</option>
          <option>Last 7 days</option>
          <option>Last 30 days</option>
          <option>This month</option>
        </select>
        <input placeholder="Search user / equipment…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <Msg>{actionError}</Msg>

      {borrowing ? (
        <DataTable
          heads={["User", "Equipment", "Qty", "Requested", "Needed", "Return by", "Returned", "Condition", "Status", "Action"]}
          empty="No borrowing history for these filters."
        >
          {reqRows.map((r) => (
            <tr key={r.id} className="clk" title="Click to view details" onClick={() => setViewRequest(r)}>
              <td>{r.user}</td>
              <td>{equipmentName(equipment, r.eq, r.eqName)}</td>
              <td>{r.qty}</td>
              <td>{fmtShort(r.req)}</td>
              <td>{fmtShort(r.need)}</td>
              <td>{fmtShort(r.due)}</td>
              <td>{fmtShort(r.ret)}</td>
              <td>{r.cond || "—"}</td>
              <td><Badge s={displayStatus(r)} /></td>
              <td onClick={stop}>
                {["Returned", "Rejected", "Cancelled"].includes(r.st)
                  ? del(`/requests/${r.id}`, "Delete this request permanently? This cannot be undone.")
                  : "—"}
              </td>
            </tr>
          ))}
        </DataTable>
      ) : (
        <DataTable
          heads={["User", "Category", "Type", "Item", "Room", "Date", "Status", "Action"]}
          empty="No issue history for these filters."
        >
          {issueRows.map((i) => (
            <tr key={i.id} className="clk" title="Click to view details" onClick={() => setViewIssue(i)}>
              <td>{i.by}</td>
              <td><Badge s={i.cat} /></td>
              <td>{i.type}</td>
              <td>{i.item}</td>
              <td>{i.room}</td>
              <td>{fmtShort(i.date)}</td>
              <td><Badge s={i.st} /></td>
              <td onClick={stop}>
                {["Resolved", "Unrepairable"].includes(i.st)
                  ? del(`/issues/${i.id}`, "Delete this issue report permanently? This cannot be undone.")
                  : "—"}
              </td>
            </tr>
          ))}
        </DataTable>
      )}

      {viewRequest && (
        <RequestModal request={viewRequest} name={equipmentName(equipment, viewRequest.eq, viewRequest.eqName)}
          onClose={() => setViewRequest(null)} />
      )}
      {viewIssue && <IssueModal issue={viewIssue} onClose={() => setViewIssue(null)} />}
    </StateView>
  );
}