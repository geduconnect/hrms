import { useEffect, useState } from "react";
import api from "../api";

export default function MySalary() {
  const [data, setData] = useState(null);
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadSalary = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await api.get(`/salary/my?month=${month}`);
      setData(res.data);
    } catch (err) {
      console.error("Salary load error:", err);
      setError(
        err.response?.data?.message || "Failed to load salary details"
      );
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSalary();
  }, [month]);

  return (
    <div className="main">
      <h2>My Salary</h2>

      {/* ================= MONTH SELECT ================= */}
      <div style={{ marginBottom: 15 }}>
        <label style={{ fontWeight: 500 }}>Select Month:</label>
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          style={{ marginLeft: 10 }}
        />
      </div>

      {loading ? (
        <p>Loading salary details...</p>
      ) : error ? (
        <p style={{ color: "red" }}>{error}</p>
      ) : !data ? (
        <p>No salary data available</p>
      ) : (
        <>
          {/* ================= SALARY SUMMARY ================= */}
          <div style={styles.card}>
            <SummaryRow label="Month" value={data.month} />
            <SummaryRow
              label="Monthly Salary"
              value={`₹${data.monthly_salary}`}
            />
            <SummaryRow
              label="Working Days"
              value={`${data.working_days} (Fixed)`}
            />
            <SummaryRow
              label="Per Day Salary"
              value={`₹${data.per_day_salary}`}
            />

            <SummaryRow
              label="Present Days"
              value={data.breakdown?.present_days || 0}
            />
            <SummaryRow
              label="Unpaid Leave Days"
              value={data.breakdown?.unpaid_leave_days || 0}
            />

            <div
              style={{
                ...styles.row,
                borderTop: "1px solid #eee",
                marginTop: 10,
                paddingTop: 10,
              }}
            >
              <span style={{ fontSize: 16 }}>Final Salary</span>
              <strong style={{ fontSize: 18, color: "#16a34a" }}>
                ₹{data.final_salary}
              </strong>
            </div>
          </div>

          {/* ================= NOTE ================= */}
          <div style={styles.note}>
            💡 Salary is calculated only on recorded attendance and approved
            unpaid leaves. Missing days are ignored.
          </div>

          {/* ================= ATTENDANCE USED ================= */}
          {data.attendance && data.attendance.length > 0 && (
            <>
              <h3 style={{ marginTop: 25 }}>
                Attendance Used for Salary
              </h3>

              <table border="1" cellPadding="8">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Paid</th>
                  </tr>
                </thead>
                <tbody>
                  {data.attendance.map((r) => (
                    <tr key={r.date}>
                      <td>{formatDate(r.date)}</td>
                      <td>
                        {r.status === "PRESENT" ? (
                          <span style={{ color: "#2e7d32" }}>
                            Present
                          </span>
                        ) : r.status === "LEAVE" ? (
                          <span style={{ color: "#0284c7" }}>
                            Leave
                          </span>
                        ) : (
                          <span style={{ color: "#e53935" }}>
                            Absent
                          </span>
                        )}
                      </td>
                      <td>
                        {r.is_paid ? (
                          <span style={{ color: "#2e7d32" }}>
                            Paid
                          </span>
                        ) : (
                          <span style={{ color: "#e53935" }}>
                            Unpaid
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </>
      )}
    </div>
  );
}

/* ================= HELPERS ================= */

function SummaryRow({ label, value }) {
  return (
    <div style={styles.row}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

/* ================= STYLES ================= */

const styles = {
  card: {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 10,
    padding: 16,
    maxWidth: 500,
  },
  row: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: 10,
    fontSize: 14,
  },
  note: {
    marginTop: 15,
    fontSize: 13,
    color: "#555",
    background: "#f9fafb",
    padding: 10,
    borderRadius: 8,
  },
};
