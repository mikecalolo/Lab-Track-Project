import { useData } from "../DataContext.jsx";
import Badge from "../components/Badge.jsx";
import DataTable from "../components/DataTable.jsx";
import StateView from "../components/StateView.jsx";
import { displayStatus, equipmentName } from "../utils.js";

function Stat({ value, label, tone = "" }) {
  return (
    <div className={"stat " + tone}>
      <b>{value}</b>
      <span>{label}</span>
    </div>
  );
}

export default function Dashboard() {
  const { equipment, requests, issues, loading, error, retry } = useData();
  const total = equipment.reduce((n, e) => n + e.total, 0);
  const available = equipment.reduce((n, e) => n + e.avail, 0);
  const pending = requests.filter((r) => r.st === "Pending").length;
  const openIssues = issues.filter((i) => i.st === "Reported" || i.st === "In progress").length;

  return (
    <StateView loading={loading} error={error} onRetry={retry}>
      <div className="grid g4">
        <Stat value={total} label="Total equipment" />
        <Stat value={available} label="Available" tone="bl" />
        <Stat value={pending} label="Pending requests" tone="y" />
        <Stat value={openIssues} label="Open issues" tone="r" />
      </div>

      <div className="grid g2" style={{ marginTop: 12 }}>
        <div className="card">
          <h4>Recent Borrowing Activity</h4>
          <DataTable heads={["User", "Item", "Status"]} empty="No borrowing activity yet.">
            {requests.slice(-5).reverse().map((r) => (
              <tr key={r.id}>
                <td>{r.user}</td>
                <td>{equipmentName(equipment, r.eq, r.eqName)}</td>
                <td><Badge s={displayStatus(r)} /></td>
              </tr>
            ))}
          </DataTable>
        </div>
        <div className="card">
          <h4>Recent Issue Activity</h4>
          <DataTable heads={["Item", "Room", "Status"]} empty="No issues reported yet.">
            {issues.slice(-5).reverse().map((i) => (
              <tr key={i.id}>
                <td>{i.item}</td>
                <td>{i.room}</td>
                <td><Badge s={i.st} /></td>
              </tr>
            ))}
          </DataTable>
        </div>
      </div>
    </StateView>
  );
}