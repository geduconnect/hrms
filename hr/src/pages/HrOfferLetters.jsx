import { useEffect, useState } from "react";
import api from "../api";
import html2pdf from "html2pdf.js";

export default function HrOfferLetters() {
  const [letters, setLetters] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.get("/hr/offer-letters").then(res => setLetters(res.data));
  }, []);

  const downloadPDF = () => {
    html2pdf().from(document.getElementById("offer-modal")).save();
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Generated Offer Letters</h2>

      <table>
        <thead>
          <tr>
            <th>Employee</th>
            <th>Designation</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {letters.map(l => (
            <tr key={l.id}>
              <td>{l.employee_name}</td>
              <td>{l.designation}</td>
              <td>
                <button onClick={() => setSelected(l)}>View</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {selected && (
        <div style={overlay}>
          <div style={modal}>
            <button onClick={downloadPDF}>Download</button>
            <button onClick={() => window.print()}>Print</button>
            <button onClick={() => setSelected(null)}>Close</button>

            <div
              id="offer-modal"
              dangerouslySetInnerHTML={{ __html: selected.offer_html }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

const overlay = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.6)"
};

const modal = {
  background: "#fff",
  width: "80%",
  margin: "30px auto",
  padding: 20,
  maxHeight: "90%",
  overflowY: "auto"
};
