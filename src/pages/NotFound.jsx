import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

export default function NotFound() {
  const { user } = useAuth();
  return (
    <div className="state notfound">
      <h3>404 · Page not found</h3>
      <p>The page you are looking for does not exist or may have been moved.</p>
      <Link className="btn y" to={user ? "/" : "/login"}>
        {user ? "Back to LabTrack" : "Go to sign in"}
      </Link>
    </div>
  );
}