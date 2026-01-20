import { useEffect, useState } from "react";
import api from "../../api";

export default function MyLeaves() {
  const [leaves, setLeaves] = useState([]);

  useEffect(() => {
    api.get("/leaves/my").then(res => setLeaves(res.data));
  }, []);

  return (
    <div className="main">
      <h2>My Leaves</h2>

      <table>
        <thead>
          <tr>
            <th>Type</th>
            <th>From</th>
            <th>To</th>
            <th>Days</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {leaves.map(l => (
            <tr key={l.id}>
              <td>{l.leave_type}</td>
              <td>{l.from_date}</td>
              <td>{l.to_date}</td>
              <td>{l.total_days}</td>
              <td>{l.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
