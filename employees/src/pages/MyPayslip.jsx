import { useEffect, useState } from "react";
import api from "../api";
import SalaryBreakupModal from "./SalaryBreakupModal";

export default function MyPayslip() {
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [slips, setSlips] = useState([]);
  const [breakup, setBreakup] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadHistory = async () => {
    const res = await api.get("/payroll/payslips/me");
    setSlips(res.data);
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const generate = async () => {
    if (!month || !year) return alert("Select month & year");

    try {
      setLoading(true);
      const res = await api.get("/payroll/salary/payslip", {
        params: { month, year },
      });

      window.open(res.data.file, "_blank");
      setBreakup(res.data.breakup);
      loadHistory();
    } catch (err) {
      alert(err.response?.data?.message || "Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <h2>My Salary Slips</h2>

      <select value={month} onChange={e => setMonth(e.target.value)}>
        <option value="">Month</option>
        {["January","February","March","April","May","June","July","August","September","October","November","December"]
          .map(m => <option key={m}>{m}</option>)}
      </select>

      <select value={year} onChange={e => setYear(e.target.value)}>
        <option value="">Year</option>
        {[2025, 2026].map(y => <option key={y}>{y}</option>)}
      </select>

      <button onClick={generate} disabled={loading}>
        Generate Payslip
      </button>

      <table className="table">
        <thead>
          <tr>
            <th>Month</th>
            <th>Year</th>
            <th>Net Salary</th>
            <th>Download</th>
          </tr>
        </thead>
        <tbody>
          {slips.map((s, i) => (
            <tr key={i}>
              <td>{s.month}</td>
              <td>{s.year}</td>
              <td>₹{s.net_salary}</td>
              <td>
                <a
                  href={`/uploads/payslips/payslip_${s.employee_id}_${s.year}_${s.month}.pdf`}
                  target="_blank"
                  rel="noreferrer"
                >
                  PDF
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <SalaryBreakupModal
        data={breakup}
        onClose={() => setBreakup(null)}
      />
    </div>
  );
}
