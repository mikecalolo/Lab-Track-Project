import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { DataProvider } from "../DataContext.jsx";
import { isAdmin } from "../utils.js";

// Only signed-in users get past this. It also loads the lab data once for everything inside.
export function RequireAuth() {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready)
    return (
      <div className="state" role="status">
        Loading…
      </div>
    );
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return (
    <DataProvider>
      <Outlet />
    </DataProvider>
  );
}

// role="admin" pages are for admins only; role="user" pages are for students and professors.
export function RequireRole({ role }) {
  const { user } = useAuth();
  if ((role === "admin") !== isAdmin(user)) return <Navigate to="/" replace />;
  return <Outlet />;
}

export function HomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={isAdmin(user) ? "/dashboard" : "/equipment"} replace />;
}