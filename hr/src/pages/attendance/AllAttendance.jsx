import { useEffect, useState } from "react";
import api from "../../api";
import AttendanceLocationModal from "./AttendanceLocationModal";
import AttendanceEditModal from "./AttendanceEditModal";
import AttendanceSelfieModal from "./AttendanceSelfieModal";

export default function AllAttendance() {
  const [rows, setRows] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(false);

  const [showMap, setShowMap] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showSelfie, setShowSelfie] = useState(false);

  const [selectedRecord, setSelectedRecord] = useState(null);
  const [editRecord, setEditRecord] = useState(null);

  const [filters, setFilters] = useState({
    from: "",
    to: "",
    employee_id: "",
    shift_id: "",
  });

  /* ================= LOAD DATA ================= */

  const load = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams(filters).toString();
      const res = await api.get(`/attendance/all?${params}`);
      console.log("HR ATTENDANCE:", res.data);
      setRows(res.data || []);
    } catch (err) {
      console.error("Load attendance error:", err);
      alert("Failed to load attendance");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    api.get("/hr/employees").then((r) => setEmployees(r.data || []));
    api.get("/shifts").then((r) => setShifts(r.data || []));
  }, []);

  /* ================= EXPORT ================= */

  const exportExcel = () => {
    window.open(`${api.defaults.baseURL}/attendance/export`, "_blank");
  };

  /* ================= EDIT (OVERRIDE) ================= */

  const openEditModal = (record) => {
    setEditRecord(record);
    setShowEdit(true);
  };

  const saveOverride = async (check_in, check_out, remarks) => {
    try {
      await api.put(`/attendance/${editRecord.id}/override`, {
        check_in,
        check_out,
        remarks,
      });
      setShowEdit(false);
      setEditRecord(null);
      load();
    } catch (err) {
      console.error("Override error:", err);
      alert("Failed to update attendance");
    }
  };

  /* ================= HELPERS ================= */

  const getInStatus = (r) => {
    if (!r.check_in) return "-";
    return r.location_status === "OUTSIDE" ? "Outside" : "Inside";
  };

  const getOutStatus = (r) => {
    if (!r.check_out) return "-";
    return r.location_status === "OUTSIDE" ? "Outside" : "Inside";
  };

  const getDayStatus = (r) => {
    if (r.check_in && r.check_out) return "Present";
    if (r.check_in && !r.check_out) return "Working";
    return "-";
  };
  const formatDateOnly = (dateStr) => {
    if (!dateStr) return "-";
    return dateStr.split("T")[0]; // works for ISO & SQL datetime
  };
  /* ================= UI ================= */
  const formatTime = (time) => {
    if (!time) return "";
    const [h, m] = time.split(":");
    const hour = Number(h);
    const ampm = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 || 12;
    return `${hour12}:${m} ${ampm}`;
  };
  return (
    <div className="main">
      <h2>All Attendance (HR)</h2>

      {/* ================= FILTERS ================= */}
      <div style={{ display: "flex", gap: 10, marginBottom: 15, flexWrap: "wrap" }}>
        <input
          type="date"
          value={filters.from}
          onChange={(e) => setFilters({ ...filters, from: e.target.value })}
        />
        <input
          type="date"
          value={filters.to}
          onChange={(e) => setFilters({ ...filters, to: e.target.value })}
        />

        <select
          value={filters.employee_id}
          onChange={(e) =>
            setFilters({ ...filters, employee_id: e.target.value })
          }
        >
          <option value="">All Employees</option>
          {employees.map((e) => (
            <option key={e.id} value={e.id}>
              {e.first_name} {e.last_name}
            </option>
          ))}
        </select>

        <select
          value={filters.shift_id}
          onChange={(e) =>
            setFilters({ ...filters, shift_id: e.target.value })
          }
        >
          <option value="">All Shifts</option>
          {shifts.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <button onClick={load} disabled={loading}>
          {loading ? "Loading..." : "Apply"}
        </button>

        <button onClick={exportExcel}>📥 Export Excel</button>
      </div>

      {/* ================= TABLE ================= */}
      {loading ? (
        <p>Loading attendance...</p>
      ) : rows.length === 0 ? (
        <p>No attendance records found</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Emp Code</th>
                <th>Name</th>
                <th>Date</th>
                <th>Shift</th>
                <th>Shift Time</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>In Status</th>
                <th>Out Status</th>
                <th>Work Hours</th>
                <th>Day Status</th>
                <th>Location</th>
                <th>Selfie</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.employee_code || "-"}</td>
                  <td>{r.first_name} {r.last_name}</td>
                  <td>{formatDateOnly(r.date)}</td>
                  <td>
                    {r.shift_name ? (
                      <>
                        <div style={{ fontWeight: 600 }}>{r.shift_name}</div>
                        <div style={{ fontSize: 12, color: "#666" }}>
                          {r.shift_start_time} – {r.shift_end_time}
                        </div>
                      </>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td>  <div style={{ fontSize: 12, color: "#666" }}>
                    {formatTime(r.shift_start_time)} – {formatTime(r.shift_end_time)}
                  </div></td>
                  <td>{r.check_in || "-"}</td>
                  <td>{r.check_out || "-"}</td>
                  <td>{getInStatus(r)}</td>
                  <td>{getOutStatus(r)}</td>
                  <td>
                    {r.work_hours !== null && r.work_hours !== undefined
                      ? Number(r.work_hours).toFixed(2)
                      : "-"}
                  </td>
                
                  <td>{getDayStatus(r)}</td>

                  {/* LOCATION */}
                  <td>
                    {r.location_status === "INSIDE" && (
                      <span style={{ color: "green", fontWeight: 600 }}>🟢 Inside</span>
                    )}
                    {r.location_status === "OUTSIDE" && (
                      <span style={{ color: "red", fontWeight: 600 }}>🔴 Outside</span>
                    )}
                    <br />
                    <button
                      onClick={() => {
                        setSelectedRecord(r);
                        setShowMap(true);
                      }}
                    >
                      📍 View
                    </button>
                  </td>

                  {/* SELFIE */}
                  <td>
                    <button
                      onClick={() => {
                        setSelectedRecord(r);
                        setShowSelfie(true);
                      }}
                    >
                      📸 View
                    </button>
                  </td>

                  {/* ACTION */}
                  <td>
                    <button onClick={() => openEditModal(r)}>✏ Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ================= MAP MODAL ================= */}
      <AttendanceLocationModal
        open={showMap}
        record={selectedRecord}
        onClose={() => {
          setShowMap(false);
          setSelectedRecord(null);
        }}
      />

      {/* ================= SELFIE MODAL ================= */}
      <AttendanceSelfieModal
        open={showSelfie}
        record={selectedRecord}
        onClose={() => {
          setShowSelfie(false);
          setSelectedRecord(null);
        }}
      />

      {/* ================= EDIT MODAL ================= */}
      <AttendanceEditModal
        open={showEdit}
        record={editRecord}
        onClose={() => {
          setShowEdit(false);
          setEditRecord(null);
        }}
        onSave={saveOverride}
      />
    </div>
  );
}
