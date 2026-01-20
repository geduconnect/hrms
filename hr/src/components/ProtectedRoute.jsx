import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const { loading, authenticated } = useAuth();

  if (loading) return null; // or spinner
  if (!authenticated) return <Navigate to="/" replace />;

  return children;
}
