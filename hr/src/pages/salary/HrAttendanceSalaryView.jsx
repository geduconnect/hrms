import { useEffect, useState, useMemo } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import api from "../../api";

export default function HrAttendanceSalaryView() {
  const { employeeId } = useParams();
  const [searchParams] = useSearchParams();
  const month = searchParams.get("month");

  const [rows, setRows] = useState([]);
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    if (!employeeId || !month) return;

    const load = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await api.get(
          `/attendance/employee/${employeeId}?month=${month}`
        );

        setRows(res.data.attendance || []);
        setEmployee(res.data.employee);
      } catch (err) {
        console.error(err);
        setError("Failed to load attendance");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [employeeId, month]);

  /* ================= HELPERS ================= */

  const formatDate = (d) =>
    new Date(d).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const getStatus = (r) => {
    if (r.source === "LEAVE") return "Leave";
    if (r.check_in && r.check_out) return "Present";
    if (r.check_in && !r.check_out) return "Working";
    return "Absent";
  };

  /* ================= MONTHLY SUMMARY ================= */

  const summary = useMemo(() => {
    let present = 0;
    let paidLeave = 0;
    let unpaidLeave = 0;
    let absent = 0;

    rows.forEach((r) => {
      if (r.source === "LEAVE") {
        r.is_paid ? paidLeave++ : unpaidLeave++;
      } else if (r.check_in && r.check_out) {
        present++;
      } else {
        absent++;
      }
    });

    return {
      present,
      paidLeave,
      unpaidLeave,
      absent,
      payableDays: present + paidLeave,
    };
  }, [rows]);

  /* ================= UI ================= */

  return (
    <div className="main">
      <h2>Attendance Used for Salary</h2>

      {/* ================= HEADER ================= */}
      {employee && (
        <div style={{ marginBottom: 10 }}>
          <strong>
            {employee.employee_code} – {employee.first_name}{" "}
            {employee.last_name}
          </strong>
          <div style={{ color: "#666" }}>
            Month: {month}
          </div>
        </div>
      )}

      {/* ================= BACK ================= */}
      <Link to="/hr/salary">
        <button style={{ marginBottom: 15 }}>⬅ Back to Salary</button>
      </Link>

      {/* ================= SUMMARY ================= */}
      {!loading && rows.length > 0 && (
        <div
          style={{
            display: "flex",
            gap: 15,
            marginBottom: 20,
            flexWrap: "wrap",
          }}
        >
          <SummaryCard label="Present Days" value={summary.present} />
          <SummaryCard label="Paid Leave" value={summary.paidLeave} />
          <SummaryCard label="Unpaid Leave" value={summary.unpaidLeave} />
          <SummaryCard label="Absent / LOP" value={summary.absent} />
          <SummaryCard
            label="Payable Days"
            value={summary.payableDays}
            highlight
          />
        </div>
      )}

      {/* ================= STATES ================= */}
      {loading && <p>Loading attendance...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* ================= TABLE ================= */}
      {!loading && rows.length > 0 && (
        <table border="1" cellPadding="8">
          <thead>
            <tr>
              <th>Date</th>
              <th>Shift</th>
              <th>Check In</th>
              <th>Check Out</th>
              <th>Work Hours</th>
              <th>Status</th>
              <th>Paid</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{formatDate(r.date)}</td>

                <td>
                  {r.shift_name ? (
                    <>
                      <div style={{ fontWeight: 600 }}>
                        {r.shift_name}
                      </div>
                      <div style={{ fontSize: 12, color: "#666" }}>
                        {r.shift_start} – {r.shift_end}
                      </div>
                    </>
                  ) : (
                    "-"
                  )}
                </td>

                <td>{r.check_in || "-"}</td>
                <td>{r.check_out || "-"}</td>

                <td>
                  {r.work_hours !== null
                    ? `${r.work_hours} hrs`
                    : "-"}
                </td>

                <td>{getStatus(r)}</td>

                <td>
                  {r.is_paid ? (
                    <span style={{ color: "#2e7d32", fontWeight: 600 }}>
                      Paid
                    </span>
                  ) : (
                    <span style={{ color: "#e53935", fontWeight: 600 }}>
                      Unpaid
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {!loading && rows.length === 0 && (
        <p>No attendance found for this month</p>
      )}
    </div>
  );
}

/* ================= SUMMARY CARD ================= */
function SummaryCard({ label, value, highlight }) {
  return (
    <div
      style={{
        padding: 12,
        minWidth: 140,
        borderRadius: 6,
        border: "1px solid #ddd",
        background: highlight ? "#e8f5e9" : "#fafafa",
        fontWeight: highlight ? 700 : 500,
      }}
    >
      <div style={{ fontSize: 12, color: "#666" }}>{label}</div>
      <div style={{ fontSize: 20 }}>{value}</div>
    </div>
  );
}
