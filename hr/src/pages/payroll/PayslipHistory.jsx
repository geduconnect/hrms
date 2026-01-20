import { useEffect, useState } from "react";
import api from "../../api";

export default function PayslipHistory() {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    api.get("/payroll/payslips/me").then(res => setRows(res.data));
  }, []);

  return (
    <div>
      <h2>My Payslips</h2>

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
          {rows.map((r, i) => (
            <tr key={i}>
              <td>{r.month}</td>
              <td>{r.year}</td>
              <td>₹{r.net_salary}</td>
              <td>
                <a
                  href={`/uploads/payslips/payslip_${r.year}_${r.month}.pdf`}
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
    </div>
  );
}
