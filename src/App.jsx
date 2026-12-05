import { useEffect, useState } from "react";
import { initLabTrack } from "./script.js";
import { TERMS } from "./terms.js";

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

function PasswordInput({ id, value, onChange, placeholder, bad }) {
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
        autoComplete="new-password"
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

function LoginPassword() {
  const [show, setShow] = useState(false);
  return (
    <div className="su-pw">
      <input
        id="pw"
        className="su-in"
        type={show ? "text" : "password"}
        placeholder="Enter your password"
        autoComplete="current-password"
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

function Shell({ active = "signup", onSignUp, onSignIn, children }) {
  return (
    <div className="su">
      <div className="su-left">
        <header className="su-top">
          <img className="su-logo-img" src="/logo.png" alt="LabTrack" />
          <div className="su-pill">
            <button
              type="button"
              className={active === "signup" ? "on" : ""}
              onClick={active === "signup" ? undefined : onSignUp}
            >
              Sign up
            </button>
            <button
              type="button"
              className={active === "signin" ? "on" : ""}
              onClick={active === "signin" ? undefined : () => onSignIn("")}
            >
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

function CapIcon() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 9 12 4 2 9l10 5 10-5z" />
      <path d="M6 11.5V16c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.5" />
      <path d="M22 9v6" />
    </svg>
  );
}

function PersonIcon() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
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

function TermsModal({ onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const list = (items) => (
    <ul>
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );

  return (
    <div className="tm-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="tm" role="dialog" aria-modal="true" aria-labelledby="tm-title">
        <div className="tm-head">
          <div>
            <h3 id="tm-title">{TERMS.title}</h3>
            <small>Last Updated: {TERMS.updated}</small>
          </div>
          <button type="button" className="tm-x" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="tm-body">
          {TERMS.intro.map((p) => (
            <p key={p}>{p}</p>
          ))}

          {TERMS.sections.map((s) => (
            <section key={s.title}>
              <h4>{s.title}</h4>
              {s.intro && s.intro.map((p) => <p key={p}>{p}</p>)}
              {s.items && list(s.items)}
              {s.subs &&
                s.subs.map((b) => (
                  <div key={b.title}>
                    <h5>{b.title}</h5>
                    {b.intro && b.intro.map((p) => <p key={p}>{p}</p>)}
                    {b.items && list(b.items)}
                  </div>
                ))}
            </section>
          ))}

          <p className="tm-close-line">{TERMS.closing}</p>
        </div>

        <div className="tm-foot">
          <button type="button" className="btn y" onClick={onClose} autoFocus>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function SignUp({ onSignIn, onDone }) {
  const [f, setF] = useState({
    role: "Student",
    name: "",
    course: "",
    section: "",
    email: "",
    pw: "",
    pw2: "",
  });
  const [agree, setAgree] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [err, setErr] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const longEnough = f.pw.length >= 8;

  async function submit(e) {
    e.preventDefault();
    const nm = f.name.trim().replace(/\s+/g, " ");
    const isStudent = f.role === "Student";
    const cs = f.course.trim();
    const sec = f.section.trim();
    const em = f.email.trim().toLowerCase();
    const n = {};

    if (!nm) n.name = "Please enter your full name.";
    if (isStudent && !cs) n.course = "Please enter your course.";
    if (isStudent && !sec) n.section = "Please enter your section.";
    if (!em) n.email = "Please enter your CvSU email.";
    else if (!/^[^\s@]+@cvsu\.edu\.ph$/.test(em))
      n.email = "Please use your CvSU email (@cvsu.edu.ph).";
    if (!longEnough) n.pw = "Password must be at least 8 characters.";
    if (f.pw2 !== f.pw) n.pw2 = "The passwords do not match. Please try again.";
    if (!agree) n.agree = "Please agree to the terms and policy.";

    setErr(n);
    if (Object.keys(n).length) return;

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: nm,
          email: em,
          password: f.pw,
          role: f.role,
          course: isStudent ? cs : "",
          section: isStudent ? sec : "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.errors || { email: "Something went wrong. Please try again." });
        return;
      }
      onDone(em);
    } catch {
      setErr({ email: "Cannot reach the server. Is it running?" });
    }
  }

  return (
    <Shell active="signup" onSignIn={onSignIn}>
      <form className="su-form" onSubmit={submit} noValidate>
        <h3 className="su-title">Create an Account</h3>
        <div className="su-sub">Get Started with LabTrack</div>
        <p className="su-desc">Register your account to access laboratory equipment, submit borrowing requests, and report laboratory issues.</p>

        <AccountType value={f.role} onChange={(r) => setF({ ...f, role: r })} />

        <div className="su-lab">
          <label htmlFor="su-name">Full name</label>
          {err.name && <small className="su-err">{err.name}</small>}
        </div>
        <input
          id="su-name"
          className={"su-in" + (err.name ? " bad" : "")}
          type="text"
          placeholder="Enter your full name"
          value={f.name}
          onChange={set("name")}
          autoComplete="name"
        />

        {f.role === "Student" && (
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="su-lab">
                <label htmlFor="su-course">Course</label>
                {err.course && <small className="su-err">{err.course}</small>}
              </div>
              <input
                id="su-course"
                className={"su-in" + (err.course ? " bad" : "")}
                type="text"
                placeholder="e.g. BSIT"
                value={f.course}
                onChange={set("course")}
              />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="su-lab">
                <label htmlFor="su-section">Section</label>
                {err.section && <small className="su-err">{err.section}</small>}
              </div>
              <input
                id="su-section"
                className={"su-in" + (err.section ? " bad" : "")}
                type="text"
                placeholder="e.g. 3-1"
                value={f.section}
                onChange={set("section")}
              />
            </div>
          </div>
        )}

        <div className="su-lab">
          <label htmlFor="su-email">Email</label>
          {err.email && <small className="su-err">{err.email}</small>}
        </div>
        <input
          id="su-email"
          className={"su-in" + (err.email ? " bad" : "")}
          type="email"
          placeholder="Enter your CvSU email"
          value={f.email}
          onChange={set("email")}
          autoComplete="email"
        />

        <div className="su-lab">
          <label htmlFor="su-pw">Password</label>
          {err.pw && <small className="su-err">{err.pw}</small>}
        </div>
        <PasswordInput
          id="su-pw"
          placeholder="Enter your password"
          value={f.pw}
          onChange={set("pw")}
          bad={err.pw}
        />

        <div className="su-lab">
          <label htmlFor="su-pw2">Confirm password</label>
          {err.pw2 && <small className="su-err">{err.pw2}</small>}
        </div>
        <PasswordInput
          id="su-pw2"
          placeholder="Confirm your password"
          value={f.pw2}
          onChange={set("pw2")}
          bad={err.pw2}
        />

        {f.pw.length > 0 && !longEnough && (
          <div className="su-rule">Password must be at least 8 characters</div>
        )}

        <label className="su-terms">
          <input
            type="checkbox"
            checked={agree}
            onChange={(e) => setAgree(e.target.checked)}
          />
          <span>
            I agree to the{" "}
            <a
              href="#"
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

        <button type="submit" className="btn y">Sign up</button>
      </form>
      {showTerms && <TermsModal onClose={() => setShowTerms(false)} />}
    </Shell>
  );
}

function Success({ email, onSignIn }) {
  return (
    <Shell active="signup" onSignIn={onSignIn}>
      <div className="su-done">
        <h3 className="su-title">Registration Successful</h3>
        <p>
          Your account has been successfully created. You can now sign in using
          your registered credentials to access your account.
        </p>
        <button type="button" className="btn y" onClick={() => onSignIn(email)}>
          Sign in
        </button>
      </div>
    </Shell>
  );
}

export default function App() {
  const [page, setPage] = useState("login"); // "login" | "signup" | "success"
  const [email, setEmail] = useState("");

  useEffect(() => {
    initLabTrack();
  }, []);

  function goLogin(prefill) {
    setPage("login");
    const em = document.getElementById("em");
    const pw = document.getElementById("pw");
    if (em) em.value = prefill || "";
    if (pw) pw.value = "";
    window.scrollTo(0, 0);
  }

  function goSignup() {
    setPage("signup");
    window.scrollTo(0, 0);
  }

  return (
    <>
      <section id="login" style={page === "login" ? undefined : { display: "none" }}>
        <Shell active="signin" onSignUp={goSignup} onSignIn={goLogin}>
          <div className="su-form">
            <h3 className="su-title">Sign in</h3>
            <div className="su-sub">Welcome Back!</div>
            <p className="su-desc">Log in to your account to manage equipment borrowing requests, access laboratory equipment, and report laboratory issues.</p>

            <div className="su-lab">
              <label htmlFor="em">Email</label>
            </div>
            <input
              id="em"
              className="su-in"
              type="email"
              placeholder="email@cvsu.edu.ph"
              autoComplete="username"
            />

            <div className="su-lab">
              <label htmlFor="pw">Password</label>
            </div>
            <LoginPassword />

            <div id="lerr" className="su-err su-errl" hidden>
              Invalid email or password.
            </div>

            <button type="button" className="btn y" id="lgo">
              Log in
            </button>

            <div className="su-alt">
              <a href="#" onClick={(e) => e.preventDefault()}>
                Forgot password
              </a>
            </div>
          </div>
        </Shell>
      </section>

      {page === "signup" && (
        <SignUp
          onSignIn={goLogin}
          onDone={(em) => {
            setEmail(em);
            setPage("success");
            window.scrollTo(0, 0);
          }}
        />
      )}
      {page === "success" && <Success email={email} onSignIn={goLogin} />}

      <div id="app" className="app" hidden></div>
      <div id="modal" hidden></div>
    </>
  );
}