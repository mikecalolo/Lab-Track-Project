import { useState } from "react";
import { Link } from "react-router-dom";
import { useData } from "../DataContext.jsx";
import Badge from "../components/Badge.jsx";
import DataTable from "../components/DataTable.jsx";
import StateView from "../components/StateView.jsx";
import { isBorrowable } from "../utils.js";

export default function EquipmentList() {
  const { equipment, loading, error, retry } = useData();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [av, setAv] = useState("");

  const categories = [...new Set(equipment.map((e) => e.cat))];
  const rows = equipment.filter(
    (e) =>
      (!q || e.name.toLowerCase().includes(q.toLowerCase())) &&
      (!cat || e.cat === cat) &&
      (!av || (av === "Available") === isBorrowable(e))
  );

  return (
    <StateView loading={loading} error={error} onRetry={retry}>
      <div className="row">
        <input placeholder="Search equipment…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select value={av} onChange={(e) => setAv(e.target.value)}>
          <option value="">Any availability</option>
          <option>Available</option>
          <option>Unavailable</option>
        </select>
      </div>

      <DataTable
        heads={["Equipment", "Category", "Lab Room", "Qty Available", "Condition", ""]}
        empty={equipment.length ? "No equipment matches your filters." : "No equipment has been added yet."}
      >
        {rows.map((e) => (
          <tr key={e.id}>
            <td>
              <Link to={`/equipment/${e.id}`}>{e.name}</Link>
            </td>
            <td>{e.cat}</td>
            <td>{e.room}</td>
            <td>
              {e.avail} / {e.total}
            </td>
            <td>
              <Badge s={e.cond} />
            </td>
            <td>
              {isBorrowable(e) ? (
                <Link className="btn y" to={`/borrow/${e.id}`}>
                  Borrow
                </Link>
              ) : (
                <button type="button" className="btn" disabled>
                  Unavailable
                </button>
              )}
            </td>
          </tr>
        ))}
      </DataTable>
    </StateView>
  );
}