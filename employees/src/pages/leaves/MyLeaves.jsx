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

export default function MyLeaves() {
  /* ================= FROM / TO CALCULATION ================= */

const getLeaveFromTime = (l) => {
  const date = l.from_date?.split("T")[0];
  if (!date || !l.shift_start || !l.shift_end) {
    return new Date(date).toLocaleDateString("en-IN");
  }

  const start = new Date(`${date}T${l.shift_start}`);
  const end = new Date(`${date}T${l.shift_end}`);

  if (Number(l.is_half_day) === 1 && l.half_day_type === "SECOND_HALF") {
    const mid = new Date(start.getTime() + (end - start) / 2);
    return mid.toLocaleString("en-IN", timeFmt);
  }

  return start.toLocaleString("en-IN", timeFmt);
};

const getLeaveToTime = (l) => {
  const date = l.to_date?.split("T")[0];
  if (!date || !l.shift_start || !l.shift_end) {
    return new Date(date).toLocaleDateString("en-IN");
  }

  const start = new Date(`${date}T${l.shift_start}`);
  const end = new Date(`${date}T${l.shift_end}`);

  if (Number(l.is_half_day) === 1 && l.half_day_type === "FIRST_HALF") {
    const mid = new Date(start.getTime() + (end - start) / 2);
    return mid.toLocaleString("en-IN", timeFmt);
  }

  return end.toLocaleString("en-IN", timeFmt);
};

  const renderHalfDayInfo = (l) => {
    if (!l.is_half_day) return null;

    return (
      <div style={{ fontSize: 12, color: "#b45309", fontWeight: 600 }}>
        Half Day (
        {l.half_day_type === "FIRST_HALF"
          ? "First Half"
          : "Second Half"}
        )
      </div>
    );
  };

  /* ================= STATE ================= */

  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ================= LOAD ================= */

  const loadLeaves = async () => {
    setLoading(true);
    const res = await api.get("/leaves/my");
    setLeaves(res.data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadLeaves();
  }, []);

  /* ================= UI ================= */

  return (
    <div className="main">
      <h2>My Leaves</h2>

      {loading ? (
        <p>Loading...</p>
      ) : leaves.length === 0 ? (
        <p>No leave records</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Type</th>
              <th>From</th>
              <th>To</th>
              <th>Status</th>
              <th>Pay</th>
            </tr>
          </thead>
          <tbody>
            {leaves.map((l) => (
              <tr key={l.id}>
                <td>
                  {l.leave_type}
                  {renderHalfDayInfo(l)}
                </td>

                <td>{getLeaveFromTime(l)}</td>
                <td>{getLeaveToTime(l)}</td>

                <td>
                  {l.status === "APPROVED" && (
                    <span style={badge.approved}>Approved</span>
                  )}
                  {l.status === "PENDING" && (
                    <span style={badge.pending}>Pending</span>
                  )}
                  {l.status === "REJECTED" && (
                    <span style={badge.rejected}>Rejected</span>
                  )}
                </td>

                <td>
                  {l.is_unpaid ? (
                    <span style={badge.unpaid}>Unpaid</span>
                  ) : (
                    <span style={badge.paid}>Paid</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

/* ================= BADGES ================= */

const badge = {
  approved: { color: "#16a34a", fontWeight: 600 },
  pending: { color: "#f59e0b", fontWeight: 600 },
  rejected: { color: "#dc2626", fontWeight: 600 },
  paid: {
    background: "#dcfce7",
    color: "#166534",
    padding: "2px 8px",
    borderRadius: 12,
    fontSize: 12,
  },
  unpaid: {
    background: "#fee2e2",
    color: "#7f1d1d",
    padding: "2px 8px",
    borderRadius: 12,
    fontSize: 12,
  },
};
