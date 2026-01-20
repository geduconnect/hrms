import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";

export default function AddEmployee() {
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [filteredDesignations, setFilteredDesignations] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [shifts, setShifts] = useState([]); // ✅ SHIFT

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    department_id: "",
    designation_id: "",
    shift_id: "",
    shift_time: "",              // ✅ ADD THIS
    reporting_manager_id: "",
    joining_date: "",            // ✅ FIXED
    employment_type: "",         // ✅ FIXED
  });


  const [files, setFiles] = useState({
    resume: null,
    idproof: null,
    offer: null,
  });

  useEffect(() => {
    loadMasters();
  }, []);

  const loadMasters = async () => {
    try {
      const [depRes, desRes, empRes, shiftRes] = await Promise.all([
        api.get("/hr/departments"),
        api.get("/hr/designations"),
        api.get("/hr/employees"),
        api.get("/shifts"), // ✅ SHIFT
      ]);

      setDepartments(depRes.data);
      setDesignations(desRes.data);
      setShifts(shiftRes.data); // ✅ SHIFT

      const activeEmployees = empRes.data.filter((e) => e.status === "ACTIVE");
      setEmployees(activeEmployees);
    } catch (err) {
      console.error("Failed to load masters:", err);
      alert("Failed to load form data");
    }
  };

  /* ========= FILTER DESIGNATIONS BY DEPARTMENT ========= */
  useEffect(() => {
    if (form.department_id) {
      const filtered = designations.filter(
        (d) => String(d.department_id) === String(form.department_id)
      );
      setFilteredDesignations(filtered);
    } else {
      setFilteredDesignations([]);
    }
  }, [form.department_id, designations]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const submit = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();

      Object.keys(form).forEach((key) => {
        formData.append(key, form[key]);
      });

      if (files.resume) formData.append("resume", files.resume);
      if (files.idproof) formData.append("idproof", files.idproof);
      if (files.offer) formData.append("offer", files.offer);

      const res = await api.post("/hr/employees", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert(
        `Employee added successfully.\n\nEmployee Code: ${res.data.employee_code}\nPassword: ${res.data.password}\n\n⚠ Please share this password securely with employee.`
      );

      navigate("/employees");
    } catch (err) {
      console.error("Add employee failed:", err);
      alert("Failed to add employee");
    }
  };

  return (
    <div className="main">
      <h1>Add Employee</h1>

      <div className="section card">
        <form onSubmit={submit} encType="multipart/form-data">
          {/* ========== BASIC INFO ========== */}
          <h3>Basic Information</h3>
          <div className="grid">
            <input
              name="first_name"
              placeholder="First Name"
              value={form.first_name}
              onChange={handleChange}
              required
            />

            <input
              name="last_name"
              placeholder="Last Name"
              value={form.last_name}
              onChange={handleChange}
              required
            />

            <input
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
            />

            <input
              name="phone"
              placeholder="Phone"
              value={form.phone}
              onChange={handleChange}
            />
          </div>

          {/* ========== PROFESSIONAL INFO ========== */}
          <h3>Professional Information</h3>
          <div className="grid">
            {/* Department */}
            <select
              name="department_id"
              value={form.department_id}
              onChange={(e) => {
                handleChange(e);
                setForm((prev) => ({ ...prev, designation_id: "" }));
              }}
              required
            >
              <option value="">-- Select Department --</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>

            {/* Designation */}
            <select
              name="designation_id"
              value={form.designation_id}
              onChange={handleChange}
              required
              disabled={!form.department_id}
            >
              <option value="">-- Select Designation --</option>
              {filteredDesignations.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>

            {/* Shift */}
            <select
              name="shift_id"
              value={form.shift_id}
              onChange={handleChange}
              required
            >
              <option value="">-- Select Shift --</option>
              {shifts.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.start_time} - {s.end_time})
                </option>
              ))}
            </select>

            {/* Reporting Manager */}
            <select
              name="reporting_manager_id"
              value={form.reporting_manager_id}
              onChange={handleChange}
            >
              <option value="">-- Reporting Manager --</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.first_name} {e.last_name} ({e.employee_code})
                </option>
              ))}
            </select>

            <input
              type="date"
              name="joiningDate"
              value={form.joiningDate}
              onChange={handleChange}
            />

            <select
              name="employmentType"
              value={form.employmentType}
              onChange={handleChange}
            >
              <option value="">-- Employment Type --</option>
              <option value="FULL_TIME">Full Time</option>
              <option value="PART_TIME">Part Time</option>
              <option value="INTERN">Intern</option>
              <option value="CONTRACT">Contract</option>
            </select>
          </div>

          {/* ========== DOCUMENTS ========== */}
          <h3>Documents</h3>
          <div className="grid">
            <input type="file" onChange={(e) => setFiles({ ...files, resume: e.target.files[0] })} />
            <input type="file" onChange={(e) => setFiles({ ...files, idproof: e.target.files[0] })} />
            <input type="file" onChange={(e) => setFiles({ ...files, offer: e.target.files[0] })} />
          </div>

          <button type="submit">Add Employee</button>
        </form>
      </div>
    </div>
  );
}
