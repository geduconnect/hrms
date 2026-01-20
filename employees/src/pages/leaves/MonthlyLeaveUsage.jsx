import { useEffect, useState } from "react";
import api from "../../api";

export default function MonthlyLeaveUsage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });

  useEffect(() => {
    setLoading(true);
    setError("");

    api
      .get(`/leaves/usage/my?month=${month}`)
      .then((res) => setData(Array.isArray(res.data) ? res.data : []))
      .catch(() => setError("Failed to load monthly leave usage"))
      .finally(() => setLoading(false));
  }, [month]);

  return (
    <div className="main">
      <h2>Monthly Leave Usage</h2>

      {/* ================= MONTH PICKER ================= */}
      <input
        type="month"
        value={month}
        onChange={(e) => setMonth(e.target.value)}
        style={{ marginBottom: 15 }}
      />

      {/* ================= STATES ================= */}
      {loading && <p>Loading leave usage...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && !error && data.length === 0 && (
        <p style={{ color: "#666" }}>
          No leave records found for this month
        </p>
      )}

      {/* ================= LEAVE CARDS ================= */}
      {!loading &&
        !error &&
        data.map((l) => (
          <div key={l.leave_type} style={styles.card}>
            <div style={styles.header}>
              <strong>{l.leave_type}</strong>
              <span>{Number(l.used || 0)} day(s)</span>
            </div>

            {/* INFO BAR */}
            <div style={styles.bar}>
              <div
                style={{
                  ...styles.fill,
                  width: `${Math.min(Number(l.used || 0) * 20, 100)}%`,
                }}
              />
            </div>

            {/* SALARY IMPACT */}
            {Number(l.unpaid || 0) > 0 ? (
              <div style={styles.unpaid}>
                ⚠ {l.unpaid} day(s) unpaid (salary deduction applies)
              </div>
            ) : (
              <div style={styles.paid}>
                ✓ All leaves this month are paid
              </div>
            )}
          </div>
        ))}
    </div>
  );
}

/* ================= STYLES ================= */

const styles = {
  card: {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  bar: {
    height: 8,
    background: "#e5e7eb",
    borderRadius: 10,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    background: "#16a34a",
    transition: "width 0.3s ease",
  },
  unpaid: {
    marginTop: 6,
    fontSize: 12,
    color: "#dc2626",
  },
  paid: {
    marginTop: 6,
    fontSize: 12,
    color: "#16a34a",
  },
};
