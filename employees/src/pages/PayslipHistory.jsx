import { useEffect, useState } from "react";
import api from "../api";

export default function PayslipHistory() {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    api.get("/salary/payslips").then((res) => setRows(res.data || []));
  }, []);

  return (
    <div className="main">
      <h2>Payslip History</h2>

      <table border="1" cellPadding="8">
        <thead>
          <tr>
            <th>Month</th>
            <th>Download</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td>{r.month}</td>
              <td>
                <a href={r.file_path} target="_blank">Download</a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
