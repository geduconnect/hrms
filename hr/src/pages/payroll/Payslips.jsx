import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../../api";

export default function Payslips() {
  const { empId } = useParams();
  const [slips, setSlips] = useState([]);

  useEffect(() => {
    api
      .get(`/payroll/payslips/employee/${empId}`)
      .then(res => setSlips(res.data));
  }, [empId]);

  return (
    <div className="page">
      <h2>Employee Payslips</h2>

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
                  href={`/uploads/payslips/payslip_${empId}_${s.year}_${s.month}.pdf`}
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