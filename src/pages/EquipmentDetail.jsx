import { Link, useParams } from "react-router-dom";
import { useFetch } from "../hooks.js";
import Badge from "../components/Badge.jsx";
import StateView from "../components/StateView.jsx";
import { isBorrowable } from "../utils.js";

// Dynamic detail view: /equipment/:id  (GET /api/equipment/:id)
export default function EquipmentDetail() {
  const { id } = useParams();
  const { data: e, loading, error, status, retry } = useFetch(`/equipment/${id}`);

  if (status === 404)
    return (
      <div className="state">
        <h4>Equipment not found</h4>
        <p>This item does not exist or was deleted.</p>
        <Link className="btn" to="/equipment">
          Back to equipment
        </Link>
      </div>
    );

  return (
    <StateView loading={loading} error={error} onRetry={retry}>
      {e && (
        <div className="card" style={{ maxWidth: 640 }}>
          <h4>{e.name}</h4>
          <div className="dt-info">
            <div><span className="k">Category</span><b>{e.cat}</b></div>
            <div><span className="k">Serial number</span><b>{e.serial}</b></div>
            <div><span className="k">Lab room</span><b>{e.room}</b></div>
            <div><span className="k">Condition</span><b><Badge s={e.cond} /></b></div>
            <div><span className="k">Available</span><b>{e.avail} of {e.total}</b></div>
          </div>
          {e.desc && (
            <>
              <span className="dt-lab">Description</span>
              <div className="dt-box">{e.desc}</div>
            </>
          )}
          {isBorrowable(e) ? (
            <Link className="btn y" to={`/borrow/${e.id}`}>
              Borrow this item
            </Link>
          ) : (
            <button type="button" className="btn" disabled>
              Unavailable
            </button>
          )}{" "}
          <Link className="btn o" to="/equipment">
            Back
          </Link>
        </div>
      )}
    </StateView>
  );
}