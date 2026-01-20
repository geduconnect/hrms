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

export default function AllLeaves() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    status: "",
    from: "",
    to: "",
  });

  /* ================= LOAD ================= */

  const load = async () => {
    try {
      setLoading(true);

      const cleanFilters = Object.fromEntries(
        Object.entries(filters).filter(([_, v]) => v)
      );
      const params = new URLSearchParams(cleanFilters).toString();

      const res = await api.get(`/leaves/all?${params}`);
      setRows(res.data || []);
    } catch (err) {
      console.error(err);
      alert("Failed to load leaves");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line
  }, [filters]);

  /* ================= HELPERS ================= */

  const statusBadge = (status) => {
    if (status === "APPROVED")
      return <span style={{ color: "#16a34a", fontWeight: 600 }}>Approved</span>;
    if (status === "REJECTED")
      return <span style={{ color: "#dc2626", fontWeight: 600 }}>Rejected</span>;
    return <span style={{ color: "#f59e0b", fontWeight: 600 }}>Pending</span>;
  };

  /* ================= SHIFT-AWARE FROM / TO ================= */

  const getFromTime = (r) => {
    const date = r.from_date?.split("T")[0];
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
    const date = r.to_date?.split("T")[0];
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
      <h2>All Leave Requests (HR)</h2>

      {/* ================= FILTERS ================= */}
      <div
        style={{
          display: "flex",
          gap: 10,
          marginBottom: 15,
          flexWrap: "wrap",
        }}
      >
        <select
          value={filters.status}
          onChange={(e) =>
            setFilters({ ...filters, status: e.target.value })
          }
        >
          <option value="">All Status</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>

        <input
          type="date"
          value={filters.from}
          onChange={(e) =>
            setFilters({ ...filters, from: e.target.value })
          }
        />

        <input
          type="date"
          value={filters.to}
          onChange={(e) =>
            setFilters({ ...filters, to: e.target.value })
          }
        />
      </div>

      {/* ================= TABLE ================= */}
      {loading ? (
        <p>Loading...</p>
      ) : rows.length === 0 ? (
        <p>No leave records found</p>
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
                <th>Reason</th>
                <th>Status</th>
                <th>Applied At</th>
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

                  <td>{r.shift_name || "-"}</td>

                  <td>{getFromTime(r)}</td>
                  <td>{getToTime(r)}</td>

                  <td>{r.reason || "-"}</td>
                  <td>{statusBadge(r.status)}</td>
                  <td>
                    {new Date(r.applied_at).toLocaleDateString("en-IN")}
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
