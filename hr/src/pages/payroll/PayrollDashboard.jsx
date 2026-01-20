import { useEffect, useState } from "react";
import api from "../../api";

export default function PayrollDashboard() {
  const [month, setMonth] = useState("");
  const [rows, setRows] = useState([]);

  const load = async () => {
    const res = await api.get(`/payroll/preview?month=${month}`);
    setRows(res.data || []);
  };

  const lockPayroll = async () => {
    if (!window.confirm("Lock payroll? This cannot be undone.")) return;
    await api.post("/payroll/lock", { month });
    alert("Payroll locked");
  };

  return (
    <div className="main">
      <h2>Payroll Approval</h2>

      <input
        type="month"
        value={month}
        onChange={(e) => setMonth(e.target.value)}
      />
      <button onClick={load} style={{ marginLeft: 10 }}>
        Load
      </button>

      {rows.length > 0 && (
        <>
          <table border="1" cellPadding="8">
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Monthly Salary</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.employee_id}>
                  <td>{r.employee_id}</td>
                  <td>₹{r.monthly_salary}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <button
            style={{ marginTop: 15, background: "#dc2626", color: "#fff" }}
            onClick={lockPayroll}
          >
            Lock Payroll
          </button>
        </>
      )}
    </div>
  );
}
