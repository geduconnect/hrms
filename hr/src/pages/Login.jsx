import { useEffect, useState } from "react";
import api from "../api";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [error, setError] = useState("");

  // 🔐 CHECK AUTH ON LOAD
  useEffect(() => {
    api.get("/auth/check-auth")
      .then(() => {
        window.location.href = "/dashboard";
      })
      .catch(() => {});
  }, []);

  const handleLogin = async () => {
  try {
    await api.post("/auth/login", { username, password, role });
    window.location.href = "/dashboard";
  } catch {
    setError("Invalid credentials");
  }
};
  return (
    <div className="login-body">
      <div className="login-box">
        <h2>HRMS Login</h2>

        <input placeholder="Username" onChange={e => setUsername(e.target.value)} />
        <input type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} />

        <select onChange={e => setRole(e.target.value)}>
          <option value="">Select Role</option>
          <option value="ADMIN">Admin</option>
          <option value="HR">HR</option>
          <option value="EMPLOYEE">Employee</option>
        </select>

        <button onClick={handleLogin}>Login</button>
        {error && <p style={{ color: "red" }}>{error}</p>}
      </div>
    </div>
  );
}
