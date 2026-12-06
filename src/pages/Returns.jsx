import { useState } from "react";
import { api } from "../api.js";
import { useData } from "../DataContext.jsx";
import { useAction } from "../hooks.js";
import Badge from "../components/Badge.jsx";
import DataTable from "../components/DataTable.jsx";
import Modal from "../components/Modal.jsx";
import Msg from "../components/Msg.jsx";
import StateView from "../components/StateView.jsx";
import { displayStatus, equipmentName, fmtDate, fmtShort, todayStr } from "../utils.js";

export default function Returns() {
  const { equipment, requests, loading, error, retry } = useData();
  const [target, setTarget] = useState(null); // the request being returned
  const borrowed = requests.filter((r) => r.st === "Borrowed");

  return (
    <StateView loading={loading} error={error} onRetry={retry}>
      <DataTable heads={["Borrower", "Equipment", "Qty", "Return by", "Status", ""]} empty="Nothing is currently borrowed.">
        {borrowed.map((r) => (
          <tr key={r.id}>
            <td>{r.user}</td>
            <td>{equipmentName(equipment, r.eq, r.eqName)}</td>
            <td>{r.qty}</td>
            <td>{fmtShort(r.due)}</td>
            <td><Badge s={displayStatus(r)} /></td>
            <td>
              <button type="button" className="btn" onClick={() => setTarget(r)}>
                Record Return
              </button>
            </td>
          </tr>
        ))}
      </DataTable>
      {target && <ReturnModal request={target} name={equipmentName(equipment, target.eq, target.eqName)}
        onClose={() => setTarget(null)} />}
    </StateView>
  );
}

function ReturnModal({ request: r, name, onClose }) {
  const { error, run } = useAction();
  const [cond, setCond] = useState("Good");
  const [ret, setRet] = useState(todayStr());

  async function confirm() {
    if (await run(() => api(`/requests/${r.id}/return`, { method: "POST", body: { cond, ret } }))) onClose();
  }

  return (
    <Modal onClose={onClose}>
      <h4>Record Return</h4>
      <p style={{ margin: "0 0 10px" }}>
        {r.user} · {name} × {r.qty} · return by {fmtDate(r.due)}
      </p>
      <Msg>{error}</Msg>
      <label htmlFor="rc">Return condition</label>
      <select id="rc" value={cond} onChange={(e) => setCond(e.target.value)}>
        <option>Good</option>
        <option>Damaged</option>
      </select>
      <label htmlFor="rd2">Date returned</label>
      <input id="rd2" type="date" value={ret} onChange={(e) => setRet(e.target.value)} />
      {ret && ret > r.due && <Msg>Returned after the return date → overdue recorded</Msg>}
      <button type="button" className="btn" onClick={confirm}>Confirm Return</button>{" "}
      <button type="button" className="btn o" onClick={onClose}>Cancel</button>
    </Modal>
  );
}