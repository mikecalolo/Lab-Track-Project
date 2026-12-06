import { useState } from "react";
import { useLocation } from "react-router-dom";
import { api } from "../api.js";
import { useData } from "../DataContext.jsx";
import { useAction } from "../hooks.js";
import Badge from "../components/Badge.jsx";
import DataTable from "../components/DataTable.jsx";
import { IssueModal, RequestModal } from "../components/DetailModals.jsx";
import Msg from "../components/Msg.jsx";
import StateView from "../components/StateView.jsx";
import { displayStatus, equipmentName, fmtDate } from "../utils.js";

export default function Records() {
  const { equipment, requests, issues, loading, error, retry } = useData();
  const { error: actionError, run } = useAction();
  const location = useLocation();
  const flash = location.state && location.state.flash;
  const [viewRequest, setViewRequest] = useState(null);
  const [viewIssue, setViewIssue] = useState(null);

  // Keep clicks on the buttons from also opening the floating window.
  const stop = (e) => e.stopPropagation();

  return (
    <StateView loading={loading} error={error} onRetry={retry}>
      <Msg kind="ok">{flash}</Msg>
      <Msg>{actionError}</Msg>

      <div className="card">
        <h4>My Borrow Requests</h4>
        <DataTable
          heads={["Equipment", "Qty", "Requested", "Needed", "Return by", "Status", "Action"]}
          empty="You have not requested any equipment yet."
        >
          {requests.map((r) => (
            <tr key={r.id} className="clk" title="Click to view details" onClick={() => setViewRequest(r)}>
              <td>{equipmentName(equipment, r.eq, r.eqName)}</td>
              <td>{r.qty}</td>
              <td>{fmtDate(r.req)}</td>
              <td>{fmtDate(r.need)}</td>
              <td>{fmtDate(r.due)}</td>
              <td>
                <Badge s={displayStatus(r)} />
              </td>
              <td onClick={stop}>
                {r.st === "Pending" && (
                  <button type="button" className="btn r"
                    onClick={() => run(() => api(`/requests/${r.id}/cancel`, { method: "POST" }), "Cancel this request?")}>
                    Cancel request
                  </button>
                )}
                {["Rejected", "Cancelled", "Returned"].includes(r.st) && (
                  <button type="button" className="btn r"
                    onClick={() => run(() => api(`/requests/${r.id}`, { method: "DELETE" }), "Remove this request from your records?")}>
                    Delete
                  </button>
                )}
              </td>
            </tr>
          ))}
        </DataTable>
      </div>

      <div className="card">
        <h4>My Issue Reports</h4>
        <DataTable
          heads={["Category", "Issue type", "Item / Room", "Date", "Status", "Action"]}
          empty="You have not reported any issues yet."
        >
          {issues.map((i) => (
            <tr key={i.id} className="clk" title="Click to view details" onClick={() => setViewIssue(i)}>
              <td><Badge s={i.cat} /></td>
              <td>{i.type}</td>
              <td>{i.item} · {i.room}</td>
              <td>{fmtDate(i.date)}</td>
              <td><Badge s={i.st} /></td>
              <td onClick={stop}>
                {i.st !== "In progress" && (
                  <button type="button" className="btn r"
                    onClick={() => run(() => api(`/issues/${i.id}`, { method: "DELETE" }), "Remove this issue report from your records?")}>
                    Delete
                  </button>
                )}
              </td>
            </tr>
          ))}
        </DataTable>
      </div>

      {viewRequest && (
        <RequestModal request={viewRequest} name={equipmentName(equipment, viewRequest.eq, viewRequest.eqName)}
          onClose={() => setViewRequest(null)} />
      )}
      {viewIssue && <IssueModal issue={viewIssue} onClose={() => setViewIssue(null)} />}
    </StateView>
  );
}