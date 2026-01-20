import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";

export default function Documents() {
  const [docs, setDocs] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/documents").then(res => setDocs(res.data));
  }, []);

  return (
    <div className="main">
      <div className="page-header">
        <h1>Document Management</h1>
        <div style={{ display: "flex", gap: "10px" }}>
          <button onClick={() => navigate("/documents/hr-upload")}>
            HR Upload
          </button>
          <button onClick={() => navigate("/documents/employee-upload")}>
            Employee Upload
          </button>
        </div>
      </div>

      <div className="section card">
        <table>
          <thead>
            <tr>
              <th>Document Type</th>
              <th>Uploaded By</th>
              <th>Employee</th>
              <th>Access</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {docs.map((d) => (
              <tr key={d.id}>
                <td>{d.doc_type}</td>
                <td>{d.uploaded_by}</td>
                <td>{d.employee_code || "-"}</td>
                <td>{d.access_level}</td>
                <td>{d.created_at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
