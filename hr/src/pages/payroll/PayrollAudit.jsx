import { useEffect, useState } from "react";
import api from "../../api";
import PayrollAuditTimeline from "./PayrollAuditTimeline";

export default function PayrollAudit() {
  const [month, setMonth] = useState("January");
  const [year, setYear] = useState(2026);
  const [audit, setAudit] = useState(null);

  useEffect(() => {
    const load = async () => {
      const res = await api.get(`/payroll/audit/${month}/${year}`);
      setAudit(res.data);
    };
    load();
  }, [month, year]);

  return (
    <div className="page">
      <h2>Payroll Audit</h2>

      <select value={month} onChange={e => setMonth(e.target.value)}>
        {[
          "January","February","March","April","May","June",
          "July","August","September","October","November","December"
        ].map(m => <option key={m}>{m}</option>)}
      </select>

      <select value={year} onChange={e => setYear(+e.target.value)}>
        {[2025, 2026].map(y => <option key={y}>{y}</option>)}
      </select>

      <PayrollAuditTimeline audit={audit} />
    </div>
  );
}
