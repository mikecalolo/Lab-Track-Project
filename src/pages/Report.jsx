import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useData } from "../DataContext.jsx";
import Msg from "../components/Msg.jsx";
import { ISSUE_TYPES, ROOMS } from "../utils.js";

export default function Report() {
  const { reload } = useData();
  const navigate = useNavigate();
  const [cat, setCat] = useState("Hardware");
  const [type, setType] = useState(ISSUE_TYPES.Hardware[0]);
  const [item, setItem] = useState("");
  const [room, setRoom] = useState(ROOMS[0]);
  const [sw, setSw] = useState("");
  const [desc, setDesc] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const software = cat === "Software";

  function chooseCat(c) {
    setCat(c);
    setType(ISSUE_TYPES[c][0]);
    setMsg("");
  }

  async function submit(e) {
    e.preventDefault();
    if (!item.trim())
      return setMsg("Please enter the " + (software ? "affected computer" : "affected equipment / computer") + ".");
    if (!desc.trim() || (software && !sw.trim()))
      return setMsg("Please fill in " + (software ? "the software name and " : "") + "a description.");

    setBusy(true);
    setMsg("");
    try {
      await api("/issues", {
        method: "POST",
        body: { cat, type, item: item.trim(), room, sw: software ? sw.trim() : "", desc: desc.trim() },
      });
      await reload();
      navigate("/records", { state: { flash: "Report submitted. Status: Reported." } });
    } catch (ex) {
      setMsg(ex.message);
      setBusy(false);
    }
  }

  const choice = (value, label) => {
    const on = cat === value;
    return (
      <span
        className={"bd " + (on ? "ok" : "gr")}
        role="radio"
        aria-checked={on}
        tabIndex={0}
        onClick={() => chooseCat(value)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), chooseCat(value))}
      >
        {on ? "●" : "○"} {label}
      </span>
    );
  };

  return (
    <form className="card" style={{ maxWidth: 540 }} onSubmit={submit} noValidate>
      <h4>Report an Issue</h4>
      <Msg>{msg}</Msg>

      <label>Issue category</label>
      <div className="radio" role="radiogroup">
        {choice("Hardware", "Hardware problem")}
        {choice("Software", "Software problem")}
      </div>

      <label htmlFor="rt">Issue type</label>
      <select id="rt" value={type} onChange={(e) => setType(e.target.value)}>
        {ISSUE_TYPES[cat].map((t) => (
          <option key={t}>{t}</option>
        ))}
      </select>

      <label htmlFor="ri">{software ? "Affected computer" : "Affected equipment / computer"}</label>
      <input id="ri" placeholder={software ? "e.g. PC-05" : "e.g. PC-12, Projector"} value={item}
        onChange={(e) => setItem(e.target.value)} />

      <label htmlFor="rr">Laboratory room</label>
      <select id="rr" value={room} onChange={(e) => setRoom(e.target.value)}>
        {ROOMS.map((r) => (
          <option key={r}>{r}</option>
        ))}
      </select>

      {software && (
        <>
          <label htmlFor="rs">Software name</label>
          <input id="rs" placeholder="e.g. Visual Studio Code" value={sw} onChange={(e) => setSw(e.target.value)} />
        </>
      )}

      <label htmlFor="rd">Description</label>
      <textarea id="rd" rows="3" placeholder="Describe the problem…" value={desc}
        onChange={(e) => setDesc(e.target.value)} />

      <button type="submit" className="btn" disabled={busy}>
        {busy ? "Submitting…" : "Submit Report"}
      </button>{" "}
      <Link className="btn o" to="/equipment">
        Cancel
      </Link>
    </form>
  );
}