import { useEffect, useState } from "react";
import api from "../api";

export default function Designations() {
  const [designations, setDesignations] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({ name: "", department_id: "" });

  const load = async () => {
    const [desRes, depRes] = await Promise.all([
      api.get("/hr/designations"),
      api.get("/hr/departments")
    ]);

    setDesignations(desRes.data);
    setDepartments(depRes.data);
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async () => {
    if (!form.name || !form.department_id) {
      return alert("Enter designation and select department");
    }

    await api.post("/hr/designations", form);
    setForm({ name: "", department_id: "" });
    load();
  };

  return (
    <div className="main">
      <h2>🏷 Designations</h2>

      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        <input
          type="text"
          placeholder="Designation name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <select
          value={form.department_id}
          onChange={(e) => setForm({ ...form, department_id: e.target.value })}
        >
          <option value="">-- Select Department --</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>

        <button onClick={submit}>Add</button>
      </div>

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Designation</th>
            <th>Department</th>
          </tr>
        </thead>
        <tbody>
          {designations.map((d, i) => (
            <tr key={d.id}>
              <td>{i + 1}</td>
              <td>{d.name}</td>
              <td>{d.department}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {designations.length === 0 && (
        <div style={{ padding: 20, color: "#777" }}>No designations found</div>
      )}
    </div>
  );
}
