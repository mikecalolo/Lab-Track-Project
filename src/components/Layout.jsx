import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { useData } from "../DataContext.jsx";
import { MENU, isAdmin, pageTitle } from "../utils.js";

export default function Layout() {
  const { user, logout } = useAuth();
  const { reload } = useData();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const firstRun = useRef(true);

  const admin = isAdmin(user);
  const items = MENU[admin ? "admin" : "user"];

  // On every page change: scroll to top and pick up changes made by other users.
  useEffect(() => {
    window.scrollTo(0, 0);
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    reload();
  }, [pathname, reload]);

  function handleLogout() {
    navigate("/login", { replace: true });
    logout();
  }

  return (
    <div className="app">
      <div className="mbar">
        <button type="button" className="burger" onClick={() => setMenuOpen(true)} aria-label="Open menu">
          ☰
        </button>
        <div className="logo">
          Lab<span>Track</span>
        </div>
        <span className="mrole">{user.role}</span>
      </div>
      <div className={"scrim" + (menuOpen ? " show" : "")} onClick={() => setMenuOpen(false)} />

      <nav className={"side" + (menuOpen ? " open" : "")}>
        <div className="logo">
          <div>
            Lab<span>Track</span>
            {admin && <small> ADMIN</small>}
          </div>
          <button type="button" className="x" onClick={() => setMenuOpen(false)} aria-label="Close menu">
            ✕
          </button>
        </div>
        {items.map(([to, label]) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => "i" + (isActive ? " on" : "")}
            onClick={() => setMenuOpen(false)}
          >
            {label}
          </NavLink>
        ))}
        <button type="button" className="i out" onClick={handleLogout}>
          Log out
        </button>
      </nav>

      <main className="main">
        <div className="top">
          <h3>{pageTitle(pathname, admin)}</h3>
          <span className="user">
            {user.name}
            {admin ? "" : " · " + user.role}
          </span>
        </div>
        <Outlet />
      </main>
    </div>
  );
}