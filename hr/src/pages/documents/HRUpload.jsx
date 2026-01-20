import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";

export default function HRUpload() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    type: "Policy",
    access: "HR",
    file: null,
  });

  const uploadHRDoc = async () => {
    const data = new FormData();
    data.append("docType", form.type);
    data.append("access", form.access);
    data.append("file", form.file);

    await api.post("/documents/hr-upload", data, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    alert("Document uploaded");
    navigate("/documents");
  };

  return (
    <div className="main">
      <h1>HR Document Upload</h1>

      <div className="section card">
        <select
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
        >
          <option>Policy</option>
          <option>Offer Letter</option>
          <option>Appraisal Letter</option>
          <option>General Document</option>
        </select>

        <input
          type="file"
          onChange={(e) => setForm({ ...form, file: e.target.files[0] })}
        />

        <select
          value={form.access}
          onChange={(e) => setForm({ ...form, access: e.target.value })}
        >
          <option value="HR">HR Only</option>
          <option value="All">All Employees</option>
        </select>

        <button onClick={uploadHRDoc}>Upload</button>
      </div>
    </div>
  );
}
