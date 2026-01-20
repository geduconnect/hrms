import { useEffect, useState } from "react";
import api from "../api";
import html2pdf from "html2pdf.js";

export default function OfferLetter() {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState("");

  const [form, setForm] = useState({
    designation: "",
    joining_date: "",
    location: "",
    salary_in_hand: ""
  });

  const [generated, setGenerated] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  /* ================= LOAD EMPLOYEES ================= */
  useEffect(() => {
    api.get("/employees/hr/employees")
      .then(res => setEmployees(res.data))
      .catch(() => alert("Failed to load employees"));
  }, []);

  useEffect(() => {
    if (!isSaved) setGenerated(false);
  }, [selectedEmployee, form, isSaved]);

  const getEmployee = () =>
    employees.find(e => String(e.id) === String(selectedEmployee));

  const getEmployeeName = () => {
    const emp = getEmployee();
    return emp ? `${emp.first_name} ${emp.last_name}` : "";
  };

  /* ================= TEMPLATE ================= */
  const generateTemplate = () => {
    const empName = getEmployeeName();
    const monthlySalary = Number(form.salary_in_hand || 0);
    const annualCTC = monthlySalary * 12;

    if (!selectedEmployee) {
      return `<p style="color:red">Please select an employee</p>`;
    }

    return `
<div class="letter-editor">
  <div class="letter-page">

    <!-- HEADER -->
    <div class="letter-header">
      <div class="letter-header-center">
        <img src="/logo.png" class="letter-logo" />
        <h2 class="letter-company-name">G EDUCONNECT PRIVATE LIMITED</h2>
      </div>
    </div>

    <!-- BODY -->
    <div class="letter-body">

      <p><b>To,</b><br/>
      <b>${empName}</b><br/>
      Joining Date – <b>${form.joining_date}</b></p>

      <p><b>Dear Candidate,</b></p>

      <p>
        <b>Sub:</b> Letter of Offer for Employment on the post of
        <b>${form.designation}</b>.
      </p>

      <p>
        With reference to your application and subsequent interview with us,
        we are pleased to offer you a designation
        <b>${form.designation}</b> in our organization.
      </p>

      <p>
        Your employment starts from above mentioned date at
        <b>10:00 AM</b>. Kindly submit all mandatory documents before onboarding
        and receive confirmation from <b>G Educonnect Pvt. Ltd.</b>
      </p>

      <p>
        On or before the above mentioned date, please submit all your documents
        (self-attested photocopies) listed in Annexure 2.
      </p>

      <p>
        Your present place of work location will be at
        <b>${form.location}</b> and Rajasthan State Entire Districts.
        During the course of service, you may be transferred anywhere in India
        at the sole discretion of Management.
      </p>

      <h4>Ø LOCATION / PLACE OF POSTING</h4>
      <p>Your initial work location will be <b>${form.location}</b>.</p>

      <h4>Ø BAND AND DESIGNATION</h4>
      <p>You will be designated as <b>${form.designation}</b>.</p>

      <h4>Ø TOTAL COMPENSATION</h4>
      <p>
        Monthly In-Hand Salary:
        <b>Rs. ${monthlySalary.toLocaleString("en-IN")}</b><br/>
        Annual CTC:
        <b>Rs. ${annualCTC.toLocaleString("en-IN")}</b>
      </p>

      <h4>Ø PROBATION AND CONFIRMATION</h4>
      <p>You will be on probation for <b>Three (03) months</b>.</p>

      <h4>Ø NOTICE PERIOD</h4>
      <p>Your notice period will be <b>One (01) month</b>.</p>

      <h4>Ø GENERAL SERVICE CONDITIONS</h4>
      <ul>
        <li>Exclusive employment with the company.</li>
        <li>No other employment without written permission.</li>
        <li>Confidentiality must be maintained.</li>
      </ul>

      <p>
        <b>For G Educonnect Pvt. Ltd.</b><br/>
        Authorized Signatory<br/>
        HR Department
      </p>

      <div class="page-break"></div>

      <h4>Annexure 2 – Documents Required</h4>
      <ul>
        <li>Proof of age</li>
        <li>Academic certificates</li>
        <li>Photographs</li>
        <li>Residential proof</li>
        <li>Identity proof</li>
      </ul>

      <h4>Holiday List</h4>
      <ol>
        <li>Independence Day</li>
        <li>Republic Day</li>
        <li>Holi</li>
        <li>Diwali</li>
      </ol>

      <p>
        I, <b>${empName}</b>, accept the terms of employment.
      </p>

      <p>
        Signature: _______________________<br/>
        Date: ___________________________
      </p>

    </div>

    <!-- FOOTER -->
    <div class="letter-footer">
      <div class="letter-footer-center">
        <strong>G Educonnect Private Limited</strong><br/>
        <strong>Address: </strong>B-3, Shivam Appartment, Near Moti Dungri Police Station,
        Anand Puri, Bees Dukan, Adarsh Nagar, Jaipur, Rajasthan – 302004<br/>
        <strong>Email:</strong> hr@geduconnect.com | admin@geduconnect.com
        <strong>Mobile:</strong> +91-9251925837
      </div>
    </div>

  </div>
</div>
`;
  };


  /* ================= ACTIONS ================= */
  const generateOfferLetter = () => {
    if (
      !selectedEmployee ||
      !form.designation ||
      !form.joining_date ||
      !form.location ||
      !form.salary_in_hand
    ) {
      alert("Please fill all fields");
      return;
    }
    setGenerated(true);
  };

  const saveOfferLetter = async () => {
    try {
      const res = await api.post("/hr/offer-letter", {
        employee_id: selectedEmployee,
        designation: form.designation,
        joining_date: form.joining_date,
        location: form.location,
        salary_in_hand: form.salary_in_hand,
        offer_html: generateTemplate()
      });

      setIsSaved(true);
      alert(res.data.message || "Offer Letter Finalized & Locked");
    } catch (err) {
      if (err.response?.status === 409) {
        alert("Offer letter already finalized for this employee");
      } else {
        alert("Failed to save offer letter");
      }
    }
  };

  /* ================= PDF ================= */
  const downloadPDF = async () => {
    const el = document.getElementById("print-area");
    if (!el) {
      alert("Nothing to download");
      return;
    }

    html2pdf().set({
      margin: [20, 15, 20, 15],
      filename: `Offer_Letter_${getEmployeeName().replaceAll(" ", "_")}.pdf`,
      html2canvas: {
        scale: 2,
        backgroundColor: "#fff",
        useCORS: true
      },
      jsPDF: {
        unit: "mm",
        format: "a4",
        orientation: "portrait"
      },
      pagebreak: { mode: ["css", "legacy"] }
    }).from(el).save();
  };



  /* ================= PRINT ================= */
  const printOfferLetter = () => {
    const content = document.getElementById("print-area")?.innerHTML;
    if (!content) return;

    const win = window.open("", "", "width=900,height=650");

    win.document.write(`
    <html>
      <head>
        <title>Offer Letter</title>
        <style>
          @page {
            size: A4;
            margin: 20mm 15mm;
          }

          body {
            font-family: Arial, Helvetica, sans-serif;
            font-size: 14px;
            line-height: 1.7;
            color: #000;
          }

          .letter-page {
            width: 210mm;
            min-height: 297mm;
            position: relative;
          }

          .letter-header,
          .letter-footer {
            position: fixed;
            left: 0;
            right: 0;
            background: #fff;
          }

          .letter-header {
            top: 0;
            height: 95px;
          }

          .letter-footer {
            bottom: 0;
            height: 85px;
            text-align: center;
            font-size: 11px;
          }

          .letter-body {
            margin-top: 110px;
            margin-bottom: 110px;
          }

          .page-break {
            page-break-before: always;
          }

          img {
            max-height: 60px;
          }
        </style>
      </head>
      <body>
        ${content}
      </body>
    </html>
  `);

    win.document.close();
    win.focus();
    win.print();
    win.close();
  };

  return (
    <div style={{ padding: 20, maxWidth: 900 }}>

      <style>{`
        .offer-wrapper { font-family: Arial; font-size: 14px; line-height: 1.7; }
        .offer-header { display: flex; gap: 15px; align-items: center; }
        .company-logo { width: 80px; }
        .offer-footer { text-align: center; font-size: 12px; margin-top: 40px; }
        .page-break { page-break-before: always; }
      `}</style>

      <h2>Create Offer Letter</h2>

      <select disabled={isSaved} value={selectedEmployee} onChange={e => setSelectedEmployee(e.target.value)}>
        <option value="">Select Employee</option>
        {employees.map(e => (
          <option key={e.id} value={e.id}>
            {e.first_name} {e.last_name}
          </option>
        ))}
      </select>

      <br /><br />

      <input disabled={isSaved} placeholder="Designation" value={form.designation}
        onChange={e => setForm({ ...form, designation: e.target.value })} />

      <br /><br />

      <input disabled={isSaved} type="date" value={form.joining_date}
        onChange={e => setForm({ ...form, joining_date: e.target.value })} />

      <br /><br />

      <input disabled={isSaved} placeholder="Location" value={form.location}
        onChange={e => setForm({ ...form, location: e.target.value })} />

      <br /><br />

      <input disabled={isSaved} type="number" placeholder="In-hand Salary"
        value={form.salary_in_hand}
        onChange={e => setForm({ ...form, salary_in_hand: e.target.value })} />

      <br /><br />

      <button onClick={generateOfferLetter} disabled={isSaved}>
        ⚙ Generate Offer Letter
      </button>

      {generated && !isSaved && (
        <button onClick={saveOfferLetter} style={{ marginLeft: 10 }}>
          💾 Final Save
        </button>
      )}

      {generated && (
        <>
          <button onClick={downloadPDF} style={{ marginLeft: 10 }}>📥 Download PDF</button>
          <button onClick={printOfferLetter} style={{ marginLeft: 10 }}>
            🖨 Print
          </button>

          <hr />
          <h3>Preview</h3>
          <div dangerouslySetInnerHTML={{ __html: generateTemplate() }} />
        </>
      )}

      {/* Hidden print / pdf container */}
      <div
        id="print-area"
        style={{
          position: "absolute",
          left: "-9999px",
          top: 0,
          width: "210mm",
          background: "#fff"
        }}
        dangerouslySetInnerHTML={{ __html: generateTemplate() }}
      />
    </div>
  );
}