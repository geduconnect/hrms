import { useState } from "react";
import api from "../../api";

export default function SalaryRevision() {
  const [form, setForm] = useState({
    employee_id: "",
    new_salary: "",
    effective_from: "",
  });

  const submit = async () => {
    await api.post("/salary/revise", form);
    alert("Salary updated");
    setForm({ employee_id: "", new_salary: "", effective_from: "" });
  };

  return (
    <div className="main">
      <h2>Salary Revision</h2>

      <input
        placeholder="Employee ID"
        value={form.employee_id}
        onChange={(e) =>
          setForm({ ...form, employee_id: e.target.value })
        }
      />
      <input
        placeholder="New Monthly Salary"
        value={form.new_salary}
        onChange={(e) =>
          setForm({ ...form, new_salary: e.target.value })
        }
      />
      <input
        type="date"
        value={form.effective_from}
        onChange={(e) =>
          setForm({ ...form, effective_from: e.target.value })
        }
      />

      <button onClick={submit}>Update Salary</button>
    </div>
  );
}
