import Badge from "./Badge.jsx";
import Modal from "./Modal.jsx";
import { courseSection, displayStatus, fmtDate } from "../utils.js";

function Info({ label, children }) {
  return (
    <div>
      <span className="k">{label}</span>
      <b>{children}</b>
    </div>
  );
}

// Floating window with the full details of a borrow request.
export function RequestModal({ request: r, name, onClose }) {
  return (
    <Modal wide onClose={onClose}>
      <h4>
        Borrow Request · {name} × {r.qty} <Badge s={displayStatus(r)} />
      </h4>

      <div className="dt-info">
        <Info label="Requested by">{r.user}</Info>
        <Info label="Role">{r.role}</Info>
        {r.role === "Student" && <Info label="Course / Section">{courseSection(r)}</Info>}
        <Info label="Quantity">{r.qty}</Info>
        <Info label="Date requested">{fmtDate(r.req)}</Info>
        <Info label="Date needed">{fmtDate(r.need)}</Info>
        <Info label="Return by">{fmtDate(r.due)}</Info>
        {r.st === "Returned" && (
          <>
            <Info label="Date returned">{fmtDate(r.ret)}</Info>
            <Info label="Return condition">{r.cond || "—"}</Info>
          </>
        )}
      </div>

      <span className="dt-lab">Purpose</span>
      <div className="dt-box">{r.purpose}</div>

      {r.st === "Rejected" && (
        <>
          <span className="dt-lab">Reason for rejection</span>
          <div className="dt-box">{r.reason || "No reason was given."}</div>
        </>
      )}

      <div className="dt-foot">
        <button type="button" className="btn" onClick={onClose}>
          Close
        </button>
      </div>
    </Modal>
  );
}

// Floating window with the full details of an issue report.
export function IssueModal({ issue: i, onClose }) {
  return (
    <Modal wide onClose={onClose}>
      <h4>
        Issue Report · {i.item} <Badge s={i.st} />
      </h4>

      <div className="dt-info">
        <Info label="Category">
          <Badge s={i.cat} />
        </Info>
        <Info label="Issue type">{i.type}</Info>
        <Info label="Item / computer">{i.item}</Info>
        <Info label="Laboratory room">{i.room}</Info>
        {i.sw && <Info label="Software">{i.sw}</Info>}
        <Info label="Reported by">{i.by}</Info>
        <Info label="Date reported">{fmtDate(i.date)}</Info>
      </div>

      <span className="dt-lab">Description</span>
      <div className="dt-box">{i.desc}</div>

      <div className="dt-foot">
        <button type="button" className="btn" onClick={onClose}>
          Close
        </button>
      </div>
    </Modal>
  );
}