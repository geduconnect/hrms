import React from "react";

export default function PendingApprovals() {
  return (
    <div className="layout">
      {/* SIDEBAR */}
     

      {/* MAIN CONTENT */}
      <main className="main">
        <h1>Pending Approvals</h1>

        {/* TABS */}
        <div className="tabs">
          <a href="/leave-requests" className="tab active">Leave Requests</a>
          <a href="/attendance" className="tab">Attendance</a>
          <a href="/documents" className="tab">Documents</a>
        </div>

        {/* TABLE */}
        <div className="card">
          <table>
            <thead>
              <tr>
                <th>Employee Name</th>
                <th>Employee ID</th>
                <th>Request Type</th>
                <th>From</th>
                <th>To</th>
                <th>Reason</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Rohit Sharma</td>
                <td>EMP102</td>
                <td>Casual Leave</td>
                <td>10 Feb 2026</td>
                <td>12 Feb 2026</td>
                <td>Family Function</td>
                <td><span className="badge pending">Pending</span></td>
           
              </tr>

              <tr>
                <td>Anjali Verma</td>
                <td>EMP118</td>
                <td>Sick Leave</td>
                <td>15 Feb 2026</td>
                <td>15 Feb 2026</td>
                <td>Medical</td>
                <td><span className="badge pending">Pending</span></td>
                
              </tr>
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
