import { useEffect, useState } from "react";
import api from "../../api";

export default function PayrollLock() {
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [locked, setLocked] = useState(false);
  const [loading, setLoading] = useState(false);

  const checkStatus = async () => {
    if (!month || !year) return;
    const res = await api.get(`/payroll/status/${month}/${year}`);
    setLocked(res.data.locked);
  };

  useEffect(() => {
    checkStatus();
  }, [month, year]);

  const lockPayroll = async () => {
    try {
      setLoading(true);
      await api.post("/payroll/lock", { month, year });
      setLocked(true);
      alert("Payroll locked successfully");
    } catch (err) {
      alert(err.response?.data?.message || "Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <h2>Lock Payroll</h2>

      <div className="row">
        <select value={month} onChange={e => setMonth(e.target.value)}>
          <option value="">Select Month</option>
          {[
            "January","February","March","April","May","June",
            "July","August","September","October","November","December"
          ].map(m => <option key={m}>{m}</option>)}
        </select>

        <select value={year} onChange={e => setYear(e.target.value)}>
          <option value="">Select Year</option>
          {[2024, 2025, 2026].map(y => <option key={y}>{y}</option>)}
        </select>
      </div>

      {locked && <span className="badge locked">LOCKED</span>}

      <button disabled={locked || loading} onClick={lockPayroll}>
        {locked ? "Payroll Locked" : "Lock Payroll"}
      </button>
    </div>
  );
}
