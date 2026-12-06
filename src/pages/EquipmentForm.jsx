import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";
import { useData } from "../DataContext.jsx";
import { useFetch } from "../hooks.js";
import Msg from "../components/Msg.jsx";
import StateView from "../components/StateView.jsx";
import { CONDITIONS, EQUIPMENT_CATEGORIES, ROOMS } from "../utils.js";

const BLANK = { name: "", cat: "", serial: "", room: ROOMS[0], total: 1, cond: "Good", desc: "" };

// /inventory/new  -> add form      /inventory/:id/edit  -> edit form (loaded with GET /api/equipment/:id)
export default function EquipmentForm() {
  const { id } = useParams();
  return id ? <EditLoader id={id} /> : <FormBody initial={BLANK} />;
}

function EditLoader({ id }) {
  const { data, loading, error, status, retry } = useFetch(`/equipment/${id}`);
  if (status === 404)
    return (
      <div className="state">
        <h4>Equipment not found</h4>
        <Link className="btn" to="/inventory">
          Back to inventory
        </Link>
      </div>
    );
  return (
    <StateView loading={loading} error={error} onRetry={retry}>
      {data && <FormBody initial={data} id={id} />}
    </StateView>
  );
}

function FormBody({ initial, id }) {
  const { equipment, reload } = useData();
  const navigate = useNavigate();
  const [f, setF] = useState({ ...initial, total: initial.total });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  // Preset categories plus any category already used by saved equipment.
  const categories = [...new Set([...EQUIPMENT_CATEGORIES, ...equipment.map((e) => e.cat), f.cat].filter(Boolean))];

  async function submit(e) {
    e.preventDefault();
    const body = {
      name: f.name.trim(),
      cat: f.cat.trim(),
      serial: f.serial.trim(),
      total: Number(f.total),
      room: f.room,
      cond: f.cond,
      desc: (f.desc || "").trim(),
    };
    if (!body.name || !body.cat || !body.serial || !(body.total >= 1))
      return setMsg("Name, category, serial number and a quantity of 1 or more are required.");

    setBusy(true);
    setMsg("");
    try {
      await api(id ? `/equipment/${id}` : "/equipment", { method: id ? "PUT" : "POST", body });
      await reload();
      navigate("/inventory"); // redirect after a successful save
    } catch (ex) {
      setMsg(ex.message);
      setBusy(false);
    }
  }

  return (
    <form className="card" style={{ maxWidth: 720 }} onSubmit={submit} noValidate>
      <h4>{id ? "Edit" : "Add"} Equipment</h4>
      <Msg>{msg}</Msg>
      <div className="grid g3">
        <div>
          <label htmlFor="mn">Name</label>
          <input id="mn" value={f.name} onChange={set("name")} />
        </div>
        <div>
          <label htmlFor="ms">Serial number</label>
          <input id="ms" value={f.serial} onChange={set("serial")} />
        </div>
        <div>
          <label htmlFor="mt">Total quantity</label>
          <input id="mt" type="number" min="1" value={f.total} onChange={set("total")} />
        </div>
        <div>
          <label htmlFor="mc">Category</label>
          <select id="mc" value={f.cat} onChange={set("cat")}>
            {!f.cat && <option value="">Select category</option>}
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="mr">Lab room</label>
          <select id="mr" value={f.room} onChange={set("room")}>
            {ROOMS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="mo">Condition</label>
          <select id="mo" value={f.cond} onChange={set("cond")}>
            {CONDITIONS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>
      <label htmlFor="md">Description</label>
      <input id="md" value={f.desc || ""} onChange={set("desc")} />

      <button type="submit" className="btn" disabled={busy}>
        {busy ? "Saving…" : "Save"}
      </button>{" "}
      <Link className="btn o" to="/inventory">
        Cancel
      </Link>
    </form>
  );
}