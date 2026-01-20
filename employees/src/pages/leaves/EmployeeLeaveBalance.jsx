import { useEffect, useState } from "react";
import api from "../../api";

export default function EmployeeLeaveBalance() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get("/leaves/balance/my");
      setRows(res.data || []);
      setError("");
    } catch (err) {
      console.error("Failed to load leave balance", err);
      setError("Failed to load leave balance");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  /* ---------- TOTAL AVAILABLE LEAVES ---------- */
  const totalBalance = rows.reduce(
    (sum, r) => sum + Number(r.remaining_days || 0),
    0
  );

  return (
    <div className="main">
      <h2>My Leave Balance</h2>

      {/* ================= SUMMARY CARD ================= */}
      {!loading && !error && rows.length > 0 && (
        <div style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Total Available Leaves</div>
          <div style={styles.summaryValue}>{totalBalance} Days</div>
        </div>
      )}

      {loading ? (
        <p>Loading leave balance...</p>
      ) : error ? (
        <p style={{ color: "red" }}>{error}</p>
      ) : rows.length === 0 ? (
        <p style={{ textAlign: "center", color: "#666" }}>
          No leave balance data found
        </p>
      ) : (
        <div style={{ overflowX: "auto" }}>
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
              {rows.map((r, index) => (
                <tr key={`${r.leave_type_id}-${index}`}>
                  <td>{r.leave_type}</td>
                  <td>{r.total_days}</td>
                  <td>{r.used_days}</td>
                  <td style={{ fontWeight: 600 }}>
                    {r.remaining_days}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ================= STYLES ================= */

const styles = {
  summaryCard: {
    background: "#f0f9ff",
    border: "1px solid #bae6fd",
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 14,
    color: "#0369a1",
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#0369a1",
  },
};
