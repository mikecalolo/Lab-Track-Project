import { Link, useNavigate } from "react-router-dom";
import { useData } from "../DataContext.jsx";
import Badge from "../components/Badge.jsx";
import DataTable from "../components/DataTable.jsx";
import StateView from "../components/StateView.jsx";
import { courseSection, displayStatus, equipmentName, fmtShort } from "../utils.js";

export default function Requests() {
  const { equipment, requests, loading, error, retry } = useData();
  const navigate = useNavigate();

  return (
    <StateView loading={loading} error={error} onRetry={retry}>
      <DataTable
        heads={["Requested by", "Course / Section", "Role", "Equipment", "Qty", "Needed", "Return by", "Status"]}
        empty="No borrow requests yet."
      >
        {requests.map((r) => (
          <tr key={r.id} className="clk" title="Click to view details" onClick={() => navigate(`/requests/${r.id}`)}>
            <td>
              <Link to={`/requests/${r.id}`} onClick={(e) => e.stopPropagation()}>
                {r.user}
              </Link>
            </td>
            <td>{courseSection(r)}</td>
            <td>{r.role}</td>
            <td>{equipmentName(equipment, r.eq, r.eqName)}</td>
            <td>{r.qty}</td>
            <td>{fmtShort(r.need)}</td>
            <td>{fmtShort(r.due)}</td>
            <td><Badge s={displayStatus(r)} /></td>
          </tr>
        ))}
      </DataTable>
    </StateView>
  );
}