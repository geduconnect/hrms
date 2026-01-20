import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../api";

export default function EditEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [filteredDesignations, setFilteredDesignations] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [shifts, setShifts] = useState([]);

  const [form, setForm] = useState({
    employee_code: "",
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    department_id: "",
    designation_id: "",
    shift_id: "",
    reporting_manager_id: "",
    joiningDate: "",
    employmentType: "",
    status: "ACTIVE",
    resume: "",
    id_proof: "",
    offer_letter: "",
  });

  const [files, setFiles] = useState({
    resume: null,
    id_proof: null,
    offer_letter: null,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line
  }, [id]);

  const loadAll = async () => {
    try {
      const [empRes, depRes, desRes, allEmpRes, shiftRes] = await Promise.all([
        api.get(`/hr/employees/${id}`),
        api.get("/hr/departments"),
        api.get("/hr/designations"),
        api.get("/hr/employees"),
        api.get("/shifts"),
      ]);

      const emp = empRes.data;

      setForm({
        employee_code: emp.employee_code || "",
        first_name: emp.first_name || "",
        last_name: emp.last_name || "",
        email: emp.email || "",
        phone: emp.phone || "",
        department_id: emp.department_id || "",
        designation_id: emp.designation_id || "",
        shift_id: emp.shift_id || "",
        reporting_manager_id: emp.reporting_manager_id || "",
        joiningDate: emp.joining_date ? emp.joining_date.slice(0, 10) : "",
        employmentType: emp.employment_type || "",
        status: emp.status || "ACTIVE",
        resume: emp.resume || "",
        id_proof: emp.id_proof || "",
        offer_letter: emp.offer_letter || "",
      });

      setDepartments(depRes.data || []);
      setDesignations(desRes.data || []);
      setShifts(shiftRes.data || []);

      const activeEmployees = (allEmpRes.data || []).filter(
        (e) => e.status === "ACTIVE" && String(e.id) !== String(id)
      );
      setEmployees(activeEmployees);
    } catch (err) {
      console.error("Load failed:", err);
      alert("Failed to load employee");
      navigate("/employees");
    } finally {
      setLoading(false);
    }
  };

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

  const updateEmployee = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value || "");
      });

      if (files.resume) formData.append("resume", files.resume);
      if (files.id_proof) formData.append("id_proof", files.id_proof);
      if (files.offer_letter) formData.append("offer_letter", files.offer_letter);

      await api.put(`/hr/employees/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("✅ Employee updated successfully");
      navigate("/employees");
    } catch (err) {
      console.error("Update failed:", err);
      alert("Failed to update employee");
    }
  };

  if (loading) return <div className="main">Loading...</div>;

  return (
    <div className="main">
      <h1>Edit Employee</h1>

      <div className="section card">
        <form onSubmit={updateEmployee} encType="multipart/form-data">

          <h3>Basic Information</h3>
          <div className="grid">
            <input value={form.employee_code} disabled />

            <input name="first_name" placeholder="First Name" value={form.first_name} onChange={handleChange} required />
            <input name="last_name" placeholder="Last Name" value={form.last_name} onChange={handleChange} required />
            <input name="email" placeholder="Email" value={form.email} onChange={handleChange} />
            <input name="phone" placeholder="Phone" value={form.phone} onChange={handleChange} />
          </div>

          <h3>Professional Information</h3>
          <div className="grid">
            <select name="department_id" value={form.department_id} onChange={handleChange} required>
              <option value="">-- Select Department --</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>

            <select name="designation_id" value={form.designation_id} onChange={handleChange} required>
              <option value="">-- Select Designation --</option>
              {filteredDesignations.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>

            <select name="shift_id" value={form.shift_id} onChange={handleChange} required>
              <option value="">-- Select Shift --</option>
              {shifts.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.start_time} - {s.end_time})
                </option>
              ))}
            </select>

            <select name="reporting_manager_id" value={form.reporting_manager_id} onChange={handleChange}>
              <option value="">-- Reporting Manager --</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.first_name} {e.last_name} ({e.employee_code})
                </option>
              ))}
            </select>

            <input type="date" name="joiningDate" value={form.joiningDate} onChange={handleChange} />

            <select name="employmentType" value={form.employmentType} onChange={handleChange}>
              <option value="">-- Employment Type --</option>
              <option value="FULL_TIME">Full Time</option>
              <option value="PART_TIME">Part Time</option>
              <option value="INTERN">Intern</option>
              <option value="CONTRACT">Contract</option>
            </select>
          </div>

          <h3>Status</h3>
          <div className="grid">
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
            <button type="submit">Update</button>
            <button type="button" className="red-btn" onClick={() => navigate("/employees")}>
              Cancel
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
