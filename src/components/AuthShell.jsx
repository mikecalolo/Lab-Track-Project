import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Eye({ off }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
      <circle cx="12" cy="12" r="3" />
      {off && <line x1="3" y1="3" x2="21" y2="21" />}
    </svg>
  );
}

export function PasswordInput({ id, value, onChange, placeholder, bad, autoComplete = "current-password" }) {
  const [show, setShow] = useState(false);
  return (
    <div className="su-pw">
      <input
        id={id}
        className={"su-in" + (bad ? " bad" : "")}
        type={show ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
      />
      <button
        type="button"
        className="su-eye"
        onClick={() => setShow(!show)}
        aria-label={show ? "Hide password" : "Show password"}
      >
        <Eye off={!show} />
      </button>
    </div>
  );
}

// Two-column frame used by the Sign in and Sign up pages.
export function Shell({ active, children }) {
  const navigate = useNavigate();
  return (
    <div className="su">
      <div className="su-left">
        <header className="su-top">
          <img className="su-logo-img" src="/logo.png" alt="LabTrack" />
          <div className="su-pill">
            <button type="button" className={active === "signup" ? "on" : ""} onClick={() => navigate("/signup")}>
              Sign up
            </button>
            <button type="button" className={active === "signin" ? "on" : ""} onClick={() => navigate("/login")}>
              Sign in
            </button>
          </div>
        </header>
        <div className="su-body">{children}</div>
      </div>
      <div className="su-photo" role="img" aria-label="Student using a laptop" />
    </div>
  );
}