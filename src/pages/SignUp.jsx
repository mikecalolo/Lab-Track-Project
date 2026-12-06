import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { Shell, PasswordInput } from "../components/AuthShell.jsx";
import TermsModal from "../components/TermsModal.jsx";

function Field({ id, label, error, ...props }) {
  return (
    <>
      <div className="su-lab">
        <label htmlFor={id}>{label}</label>
        {error && <small className="su-err">{error}</small>}
      </div>
      <input id={id} className={"su-in" + (error ? " bad" : "")} {...props} />
    </>
  );
}

function CapIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 9 12 4 2 9l10 5 10-5z" />
      <path d="M6 11.5V16c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.5" />
      <path d="M22 9v6" />
    </svg>
  );
}

function PersonIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" />
    </svg>
  );
}

function AccountType({ value, onChange }) {
  const types = [
    { key: "Student", icon: <CapIcon />, text: "For CEIT students" },
    { key: "Professor", icon: <PersonIcon />, text: "For CEIT faculty members" },
  ];
  return (
    <>
      <div className="su-lab">
        <label id="su-type-label">Select Your Account Type</label>
      </div>
      <div className="su-types" role="radiogroup" aria-labelledby="su-type-label">
        {types.map((t) => {
          const on = value === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="radio"
              aria-checked={on}
              className={"su-type" + (on ? " on" : "")}
              onClick={() => onChange(t.key)}
            >
              <span className="su-type-ic">{t.icon}</span>
              <span className="su-type-name">{t.key}</span>
              <span className="su-type-txt">{t.text}</span>
              {on && <span className="su-type-badge">Selected</span>}
            </button>
          );
        })}
      </div>
    </>
  );
}

export default function SignUp() {
  const navigate = useNavigate();
  const [f, setF] = useState({ role: "Student", name: "", course: "", section: "", email: "", pw: "", pw2: "" });
  const [agree, setAgree] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const longEnough = f.pw.length >= 8;

  async function submit(e) {
    e.preventDefault();
    const name = f.name.trim().replace(/\s+/g, " ");
    const isStudent = f.role === "Student";
    const course = f.course.trim();
    const section = f.section.trim();
    const email = f.email.trim().toLowerCase();
    const n = {};

    if (!name) n.name = "Please enter your full name.";
    if (isStudent && !course) n.course = "Please enter your course.";
    if (isStudent && !section) n.section = "Please enter your section.";
    if (!email) n.email = "Please enter your CvSU email.";
    else if (!/^[^\s@]+@cvsu\.edu\.ph$/.test(email)) n.email = "Please use your CvSU email (@cvsu.edu.ph).";
    if (!longEnough) n.pw = "Password must be at least 8 characters.";
    if (f.pw2 !== f.pw) n.pw2 = "The passwords do not match. Please try again.";
    if (!agree) n.agree = "Please agree to the terms and policy.";

    setErr(n);
    if (Object.keys(n).length) return;

    setBusy(true);
    try {
      await api("/register", {
        method: "POST",
        auth: false,
        body: {
          name,
          email,
          password: f.pw,
          role: f.role,
          course: isStudent ? course : "",
          section: isStudent ? section : "",
        },
      });
      // After a successful sign-up, go to the sign-in page with the email filled in.
      navigate("/login", { state: { email, registered: true } });
    } catch (ex) {
      setErr(ex.errors || { email: ex.message });
      setBusy(false);
    }
  }

  return (
    <Shell active="signup">
      <form className="su-form" onSubmit={submit} noValidate>
        <h3 className="su-title">Create an Account</h3>
        <div className="su-sub">Get Started with LabTrack</div>
        <p className="su-desc">
          Register your account to access laboratory equipment, submit borrowing requests, and report laboratory
          issues.
        </p>

        <AccountType value={f.role} onChange={(role) => setF({ ...f, role })} />

        <Field id="su-name" label="Full name" error={err.name} placeholder="Enter your full name"
          value={f.name} onChange={set("name")} autoComplete="name" />

        {f.role === "Student" && (
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <Field id="su-course" label="Course" error={err.course} placeholder="e.g. BSIT"
                value={f.course} onChange={set("course")} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <Field id="su-section" label="Section" error={err.section} placeholder="e.g. 3-1"
                value={f.section} onChange={set("section")} />
            </div>
          </div>
        )}

        <Field id="su-email" label="Email" error={err.email} type="email" placeholder="Enter your CvSU email"
          value={f.email} onChange={set("email")} autoComplete="email" />

        <div className="su-lab">
          <label htmlFor="su-pw">Password</label>
          {err.pw && <small className="su-err">{err.pw}</small>}
        </div>
        <PasswordInput id="su-pw" placeholder="Enter your password" value={f.pw} onChange={set("pw")}
          bad={err.pw} autoComplete="new-password" />

        <div className="su-lab">
          <label htmlFor="su-pw2">Confirm password</label>
          {err.pw2 && <small className="su-err">{err.pw2}</small>}
        </div>
        <PasswordInput id="su-pw2" placeholder="Confirm your password" value={f.pw2} onChange={set("pw2")}
          bad={err.pw2} autoComplete="new-password" />

        {f.pw.length > 0 && !longEnough && <div className="su-rule">Password must be at least 8 characters</div>}

        <label className="su-terms">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          <span>
            I agree to the{" "}
            <a
              href="#terms"
              onClick={(e) => {
                e.preventDefault();
                setShowTerms(true);
              }}
            >
              Terms and Policy
            </a>
          </span>
        </label>
        {err.agree && <small className="su-err su-errl">{err.agree}</small>}

        <button type="submit" className="btn y" disabled={busy}>
          {busy ? "Creating account…" : "Sign up"}
        </button>
      </form>
      {showTerms && <TermsModal onClose={() => setShowTerms(false)} />}
    </Shell>
  );
}