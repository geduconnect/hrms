import { useEffect, useState } from "react";
import api from "../../api";

export default function LeaveApproval() {
  const [rows, setRows] = useState([]);

  const load = async () => {
    const res = await api.get("/leaves/all");
    setRows(res.data);
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    await api.put(`/leaves/${id}/status`, { status });
    load();
  };

  return (
    <div className="main">
      <h2>Leave Approvals</h2>

      <table>
        <thead>
          <tr>
            <th>Employee</th>
            <th>Type</th>
            <th>From</th>
            <th>To</th>
            <th>Reason</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>
                {r.first_name} {r.last_name}
              </td>
              <td>{r.leave_type}</td>
              <td>{r.from_date}</td>
              <td>{r.to_date}</td>
              <td>{r.reason || "-"}</td>
              <td>{r.status}</td>
              <td>
                {r.status === "Pending" && (
                  <>
                    <button onClick={() => updateStatus(r.id, "Approved")}>
                      Approve
                    </button>
                    <button
                      onClick={() => updateStatus(r.id, "Rejected")}
                      style={{ marginLeft: 5 }}
                    >
                      Reject
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
