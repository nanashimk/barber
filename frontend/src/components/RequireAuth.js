import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-10 text-center text-ash">Chargement…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
