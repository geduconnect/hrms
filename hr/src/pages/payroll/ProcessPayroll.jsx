import { useState } from "react";
import usePayrollLock from "../../usePayrollLock";

export default function ProcessPayroll() {
  const [month, setMonth] = useState("January");
  const [year, setYear] = useState(2026);

  const { locked } = usePayrollLock(month, year);

  const processPayroll = async () => {
    if (locked) return;
    // existing process payroll logic
  };

  return (
    <div>
      <h2>Process Payroll</h2>

      <select value={month} onChange={e => setMonth(e.target.value)}>
        {[
          "January","February","March","April","May","June",
          "July","August","September","October","November","December"
        ].map(m => <option key={m}>{m}</option>)}
      </select>

      <select value={year} onChange={e => setYear(+e.target.value)}>
        {[2025, 2026].map(y => <option key={y}>{y}</option>)}
      </select>

      {locked && (
        <p style={{ color: "red", marginTop: 10 }}>
          Payroll is locked. Processing disabled.
        </p>
      )}

      <button
        disabled={locked}
        onClick={processPayroll}
        style={{
          marginTop: 10,
          opacity: locked ? 0.6 : 1,
          cursor: locked ? "not-allowed" : "pointer",
        }}
      >
        Process Payroll
      </button>
    </div>
  );
}
