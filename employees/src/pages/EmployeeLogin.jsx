import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function EmployeeLogin() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    employee_code: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post("/employee/auth/login", form);
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      alert("Invalid employee code or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 350, margin: "100px auto" }}>
      <h2>Employee Login</h2>

      <form onSubmit={submit}>
        <input
          name="employee_code"
          placeholder="Employee Code"
          value={form.employee_code}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}
