import { useEffect, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import api from "../../api";

export default function HrEmployeeLeaveUsage() {
  const { employeeId } = useParams();
  const [searchParams] = useSearchParams();
  const month = searchParams.get("month");

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!employeeId || !month) return;

    setLoading(true);
    setError("");

    api
      .get(`/leaves/usage/employee/${employeeId}?month=${month}`)
      .then((res) => setData(res.data))
      .catch(() => setError("Failed to load leave usage"))
      .finally(() => setLoading(false));
  }, [employeeId, month]);

  return (
    <div className="main">
      <h2>Employee Leave Usage</h2>

      <Link to="/hr/leaves">
        <button style={{ marginBottom: 15 }}>⬅ Back</button>
      </Link>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {data && (
        <>
          <div style={{ marginBottom: 10 }}>
            <strong>
              {data.employee.employee_code} –{" "}
              {data.employee.first_name} {data.employee.last_name}
            </strong>
            <div style={{ color: "#666" }}>Month: {data.month}</div>
          </div>

          {data.leaves.length === 0 ? (
            <p>No leave usage for this month</p>
          ) : (
            <table border="1" cellPadding="8">
              <thead>
                <tr>
                  <th>Leave Type</th>
                  <th>Used (Days)</th>
                </tr>
              </thead>
              <tbody>
                {data.leaves.map((l) => (
                  <tr key={l.leave_type}>
                    <td>{l.leave_type}</td>
                    <td style={{ fontWeight: 600 }}>
                      {Number(l.used).toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </div>
  );
}
