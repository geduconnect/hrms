import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../api";

export default function ViewEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);

  useEffect(() => {
    loadEmployee();
  }, [id]);

  const loadEmployee = async () => {
    try {
      const res = await api.get(`/hr/employees/${id}`);
      setEmployee(res.data);
    } catch (err) {
      console.error("Failed to load employee:", err);
      alert("Failed to load employee");
      navigate("/employees");
    }
  };

  if (!employee) return <div className="main">Loading...</div>;

  return (
    <div className="main">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>View Employee</h1>
        <button onClick={() => navigate("/employees")}>Back</button>
      </div>

      <div className="section card">

        {/* ========== BASIC INFO ========== */}
        <h3>Basic Information</h3>
        <div className="grid">
          <div>
            <strong>Employee Code</strong>
            <p>{employee.employee_code}</p>
          </div>

          <div>
            <strong>Name</strong>
            <p>{employee.first_name} {employee.last_name}</p>
          </div>

          <div>
            <strong>Email</strong>
            <p>{employee.email || "-"}</p>
          </div>

          <div>
            <strong>Phone</strong>
            <p>{employee.phone || "-"}</p>
          </div>

          <div>
            <strong>Status</strong>
            <p>{employee.status}</p>
          </div>
        </div>

        {/* ========== PROFESSIONAL INFO ========== */}
        <h3 style={{ marginTop: 20 }}>Professional Information</h3>
        <div className="grid">
          <div>
            <strong>Department</strong>
            <p>{employee.department || "-"}</p>
          </div>

          <div>
            <strong>Designation</strong>
            <p>{employee.designation || "-"}</p>
          </div>

          <div>
            <strong>Reporting Manager</strong>
            <p>{employee.reporting_manager || "-"}</p>
          </div>

          <div>
            <strong>Employment Type</strong>
            <p>{employee.employment_type || "-"}</p>
          </div>

          <div>
            <strong>Joining Date</strong>
            <p>{employee.joining_date || "-"}</p>
          </div>
        </div>

        {/* ========== DOCUMENTS ========== */}
        <h3 style={{ marginTop: 20 }}>Documents</h3>

        <ul>
          {employee.resume && (
            <li>
              <a
                href={`http://localhost:8007/${employee.resume}`}
                target="_blank"
                rel="noreferrer"
              >
                📄 Resume
              </a>
            </li>
          )}

          {employee.id_proof && (
            <li>
              <a
                href={`http://localhost:8007/${employee.id_proof}`}
                target="_blank"
                rel="noreferrer"
              >
                🪪 ID Proof
              </a>
            </li>
          )}

          {employee.offer_letter && (
            <li>
              <a
                href={`http://localhost:8007/${employee.offer_letter}`}
                target="_blank"
                rel="noreferrer"
              >
                📑 Offer Letter
              </a>
            </li>
          )}
        </ul>

        {!employee.resume && !employee.id_proof && !employee.offer_letter && (
          <div style={{ color: "#777", marginTop: 10 }}>
            No documents uploaded
          </div>
        )}
      </div>
    </div>
  );
}
