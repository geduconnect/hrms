import React, { useState } from "react";

const LeaveManagement = () => {
  const [activeTab, setActiveTab] = useState("apply");

  const [form, setForm] = useState({
    type: "Casual Leave",
    from: "",
    to: "",
    reason: "",
  });

  const [leaves, setLeaves] = useState([
    {
      id: 1,
      type: "Casual Leave",
      from: "2026-02-10",
      to: "2026-02-11",
      status: "Approved",
    },
  ]);

  const [leaveBalance] = useState({
    "Casual Leave": 6,
    "Sick Leave": 4,
    "Earned Leave": 10,
  });

  /* ================= HANDLERS ================= */

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submitLeave = (e) => {
    e.preventDefault();

    if (!form.from || !form.to || !form.reason) {
      alert("Please fill all fields");
      return;
    }

    const newLeave = {
      id: Date.now(),
      ...form,
      status: "Pending",
    };

    setLeaves([newLeave, ...leaves]);

    setForm({
      type: "Casual Leave",
      from: "",
      to: "",
      reason: "",
    });

    setActiveTab("view");
  };

  const cancelLeave = (id) => {
    setLeaves(leaves.filter((l) => l.id !== id));
    alert("Leave cancelled");
  };

  /* ================= UI ================= */

  return (
    <div className="layout">
      <main className="main">
        <h1>Employee Leave Management</h1>

        {/* Tabs */}
        <div className="tabs">
          {["apply", "view", "balance", "cancel", "upload"].map((tab) => (
            <button
              key={tab}
              className={`tab ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab === "apply" && "Apply Leave"}
              {tab === "view" && "View Leave"}
              {tab === "balance" && "Leave Balance"}
              {tab === "cancel" && "Cancel Leave"}
              {tab === "upload" && "Upload Document"}
            </button>
          ))}
        </div>

        {/* ================= APPLY LEAVE ================= */}
        {activeTab === "apply" && (
          <section className="card">
            <h3>Apply Leave</h3>
            <form onSubmit={submitLeave}>
              <div className="grid">
                <select name="type" value={form.type} onChange={handleChange}>
                  <option>Casual Leave</option>
                  <option>Sick Leave</option>
                  <option>Earned Leave</option>
                </select>

                <input
                  type="date"
                  name="from"
                  value={form.from}
                  onChange={handleChange}
                />

                <input
                  type="date"
                  name="to"
                  value={form.to}
                  onChange={handleChange}
                />
              </div>

              <textarea
                name="reason"
                placeholder="Reason"
                value={form.reason}
                onChange={handleChange}
              />

              <button type="submit">Submit Leave</button>
            </form>
          </section>
        )}

        {/* ================= VIEW LEAVE ================= */}
        {activeTab === "view" && (
          <section className="card">
            <h3>View Leave</h3>
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {leaves.length === 0 ? (
                  <tr>
                    <td colSpan="4">No leave records</td>
                  </tr>
                ) : (
                  leaves.map((l) => (
                    <tr key={l.id}>
                      <td>{l.type}</td>
                      <td>{l.from}</td>
                      <td>{l.to}</td>
                      <td>
                        <span className={`badge ${l.status.toLowerCase()}`}>
                          {l.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </section>
        )}

        {/* ================= LEAVE BALANCE ================= */}
        {activeTab === "balance" && (
          <section className="card">
            <h3>Leave Balance</h3>
            <table>
              <thead>
                <tr>
                  <th>Leave Type</th>
                  <th>Balance</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(leaveBalance).map(([type, bal]) => (
                  <tr key={type}>
                    <td>{type}</td>
                    <td>{bal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {/* ================= CANCEL LEAVE ================= */}
        {activeTab === "cancel" && (
          <section className="card">
            <h3>Cancel Leave</h3>

            {leaves.length === 0 ? (
              <p>No leaves to cancel</p>
            ) : (
              leaves.map((l) => (
                <div key={l.id} style={{ display: "flex", gap: 10, marginBottom: 10 }}>
                  <span>
                    {l.type} ({l.from} → {l.to})
                  </span>
                  <button type="button" onClick={() => cancelLeave(l.id)}>
                    Cancel
                  </button>
                </div>
              ))
            )}
          </section>
        )}

        {/* ================= UPLOAD ================= */}
        {activeTab === "upload" && (
          <section className="card">
            <h3>Upload Leave Document</h3>
            <input type="file" />
            <button type="button">Upload</button>
          </section>
        )}
      </main>
    </div>
  );
};

export default LeaveManagement;
