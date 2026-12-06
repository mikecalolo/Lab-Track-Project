import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useData } from "../DataContext.jsx";
import { useAction } from "../hooks.js";
import Badge from "../components/Badge.jsx";
import DataTable from "../components/DataTable.jsx";
import Msg from "../components/Msg.jsx";
import StateView from "../components/StateView.jsx";
import { CONDITIONS } from "../utils.js";

export default function Inventory() {
  const { equipment, loading, error, retry } = useData();
  const { error: actionError, run } = useAction();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [cond, setCond] = useState("");

  const categories = [...new Set(equipment.map((e) => e.cat))];
  const rows = equipment.filter(
    (e) =>
      (!q || (e.name + e.serial).toLowerCase().includes(q.toLowerCase())) &&
      (!cat || e.cat === cat) &&
      (!cond || e.cond === cond)
  );

  return (
    <StateView loading={loading} error={error} onRetry={retry}>
      <div className="row fl">
        <input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select value={cond} onChange={(e) => setCond(e.target.value)}>
          <option value="">All conditions</option>
          {CONDITIONS.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <Link className="btn y" to="/inventory/new">
          + Add Equipment
        </Link>
      </div>
      <Msg>{actionError}</Msg>

      <DataTable
        heads={["Name", "Category", "Serial No.", "Lab Room", "Total", "Avail.", "Condition", "Actions"]}
        empty={equipment.length ? "No equipment matches your filters." : "No equipment yet. Click “+ Add Equipment”."}
      >
        {rows.map((e) => (
          <tr key={e.id}>
            <td>{e.name}</td>
            <td>{e.cat}</td>
            <td>{e.serial}</td>
            <td>{e.room}</td>
            <td>{e.total}</td>
            <td>{e.avail}</td>
            <td><Badge s={e.cond} /></td>
            <td>
              <Link className="btn o" to={`/inventory/${e.id}/edit`}>
                Edit
              </Link>{" "}
              <button type="button" className="btn r"
                onClick={() => run(() => api(`/equipment/${e.id}`, { method: "DELETE" }), `Delete ${e.name}?`)}>
                Delete
              </button>
            </td>
          </tr>
        ))}
      </DataTable>
    </StateView>
  );
}