import { useEffect, useState } from "react";
import api from "../../api";

export default function HRLeaveBalances() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      const res = await api.get("/leaves/balances/all");
      setRows(res.data || []);
    } catch (err) {
      alert("Failed to load balances");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main">
      <h2>Employee Leave Balances</h2>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Leave Type</th>
              <th>Total</th>
              <th>Used</th>
              <th>Remaining</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={idx}>
                <td>{r.employee_name}</td>
                <td>{r.leave_type}</td>
                <td>{r.total_days}</td>
                <td>{r.used_days}</td>
                <td>{r.remaining_days}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
