import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../api";

export default function EmployeeProtectedRoute({ children }) {
  const [loading, setLoading] = useState(true);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    api
      .get("/employee/auth/me")
      .then(() => {
        setOk(true);
        setLoading(false);
      })
      .catch(() => {
        setOk(false);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Checking session...</div>;
  if (!ok) return <Navigate to="/login" replace />;

  return children;
}
