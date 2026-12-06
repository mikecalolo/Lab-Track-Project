import Msg from "./Msg.jsx";

// Shows a loading or error state, otherwise the page content.
export default function StateView({ loading, error, onRetry, children }) {
  if (loading)
    return (
      <div className="state" role="status">
        Loading…
      </div>
    );
  if (error)
    return (
      <div className="state">
        <Msg>{error}</Msg>
        <button type="button" className="btn" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  return children;
}