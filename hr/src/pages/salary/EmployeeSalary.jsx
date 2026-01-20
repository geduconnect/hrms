import { useEffect, useState } from "react";
import api from "../../api";

export default function EmployeeSalary() {
  const [employees, setEmployees] = useState([]);
  const [employeeId, setEmployeeId] = useState("");
  const [month, setMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/hr/employees").then((res) => {
      setEmployees(res.data || []);
    });
  }, []);

  const loadSalary = async () => {
    if (!employeeId) {
      alert("Select employee");
      return;
    }

    try {
      setLoading(true);
      setError("");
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
      <h2>Employee Salary (HR)</h2>

      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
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

      {loading && <p>Loading salary...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {data && !loading && (
        <table border="1" cellPadding="8">
          <tbody>
            <tr><td>Month</td><td>{data.month}</td></tr>
            <tr><td>Monthly Salary</td><td>₹{data.monthly_salary}</td></tr>
            <tr><td>Working Days</td><td>{data.working_days}</td></tr>
            <tr><td>Per Day Salary</td><td>₹{data.per_day_salary}</td></tr>
            <tr><td>Attendance Days</td><td>{data.attendance_days}</td></tr>
            <tr><td>Paid Leave Days</td><td>{data.paid_leave_days}</td></tr>
            <tr>
              <td><strong>Payable Days</strong></td>
              <td><strong>{data.payable_days}</strong></td>
            </tr>
            <tr>
              <td><strong>Final Salary</strong></td>
              <td><strong>₹{data.final_salary}</strong></td>
            </tr>
          </tbody>
        </table>
      )}
    </div>
  );
}
