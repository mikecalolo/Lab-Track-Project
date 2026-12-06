import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";
import { useAction, useFetch } from "../hooks.js";
import Badge from "../components/Badge.jsx";
import Msg from "../components/Msg.jsx";
import StateView from "../components/StateView.jsx";
import { ISSUE_STATUSES, fmtDate } from "../utils.js";

function Info({ label, children }) {
  return (
    <div>
      <span className="k">{label}</span>
      <b>{children}</b>
    </div>
  );
}

// Dynamic detail view: /issues/:id  (GET /api/issues/:id, then PATCH to change the status)
export default function IssueDetail() {
  const { id } = useParams();
  const { data: i, loading, error, status, retry } = useFetch(`/issues/${id}`);
  const { error: actionError, run } = useAction();
  const navigate = useNavigate();
  const [chosen, setChosen] = useState("");

  async function save() {
    const st = chosen || i.st;
    if (await run(() => api(`/issues/${id}`, { method: "PATCH", body: { st } }))) navigate("/issues");
  }

  if (status === 404)
    return (
      <div className="state">
        <h4>Issue not found</h4>
        <Link className="btn" to="/issues">
          Back to issues
        </Link>
      </div>
    );

  return (
    <StateView loading={loading} error={error} onRetry={retry}>
      {i && (
        <div className="card" style={{ maxWidth: 680 }}>
          <h4>
            Reported Issue · {i.item} <Badge s={i.st} />
          </h4>
          <Msg>{actionError}</Msg>
          <div className="dt-info">
            <Info label="Category"><Badge s={i.cat} /></Info>
            <Info label="Issue type">{i.type}</Info>
            <Info label="Item / computer">{i.item}</Info>
            <Info label="Laboratory room">{i.room}</Info>
            {i.sw && <Info label="Software">{i.sw}</Info>}
            <Info label="Reported by">{i.by}</Info>
            <Info label="Date reported">{fmtDate(i.date)}</Info>
          </div>
          <span className="dt-lab">Description</span>
          <div className="dt-box">{i.desc}</div>

          <label htmlFor="ist" className="dt-lab">Change status</label>
          <select id="ist" value={chosen || i.st} onChange={(e) => setChosen(e.target.value)}>
            {ISSUE_STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>

          <div className="dt-foot">
            <Link className="btn o" to="/issues">
              Cancel
            </Link>
            <button type="button" className="btn" onClick={save}>Save</button>
          </div>
        </div>
      )}
    </StateView>
  );
}