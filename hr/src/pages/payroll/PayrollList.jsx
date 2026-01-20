import { useState } from "react";
import usePayrollLock from "../../usePayrollLock";
import PayrollLockBadge from "./PayrollLockBadge";


export default function PayrollList() {
  const [month, setMonth] = useState("January");
  const [year, setYear] = useState(2026);

  const { locked } = usePayrollLock(month, year);

  return (
    <div>
      <h2>Payroll</h2>

      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <select value={month} onChange={e => setMonth(e.target.value)}>
          {[
            "January","February","March","April","May","June",
            "July","August","September","October","November","December"
          ].map(m => <option key={m}>{m}</option>)}
        </select>

        <select value={year} onChange={e => setYear(+e.target.value)}>
          {[2025, 2026].map(y => <option key={y}>{y}</option>)}
        </select>

        <PayrollLockBadge locked={locked} />
      </div>

      {/* existing payroll table stays same */}
    </div>
  );
}
