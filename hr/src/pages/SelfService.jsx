import React, { useState } from "react";

export default function SelfService() {
  const [activeTab, setActiveTab] = useState("documents");

  return (
    <div className="main">
      <h1>Employee Self Service</h1>

      {/* TABS */}
      <div className="tabs">

        <button
          className={`tab ${activeTab === "documents" ? "active" : ""}`}
          onClick={() => setActiveTab("documents")}
        >
          Document Management
        </button>

     

        <button
          className={`tab ${activeTab === "offer" ? "active" : ""}`}
          onClick={() => setActiveTab("offer")}
        >
          Offer Letter
        </button>

        <button
          className={`tab ${activeTab === "salary" ? "active" : ""}`}
          onClick={() => setActiveTab("salary")}
        >
          Salary Slip
        </button>
      </div>

      {/* TAB CONTENT */}
      {activeTab === "home" && <Home />}
      {activeTab === "documents" && <Documents />}
      {activeTab === "offer" && <OfferLetter />}
      {activeTab === "salary" && <SalarySlip />}
    </div>
  );
}

/* ================= TAB SECTIONS ================= */


function Documents() {
  return (
    <>
      <div className="card">
        <h2>Add Document</h2>
        <form className="grid">
          <input type="text" placeholder="Document Name" />
          <input type="file" />
          <button type="button">Add Document</button>
        </form>
      </div>

      <div className="card">
        <h2>My Documents</h2>
        <table>
          <thead>
            <tr>
              <th>Document Name</th>
              <th>View</th>
              <th>Delete</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Aadhar Card</td>
              <td><button>View</button></td>
              <td><button className="logout-btn">Delete</button></td>
            </tr>
            <tr>
              <td>PAN Card</td>
              <td><button>View</button></td>
              <td><button className="logout-btn">Delete</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}

function Profile() {
  return (
    <div className="card">
      <h2>Update Profile</h2>
      <form className="grid">
        <input type="text" placeholder="Full Name" />
        <input type="email" placeholder="Email Address" />
        <input type="text" placeholder="Mobile Number" />
        <button type="button">Update Profile</button>
      </form>
    </div>
  );
}

function OfferLetter() {
  return (
    <div className="card">
      <h2>Offer Letter</h2>
      <p>Your offer letter is available below.</p>
      <button>Download Offer Letter</button>
    </div>
  );
}

function SalarySlip() {
  return (
    <div className="card">
      <h2>Salary Slip</h2>
      <select>
        <option>Select Month</option>
        <option>January 2026</option>
        <option>February 2026</option>
        <option>March 2026</option>
      </select>
      <br /><br />
      <button>View Salary Slip</button>
    </div>
  );
}
