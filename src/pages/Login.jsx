import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { Shell, PasswordInput } from "../components/AuthShell.jsx";
import { isAdmin } from "../utils.js";

export default function Login() {
  const { user, ready, login } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState((location.state && location.state.email) || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const registered = Boolean(location.state && location.state.registered);

  if (!ready)
    return (
      <div className="state" role="status">
        Loading…
      </div>
    );
  // Already signed in (or just signed in): go to where the user was heading, or to their home page.
  if (user) {
    const from = location.state && location.state.from && location.state.from.pathname;
    return <Navigate to={from || (isAdmin(user) ? "/dashboard" : "/equipment")} replace />;
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email.trim().toLowerCase(), password);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Shell active="signin">
      <form className="su-form" onSubmit={submit} noValidate>
        <h3 className="su-title">Sign in</h3>
        <div className="su-sub">Welcome Back!</div>
        <p className="su-desc">
          Log in to your account to manage equipment borrowing requests, access laboratory equipment, and report
          laboratory issues.
        </p>

        {registered && <div className="msg ok">Registration successful. You can now sign in.</div>}

        <div className="su-lab">
          <label htmlFor="em">Email</label>
        </div>
        <input
          id="em"
          className="su-in"
          type="email"
          placeholder="email@cvsu.edu.ph"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <div className="su-lab">
          <label htmlFor="pw">Password</label>
        </div>
        <PasswordInput
          id="pw"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && (
          <div className="su-err su-errl" role="alert">
            {error}
          </div>
        )}

        <button type="submit" className="btn y" disabled={busy}>
          {busy ? "Signing in…" : "Log in"}
        </button>
      </form>
    </Shell>
  );
}