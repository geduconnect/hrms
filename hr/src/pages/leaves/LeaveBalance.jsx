import { useEffect, useState } from "react";
import api from "../../api";

export default function LeaveBalance() {
  const [balances, setBalances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* ================= LOAD ================= */

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get("/leaves/balance/my");
      setBalances(res.data || []);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Failed to load leave balance");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  /* ================= UI ================= */

  return (
    <div className="main">
      <h2>My Leave Balance</h2>

      {loading ? (
        <p>Loading leave balance...</p>
      ) : error ? (
        <p style={{ color: "red" }}>{error}</p>
      ) : balances.length === 0 ? (
        <div style={{ padding: 20, textAlign: "center", color: "#777" }}>
          No leave balance data
        </div>
      ) : (
        <div className="section card">
          <table>
            <thead>
              <tr>
                <th>Leave Type</th>
                <th>Total</th>
                <th>Used</th>
                <th>Remaining</th>
              </tr>
            </thead>
            <tbody>
              {balances.map((b) => (
                <tr key={b.id}>
                  <td>{b.leave_type}</td>
                  <td>{b.total_days}</td>
                  <td>{b.used_days}</td>
                  <td
                    style={{
                      fontWeight: "bold",
                      color:
                        Number(b.remaining_days) <= 0
                          ? "#dc2626"
                          : "#16a34a",
                    }}
                  >
                    {b.remaining_days}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* 🔎 INFO NOTE */}
          <div
            style={{
              marginTop: 12,
              fontSize: 13,
              color: "#666",
            }}
          >
            • Half-day sick leave is counted as <strong>0.5 day</strong>
          </div>
        </div>
      )}
    </div>
  );
}
