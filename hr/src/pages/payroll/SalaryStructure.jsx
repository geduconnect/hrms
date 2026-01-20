import { useSearchParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import api from "../../api";

export default function SalaryStructure() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    employeeId: params.get("emp") || "",
    basic: "",
    hra: "",
    allowance: "",
    loan: "",
  });

  const saveSalary = async () => {
    await api.post("/payroll/salary-structure", form);
    alert("Salary structure saved");
    navigate("/payroll");
  };

  return (
    <div className="main">
      <h1>Salary Structure</h1>

      <div className="section card">
        <div className="grid">
          <input
            placeholder="Employee ID"
            value={form.employeeId}
            onChange={e => setForm({ ...form, employeeId: e.target.value })}
          />
          <input placeholder="Basic" onChange={e => setForm({ ...form, basic: e.target.value })} />
          <input placeholder="HRA" onChange={e => setForm({ ...form, hra: e.target.value })} />
          <input placeholder="Allowance" onChange={e => setForm({ ...form, allowance: e.target.value })} />
          <input placeholder="Loan / Advance" onChange={e => setForm({ ...form, loan: e.target.value })} />
        </div>

        <button onClick={saveSalary}>Save</button>
      </div>
    </div>
  );
}
