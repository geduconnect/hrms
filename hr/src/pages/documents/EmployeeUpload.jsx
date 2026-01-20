import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";

export default function EmployeeUpload() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    empId: "",
    type: "ID Proof",
    file: null,
  });

  const uploadEmpDoc = async () => {
    const data = new FormData();
    data.append("employeeId", form.empId);
    data.append("docType", form.type);
    data.append("file", form.file);

    await api.post("/documents/employee-upload", data, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    alert("Employee document uploaded");
    navigate("/documents");
  };

  return (
    <div className="main">
      <h1>Employee Document Upload</h1>

      <div className="section card">
        <input
          placeholder="Employee ID"
          value={form.empId}
          onChange={(e) => setForm({ ...form, empId: e.target.value })}
        />

        <select
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
        >
          <option>ID Proof</option>
          <option>Certificate</option>
          <option>Other</option>
        </select>

        <input
          type="file"
          onChange={(e) => setForm({ ...form, file: e.target.files[0] })}
        />

        <button onClick={uploadEmpDoc}>Upload</button>
      </div>
    </div>
  );
}
