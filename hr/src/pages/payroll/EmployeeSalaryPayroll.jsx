import React from "react";

export default function EmployeeSalaryPayroll() {
  return (
    <>
      {/* ===== CSS ===== */}
      <style>{`
        :root {
          --brand: #6d001b;
          --brand-dark: #520013;
          --light: #fff5f7;
          --border: #f3d0d6;
          --text-dark: #1f2937;
          --text-muted: #6b7280;
          --success: #16a34a;
          --pending: #f59e0b;
        }

        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          font-family: Segoe UI, Inter, Arial, sans-serif;
          background: var(--light);
          color: var(--text-dark);
        }

        .container {
          max-width: 1100px;
          margin: 40px auto;
          padding: 20px;
        }

        h1 {
          text-align: center;
          color: var(--brand);
          margin-bottom: 30px;
        }

        .employee-card {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }

        .card {
          background: #fff;
          padding: 20px;
          border-radius: 16px;
          border: 1px solid var(--border);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.06);
        }

        .card h3 {
          font-size: 14px;
          color: var(--text-muted);
          margin-bottom: 6px;
        }

        .card p {
          font-size: 18px;
          font-weight: 600;
          color: var(--brand);
        }

        .table-card {
          background: #fff;
          border-radius: 16px;
          border: 1px solid var(--border);
          overflow-x: auto;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.06);
        }

        table {
          width: 100%;
          border-collapse: collapse;
        }

        th,
        td {
          padding: 14px;
          text-align: center;
          border-bottom: 1px solid var(--border);
          font-size: 14px;
        }

        th {
          background: #fdecef;
          color: var(--brand);
        }

        .status {
          padding: 6px 14px;
          border-radius: 14px;
          font-size: 12px;
          color: #fff;
          display: inline-block;
        }

        .paid {
          background: var(--success);
        }

        .pending {
          background: var(--pending);
        }

        .download-btn {
          padding: 8px 16px;
          background: var(--brand);
          color: #fff;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-size: 13px;
        }

        .download-btn:hover {
          background: var(--brand-dark);
        }

        @media (max-width: 768px) {
          th,
          td {
            font-size: 13px;
            padding: 10px;
          }
        }
      `}</style>

      {/* ===== PAGE ===== */}
      <div className="container">
        <h1>Employee Salary & Payroll</h1>

        <div className="employee-card">
          <div className="card">
            <h3>Employee Name</h3>
            <p>John Doe</p>
          </div>
          <div className="card">
            <h3>Employee ID</h3>
            <p>EMP-1024</p>
          </div>
          <div className="card">
            <h3>Designation</h3>
            <p>Back Office Executive</p>
          </div>
          <div className="card">
            <h3>Monthly CTC</h3>
            <p>₹35,000</p>
          </div>
        </div>

        <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th>Basic</th>
                <th>Allowances</th>
                <th>Deductions</th>
                <th>Net Pay</th>
                <th>Status</th>
                <th>Salary Slip</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>January 2026</td>
                <td>₹20,000</td>
                <td>₹10,000</td>
                <td>₹2,000</td>
                <td>₹28,000</td>
                <td><span className="status paid">Paid</span></td>
                <td><button className="download-btn">Download</button></td>
              </tr>
              <tr>
                <td>February 2026</td>
                <td>₹20,000</td>
                <td>₹10,000</td>
                <td>₹1,800</td>
                <td>₹28,200</td>
                <td><span className="status paid">Paid</span></td>
                <td><button className="download-btn">Download</button></td>
              </tr>
              <tr>
                <td>March 2026</td>
                <td>₹20,000</td>
                <td>₹10,000</td>
                <td>₹2,500</td>
                <td>₹27,500</td>
                <td><span className="status pending">Pending</span></td>
                <td><button className="download-btn">Download</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
