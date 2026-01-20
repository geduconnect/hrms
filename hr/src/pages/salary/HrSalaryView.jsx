import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api";

export default function HrSalaryView() {
  const [employees, setEmployees] = useState([]);
  const [employeeId, setEmployeeId] = useState("");
  const [month, setMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  /* ================= LOAD EMPLOYEES ================= */
  useEffect(() => {
    api
      .get("/hr/employees")
      .then((res) => setEmployees(res.data || []))
      .catch(() => setEmployees([]));
  }, []);

  /* ================= LOAD SALARY ================= */
  const loadSalary = async () => {
    if (!employeeId) {
      alert("Please select an employee");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setData(null);

      const res = await api.get(
        `/salary/employee/${employeeId}?month=${month}`
      );

      setData(res.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to load salary");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main">
      <h2>HR – Employee Salary</h2>

      {/* ================= FILTERS ================= */}
      <div style={{ display: "flex", gap: 12, marginBottom: 15 }}>
        <select
          value={employeeId}
          onChange={(e) => setEmployeeId(e.target.value)}
        >
          <option value="">Select Employee</option>
          {employees.map((e) => (
            <option key={e.id} value={e.id}>
              {e.employee_code} – {e.first_name} {e.last_name}
            </option>
          ))}
        </select>

        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        />

        <button onClick={loadSalary}>View Salary</button>
      </div>

      {/* ================= LINKS ================= */}
      {employeeId && (
        <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
          {/* Attendance used for salary */}
          <Link to={`/hr/attendance/employee/${employeeId}?month=${month}`}>
            <button>📊 Attendance Used for Salary</button>
          </Link>

          <Link to={`/leaves/usage/employee/${employeeId}?month=${month}`}>
            <button style={{ background: "#6d28d9", color: "#fff" }}>
              📅 Leave Usage
            </button>
          </Link>
        </div>
      )}

      {/* ================= STATES ================= */}
      {loading && <p>Loading salary...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* ================= RESULT ================= */}
      {data && !loading && (
        <table border="1" cellPadding="10">
          <tbody>
            <tr>
              <td>Month</td>
              <td>{data.month}</td>
            </tr>
            <tr>
              <td>Monthly Salary</td>
              <td>₹{data.monthly_salary}</td>
            </tr>
            <tr>
              <td>Working Days</td>
              <td>{data.working_days}</td>
            </tr>
            <tr>
              <td>Attendance Days</td>
              <td>{data.attendance_days}</td>
            </tr>
            <tr>
              <td>Paid Leave Days</td>
              <td>{data.paid_leave_days}</td>
            </tr>
            <tr>
              <td><strong>Final Salary</strong></td>
              <td>
                <strong style={{ color: "#2e7d32" }}>
                  ₹{data.final_salary}
                </strong>
              </td>
            </tr>
          </tbody>
        </table>
      )}
    </div>
  );
}
