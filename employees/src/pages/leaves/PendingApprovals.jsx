import { useEffect, useState } from "react";
import api from "../../api";

export default function PendingApprovals() {
  const [rows, setRows] = useState([]);

  const load = async () => {
    const res = await api.get("/leaves/pending");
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
      <h2>Pending Leave Approvals</h2>

      <table>
        <thead>
          <tr>
            <th>Employee</th>
            <th>Type</th>
            <th>From</th>
            <th>To</th>
            <th>Days</th>
            <th>Reason</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.id}>
              <td>{r.first_name} {r.last_name}</td>
              <td>{r.leave_type}</td>
              <td>{r.from_date}</td>
              <td>{r.to_date}</td>
              <td>{r.total_days}</td>
              <td>{r.reason}</td>
              <td>
                <button onClick={() => updateStatus(r.id, "APPROVED")}>Approve</button>
                <button onClick={() => updateStatus(r.id, "REJECTED")} style={{ color: "red" }}>
                  Reject
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
