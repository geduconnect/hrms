import { useState } from "react";
import api from "../api";

export default function OfferTemplateUpload() {
  const [file, setFile] = useState(null);

  const upload = async () => {
    const formData = new FormData();
    formData.append("template", file);

    await api.post("/hr/upload-offer-template", formData);
    alert("Template Uploaded Successfully");
  };

  return (
    <div>
      <h2>📄 Upload Offer Letter Template</h2>
      <input type="file" accept=".docx" onChange={e => setFile(e.target.files[0])} />
      <button onClick={upload}>Upload</button>
    </div>
  );
}
