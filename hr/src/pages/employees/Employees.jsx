import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const navigate = useNavigate();

  const loadEmployees = async () => {
    try {
      const res = await api.get("/hr/employees");
      setEmployees(res.data);
    } catch (err) {
      console.error("Failed to load employees", err);
      alert("Unable to fetch employees");
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const deactivateEmployee = async (id) => {
    if (!window.confirm("Deactivate this employee?")) return;

    try {
      await api.put(`/hr/employees/${id}/deactivate`);
      loadEmployees();
    } catch (err) {
      console.error("Failed to deactivate employee", err);
      alert("Unable to deactivate employee");
    }
  };

  return (
    <div className="main">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>👨‍💼 Employees</h1>
        <button onClick={() => navigate("/employees/add")}>
          + Add Employee
        </button>
      </div>

      <div className="section card">
        <table>
          <thead>
            <tr>
              <th>Emp Code</th>
              <th>Name</th>
              <th>Department</th>
              <th>Designation</th>
              <th>Shift</th>
              <th>Shift Time</th>
              <th>Reporting Manager</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {employees.map((e) => (
              <tr key={e.id}>
                <td>{e.employee_code}</td>
                <td>{e.first_name} {e.last_name}</td>
                <td>{e.department || "-"}</td>
                <td>{e.designation || "-"}</td>

                <td>{e.shift_name || "-"}</td>

                <td>
                  {e.shift_start && e.shift_end
                    ? `${e.shift_start} - ${e.shift_end}`
                    : "-"}
                </td>

                <td>{e.reporting_manager || "-"}</td>
                <td>{e.phone || "-"}</td>

                <td>
                  {e.status === "ACTIVE" ? (
                    <span style={{ color: "green", fontWeight: "bold" }}>Active</span>
                  ) : (
                    <span style={{ color: "red", fontWeight: "bold" }}>Inactive</span>
                  )}
                </td>

                <td>
                  <button onClick={() => navigate(`/employees/${e.id}`)}>
                    View
                  </button>

                  <button onClick={() => navigate(`/employees/${e.id}/edit`)}>
                    Edit
                  </button>

                  {e.status === "ACTIVE" && (
                    <button
                      onClick={() => deactivateEmployee(e.id)}
                      style={{ color: "red" }}
                    >
                      Deactivate
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {employees.length === 0 && (
          <div style={{ padding: 20, textAlign: "center", color: "#777" }}>
            No employees found
          </div>
        )}
      </div>
    </div>
  );
}
