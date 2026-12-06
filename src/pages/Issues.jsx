import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useData } from "../DataContext.jsx";
import Badge from "../components/Badge.jsx";
import DataTable from "../components/DataTable.jsx";
import StateView from "../components/StateView.jsx";
import { ISSUE_STATUSES, fmtShort } from "../utils.js";

export default function Issues() {
  const { issues, loading, error, retry } = useData();
  const navigate = useNavigate();
  const [st, setSt] = useState("");
  const [cat, setCat] = useState("");
  const rows = issues.filter((i) => (!st || i.st === st) && (!cat || i.cat === cat));

  return (
    <StateView loading={loading} error={error} onRetry={retry}>
      <div className="row fl">
        <select value={st} onChange={(e) => setSt(e.target.value)}>
          <option value="">All statuses</option>
          {ISSUE_STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">All categories</option>
          <option>Hardware</option>
          <option>Software</option>
        </select>
      </div>

      <DataTable
        heads={["Category", "Issue type", "Item", "Room", "Software", "Reported by", "Date", "Status"]}
        empty={issues.length ? "No issues match your filters." : "No issues have been reported."}
      >
        {rows.map((i) => (
          <tr key={i.id} className="clk" title="Click to view details" onClick={() => navigate(`/issues/${i.id}`)}>
            <td><Badge s={i.cat} /></td>
            <td>{i.type}</td>
            <td>
              <Link to={`/issues/${i.id}`} onClick={(e) => e.stopPropagation()}>
                {i.item}
              </Link>
            </td>
            <td>{i.room}</td>
            <td>{i.sw || "—"}</td>
            <td>{i.by}</td>
            <td>{fmtShort(i.date)}</td>
            <td><Badge s={i.st} /></td>
          </tr>
        ))}
      </DataTable>
    </StateView>
  );
}