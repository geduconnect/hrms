import { useEffect, useState } from "react";
import api from "../../api";

export default function LeaveBalanceManagement() {
  const [rows, setRows] = useState([]);
  const [editing, setEditing] = useState(null);
  const [value, setValue] = useState("");

  const load = async () => {
    const res = await api.get("/leaves/balance/all");
    setRows(res.data);
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (id) => {
    await api.put(`/leaves/balance/${id}`, { balance: value });
    setEditing(null);
    setValue("");
    load();
  };

  return (
    <div className="main">
      <h2>Leave Balance Management</h2>

      <table>
        <thead>
          <tr>
            <th>Employee</th>
            <th>Leave Type</th>
            <th>Balance</th>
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
              <td>
                {editing === r.id ? (
                  <input
                    type="number"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    style={{ width: 80 }}
                  />
                ) : (
                  r.balance
                )}
              </td>
              <td>
                {editing === r.id ? (
                  <button onClick={() => save(r.id)}>Save</button>
                ) : (
                  <button
                    onClick={() => {
                      setEditing(r.id);
                      setValue(r.balance);
                    }}
                  >
                    Edit
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
