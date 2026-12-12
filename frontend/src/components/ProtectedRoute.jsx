import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth.js";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, chargement } = useAuth();

  if (chargement) {
    return <div className="chargement">Chargement…</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
