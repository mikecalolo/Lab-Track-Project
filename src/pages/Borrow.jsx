import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";
import { useData } from "../DataContext.jsx";
import Badge from "../components/Badge.jsx";
import Msg from "../components/Msg.jsx";
import StateView from "../components/StateView.jsx";
import { todayStr } from "../utils.js";

export default function Borrow() {
  const { id } = useParams();
  const { equipment, loading, error, retry, reload } = useData();
  const navigate = useNavigate();
  const [eqId, setEqId] = useState(id || "");
  const [qty, setQty] = useState(1);
  const [purpose, setPurpose] = useState("");
  const [need, setNeed] = useState("");
  const [due, setDue] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const today = todayStr();

  // Controlled form: the selected item comes from state, falling back to the URL id, then the first item.
  const selected = equipment.find((e) => e.id === eqId) || equipment.find((e) => e.id === id) || equipment[0];

  async function submit(e) {
    e.preventDefault();
    const n = Number(qty);
    let err = "";
    if (!selected) err = "There is no equipment to borrow.";
    else if (!purpose.trim()) err = "Please enter a purpose.";
    else if (!need) err = "Please choose when you need it.";
    else if (!due) err = "Please choose when you will return it.";
    else if (due < need) err = "The return date cannot be before the date needed.";
    else if (!Number.isInteger(n) || n < 1) err = "Quantity must be at least 1.";
    else if (n > selected.avail) err = "Only " + selected.avail + " available.";
    if (err) return setMsg(err);

    setBusy(true);
    setMsg("");
    try {
      await api("/requests", {
        method: "POST",
        body: { eq: selected.id, qty: n, purpose: purpose.trim(), need, due },
      });
      await reload();
      // Redirect after a successful submit.
      navigate("/records", { state: { flash: "Request submitted. Status: Pending." } });
    } catch (ex) {
      setMsg(ex.message);
      setBusy(false);
    }
  }

  return (
    <StateView loading={loading} error={error} onRetry={retry}>
      <form className="grid g2" onSubmit={submit} noValidate>
        <div className="card">
          <h4>Request Details</h4>
          <Msg>{msg}</Msg>

          <label htmlFor="bq">Equipment</label>
          <select id="bq" value={selected ? selected.id : ""} onChange={(e) => setEqId(e.target.value)}>
            {equipment.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>

          <label htmlFor="bn">Quantity</label>
          <input id="bn" type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} />

          <label htmlFor="bp">Purpose</label>
          <textarea id="bp" rows="3" placeholder="Class activity…" value={purpose}
            onChange={(e) => setPurpose(e.target.value)} />

          <div className="grid g2">
            <div>
              <label htmlFor="bnd">When do you need it?</label>
              <input id="bnd" type="date" min={today} value={need} onChange={(e) => setNeed(e.target.value)} />
            </div>
            <div>
              <label htmlFor="bd">When will you return it?</label>
              <input id="bd" type="date" min={need || today} value={due} onChange={(e) => setDue(e.target.value)} />
            </div>
          </div>

          <button type="submit" className="btn" disabled={busy}>
            {busy ? "Submitting…" : "Submit Request"}
          </button>{" "}
          <Link className="btn o" to="/equipment">
            Cancel
          </Link>
        </div>

        <div className="card">
          <h4>Selected Item</h4>
          {selected ? (
            <p style={{ margin: 0 }}>
              {selected.name}
              <br />
              Lab: {selected.room}
              <br />
              Available: {selected.avail} of {selected.total}
              <br />
              Condition: <Badge s={selected.cond} />
              <br />
              <Link to={`/equipment/${selected.id}`}>View details</Link>
            </p>
          ) : (
            "No equipment."
          )}
        </div>
      </form>
    </StateView>
  );
}