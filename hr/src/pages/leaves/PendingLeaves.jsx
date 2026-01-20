import { useEffect, useState } from "react";
import api from "../../api";

export default function PendingLeaves() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get("/leaves/pending");
      setRows(res.data);
    } catch (err) {
      console.error("Failed to load pending leaves", err);
      alert("Failed to load pending leaves");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    if (!window.confirm(`Are you sure you want to ${status} this leave?`)) return;

    try {
      await api.put(`/leaves/${id}/status`, { status });
      alert(`Leave ${status.toLowerCase()} successfully`);
      load();
    } catch (err) {
      console.error("Failed to update leave status", err);
      alert("Failed to update leave status");
    }
  };

  return (
    <div className="main">
      <h2>Pending Leave Requests</h2>

      {loading ? (
        <p>Loading pending leaves...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Leave Type</th>
              <th>From</th>
              <th>To</th>
              <th>Reason</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: "center" }}>
                  No pending leaves 🎉
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.first_name} {r.last_name}</td>
                  <td>{r.leave_type}</td>
                  <td>{r.from_date}</td>
                  <td>{r.to_date}</td>
                  <td>{r.reason || "-"}</td>
                  <td>
                    <button
                      onClick={() => updateStatus(r.id, "APPROVED")}
                      style={{ marginRight: 5 }}
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => updateStatus(r.id, "REJECTED")}
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
