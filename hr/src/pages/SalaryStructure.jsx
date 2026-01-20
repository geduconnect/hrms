import { useEffect, useState } from "react";
import api from "../../api";

export default function SalaryStructure() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({
    employee_id: "",
    fixed_salary: "",
    variable_salary: "",
    travel_allowance: "",
    da_allowance: "",
    incentives: ""
  });

  useEffect(() => {
    api.get("/employees").then(res => setEmployees(res.data));
  }, []);

  const saveSalary = async () => {
    await api.post("/hr/salary", form);
    alert("Salary Structure Saved");
  };

  return (
    <div>
      <h2>💰 Salary Structure</h2>

      <select onChange={(e) => setForm({ ...form, employee_id: e.target.value })}>
        <option value="">Select Employee</option>
        {employees.map(emp => (
          <option key={emp.id} value={emp.id}>{emp.name}</option>
        ))}
      </select>

      <input placeholder="Fixed Salary" onChange={(e) => setForm({ ...form, fixed_salary: e.target.value })} />
      <input placeholder="Variable Salary" onChange={(e) => setForm({ ...form, variable_salary: e.target.value })} />
      <input placeholder="Travel Allowance" onChange={(e) => setForm({ ...form, travel_allowance: e.target.value })} />
      <input placeholder="DA Allowance" onChange={(e) => setForm({ ...form, da_allowance: e.target.value })} />
      <textarea placeholder="Incentives" onChange={(e) => setForm({ ...form, incentives: e.target.value })} />

      <button onClick={saveSalary}>Save Salary Structure</button>
    </div>
  );
}
