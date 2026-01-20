import { useEffect, useState } from "react";
import api from "../../api";

export default function MyAttendance() {
  const [rows, setRows] = useState([]);

  const load = async () => {
    const res = await api.get("/attendance/my");
    setRows(res.data);
  };

  useEffect(() => {
    load();
  }, []);

  const punchIn = async () => {
    await api.post("/attendance/punch-in");
    load();
  };

  const punchOut = async () => {
    await api.post("/attendance/punch-out");
    load();
  };

  return (
    <div className="main">
      <h2>My Attendance</h2>

      <div style={{ marginBottom: 20 }}>
        <button onClick={punchIn}>🟢 Punch In</button>
        <button onClick={punchOut} style={{ marginLeft: 10 }}>🔴 Punch Out</button>
      </div>

      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Check In</th>
            <th>Check Out</th>
            <th>Work Hours</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan="5" style={{ textAlign: "center" }}>No records</td>
            </tr>
          ) : (
            rows.map(r => (
              <tr key={r.id}>
                <td>{r.date}</td>
                <td>{r.check_in || "-"}</td>
                <td>{r.check_out || "-"}</td>
                <td>{r.work_hours ? `${r.work_hours} hrs` : "-"}</td>
                <td>{r.status}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
