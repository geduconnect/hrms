import { useEffect, useState } from "react";
import api from "../../api";

export default function LeaveBalance() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/leaves/balance/my");
      setRows(Array.isArray(res.data) ? res.data : []);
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

  /* Since backend does not store limits, balance is informational */
  const totalUsed = rows.reduce(
    (sum, r) => sum + Number(r.used || 0),
    0
  );

  return (
    <div className="main">
      <h2>My Leave Balance</h2>

      {/* ================= SUMMARY ================= */}
      {!loading && !error && rows.length > 0 && (
        <div style={styles.summary}>
          <div>
            <div style={styles.label}>Total Leaves Used</div>
            <div style={styles.value}>{totalUsed} Days</div>
          </div>

          <div style={styles.note}>
            ℹ Leave limits are applied during salary processing.
            <br />
            Paid / unpaid is calculated monthly.
          </div>
        </div>
      )}

      {/* ================= STATES ================= */}
      {loading && <p>Loading leave balance...</p>}

      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && !error && rows.length === 0 && (
        <p style={{ textAlign: "center", color: "#666" }}>
          No leave data available
        </p>
      )}

      {/* ================= TABLE ================= */}
      {!loading && !error && rows.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Leave Type</th>
              <th>Used (Days)</th>
              <th>Balance</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id || r.leave_type}>
                <td>{r.leave_type}</td>

                <td style={{ fontWeight: 600 }}>
                  {Number(r.used || 0).toFixed(1)}
                </td>

                <td style={{ color: "#666" }}>
                  {r.balance === null ? "—" : r.balance}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

/* ================= STYLES ================= */

const styles = {
  summary: {
    display: "flex",
    justifyContent: "space-between",
    gap: 20,
    background: "#f0f9ff",
    border: "1px solid #bae6fd",
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    color: "#0369a1",
  },
  value: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#0369a1",
  },
  note: {
    fontSize: 12,
    color: "#075985",
    lineHeight: 1.4,
  },
};
