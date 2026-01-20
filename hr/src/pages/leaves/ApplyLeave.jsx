import { useEffect, useState } from "react";
import api from "../../api";

export default function ApplyLeave() {
  const [types, setTypes] = useState([]);
  const [form, setForm] = useState({});

  useEffect(() => {
    api.get("/leaves/types").then(res => setTypes(res.data));
  }, []);

  const submit = async () => {
    await api.post("/leaves/apply", form);
    alert("Leave applied");
    setForm({});
  };

  return (
    <div className="main">
      <h2>Apply Leave</h2>

      <select value={form.leave_type_id || ""} onChange={e => setForm({ ...form, leave_type_id: e.target.value })}>
        <option value="">-- Leave Type --</option>
        {types.map(t => (
          <option key={t.id} value={t.id}>{t.name}</option>
        ))}
      </select>

      <input type="date" value={form.from_date || ""} onChange={e => setForm({ ...form, from_date: e.target.value })} />
      <input type="date" value={form.to_date || ""} onChange={e => setForm({ ...form, to_date: e.target.value })} />

      <textarea
        placeholder="Reason"
        value={form.reason || ""}
        onChange={e => setForm({ ...form, reason: e.target.value })}
      />

      <button onClick={submit}>Apply</button>
    </div>
  );
}
