import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";
import { useData } from "../DataContext.jsx";
import { useAction, useFetch } from "../hooks.js";
import Badge from "../components/Badge.jsx";
import Msg from "../components/Msg.jsx";
import StateView from "../components/StateView.jsx";
import { displayStatus, equipmentName, fmtDate } from "../utils.js";

function Info({ label, children }) {
  return (
    <div>
      <span className="k">{label}</span>
      <b>{children}</b>
    </div>
  );
}

// Dynamic detail view: /requests/:id  (GET /api/requests/:id)
export default function RequestDetail() {
  const { id } = useParams();
  const { equipment } = useData();
  const { data: r, loading, error, status, retry } = useFetch(`/requests/${id}`);
  const { error: actionError, setError, run } = useAction();
  const navigate = useNavigate();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");

  async function act(op, body) {
    if (await run(() => api(`/requests/${id}/${op}`, { method: "POST", body }))) navigate("/requests");
  }

  function confirmReject() {
    if (!reason.trim()) return setError("Please enter a reason for rejecting.");
    act("reject", { reason: reason.trim() });
  }

  if (status === 404)
    return (
      <div className="state">
        <h4>Request not found</h4>
        <Link className="btn" to="/requests">
          Back to requests
        </Link>
      </div>
    );

  return (
    <StateView loading={loading} error={error} onRetry={retry}>
      {r && (
        <div className="card" style={{ maxWidth: 680 }}>
          <h4>
            Borrow Request · {equipmentName(equipment, r.eq, r.eqName)} × {r.qty} <Badge s={displayStatus(r)} />
          </h4>
          <Msg>{actionError}</Msg>

          <div className="dt-info">
            <Info label="Requested by">{r.user}</Info>
            <Info label="Role">{r.role}</Info>
            {r.role === "Student" && (
              <>
                <Info label="Course">{r.course || "—"}</Info>
                <Info label="Section">{r.section || "—"}</Info>
              </>
            )}
            <Info label="Quantity">{r.qty}</Info>
            <Info label="Date requested">{fmtDate(r.req)}</Info>
            <Info label="Date needed">{fmtDate(r.need)}</Info>
            <Info label="Return date">{fmtDate(r.due)}</Info>
            {r.st === "Returned" && (
              <>
                <Info label="Date returned">{fmtDate(r.ret)}</Info>
                <Info label="Return condition">{r.cond || "—"}</Info>
              </>
            )}
          </div>

          <span className="dt-lab">Purpose</span>
          <div className="dt-box">{r.purpose}</div>

          {r.st === "Rejected" && r.reason && (
            <>
              <span className="dt-lab">Reason for rejection</span>
              <div className="dt-box">{r.reason}</div>
            </>
          )}

          {rejecting && (
            <>
              <span className="dt-lab">Reason for rejecting</span>
              <textarea rows="4" placeholder="Tell the requester why this was rejected…" value={reason}
                onChange={(e) => setReason(e.target.value)} />
            </>
          )}

          <div className="dt-foot">
            <Link className="btn o" to="/requests">
              Back
            </Link>
            {r.st === "Pending" && !rejecting && (
              <>
                <button type="button" className="btn r" onClick={() => setRejecting(true)}>Reject</button>
                <button type="button" className="btn" onClick={() => act("approve")}>Approve</button>
              </>
            )}
            {r.st === "Pending" && rejecting && (
              <>
                <button type="button" className="btn o" onClick={() => setRejecting(false)}>Cancel</button>
                <button type="button" className="btn r" onClick={confirmReject}>Confirm Reject</button>
              </>
            )}
            {r.st === "Approved" && (
              <button type="button" className="btn y" onClick={() => act("borrow")}>Mark Borrowed</button>
            )}
          </div>
        </div>
      )}
    </StateView>
  );
}