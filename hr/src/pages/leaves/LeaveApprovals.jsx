import { useEffect, useState } from "react";
import api from "../../api";

/* ================= TIME FORMAT ================= */

const timeFmt = {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
};

export default function LeaveApproval() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  /* ================= LOAD ================= */

  const load = async () => {
    setLoading(true);
    const res = await api.get("/leaves/pending");
    setRows(res.data || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  /* ================= UPDATE STATUS ================= */

  const updateStatus = async (leave_id, status, is_unpaid) => {
    let msg = `Are you sure you want to ${status.toLowerCase()} this leave?`;

    if (is_unpaid && status === "APPROVED") {
      msg =
        "⚠ This is an UNPAID leave. Salary will be deducted. Are you sure?";
    }

    if (!window.confirm(msg)) return;

    try {
      setProcessingId(leave_id);
      await api.post("/leaves/update-status", { leave_id, status });
      load();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update leave");
    } finally {
      setProcessingId(null);
    }
  };

  /* ================= SHIFT-AWARE FROM / TO ================= */

  const getFromTime = (r) => {
    const date = r.start_date?.split("T")[0];
    if (!date || !r.shift_start || !r.shift_end) {
      return new Date(date).toLocaleDateString("en-IN");
    }

    const start = new Date(`${date}T${r.shift_start}`);
    const end = new Date(`${date}T${r.shift_end}`);

    if (Number(r.is_half_day) === 1 && r.half_day_type === "SECOND_HALF") {
      const mid = new Date(start.getTime() + (end - start) / 2);
      return mid.toLocaleString("en-IN", timeFmt);
    }

    return start.toLocaleString("en-IN", timeFmt);
  };

  const getToTime = (r) => {
    const date = r.end_date?.split("T")[0];
    if (!date || !r.shift_start || !r.shift_end) {
      return new Date(date).toLocaleDateString("en-IN");
    }

    const start = new Date(`${date}T${r.shift_start}`);
    const end = new Date(`${date}T${r.shift_end}`);

    if (Number(r.is_half_day) === 1 && r.half_day_type === "FIRST_HALF") {
      const mid = new Date(start.getTime() + (end - start) / 2);
      return mid.toLocaleString("en-IN", timeFmt);
    }

    return end.toLocaleString("en-IN", timeFmt);
  };

  /* ================= DAYS ================= */

  const calcDays = (r) => {
    if (Number(r.is_half_day) === 1) return "0.5";

    const from = new Date(r.start_date);
    const to = new Date(r.end_date);
    return Math.floor((to - from) / 86400000) + 1;
  };

  const halfDayInfo = (r) => {
    if (!Number(r.is_half_day)) return null;

    return (
      <div style={{ fontSize: 12, color: "#b45309", fontWeight: 600 }}>
        Half Day (
        {r.half_day_type === "FIRST_HALF"
          ? "First Half"
          : "Second Half"}
        )
      </div>
    );
  };

  /* ================= UI ================= */

  return (
    <div className="main">
      <h2>Leave Approvals (HR)</h2>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Leave Type</th>
                <th>Shift</th>
                <th>From</th>
                <th>To</th>
                <th>Days</th>
                <th>Reason</th>
                <th>Pay</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.employee_name}</td>

                  <td>
                    {r.leave_type}
                    {halfDayInfo(r)}
                  </td>

                  <td>
                    <strong>{r.shift_name || "—"}</strong>
                    <div style={{ fontSize: 12, color: "#666" }}>
                      {r.shift_start && r.shift_end
                        ? `${r.shift_start} – ${r.shift_end}`
                        : ""}
                    </div>
                  </td>

                  <td>{getFromTime(r)}</td>
                  <td>{getToTime(r)}</td>

                  <td>{calcDays(r)}</td>

                  <td>{r.reason || "-"}</td>

                  <td>
                    {r.is_unpaid ? (
                      <span style={{ color: "#dc2626", fontWeight: 600 }}>
                        UNPAID
                      </span>
                    ) : (
                      <span style={{ color: "#16a34a", fontWeight: 600 }}>
                        PAID
                      </span>
                    )}
                  </td>

                  <td>
                    <button
                      disabled={processingId === r.id}
                      onClick={() =>
                        updateStatus(r.id, "APPROVED")
                      }
                    >
                      Approve
                    </button>
                    <button
                      disabled={processingId === r.id}
                      style={{ marginLeft: 6 }}
                      onClick={() =>
                        updateStatus(r.id, "REJECTED", r.is_unpaid)
                      }
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
      }
    </div >
  );
}
