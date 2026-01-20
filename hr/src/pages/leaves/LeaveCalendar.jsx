import { useEffect, useState } from "react";
import api from "../../api";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";

export default function LeaveCalendar() {
  const [events, setEvents] = useState([]);
  const [allEvents, setAllEvents] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [employeeFilter, setEmployeeFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const [selectedEvent, setSelectedEvent] = useState(null);

  /* ================= LOAD ================= */

  const load = async () => {
    try {
      const [calendarRes, empRes] = await Promise.all([
        api.get("/leaves/calendar"),
        api.get("/hr/employees"),
      ]);

      const transformed = (calendarRes.data || [])
        .filter(r => r.start || r.start_date)
        .map((r) => {
          const rawStart = r.start_date || r.start;
          const rawEnd = r.end_date || r.end;
          const date = rawStart.split("T")[0];

          let start = rawStart;
          let end = rawEnd;
          let allDay = true;

          if (r.shift_start && r.shift_end) {
            const shiftStart = new Date(`${date}T${r.shift_start}`);
            const shiftEnd = new Date(`${date}T${r.shift_end}`);
            allDay = false;

            start = shiftStart;
            end = shiftEnd;

            if (Number(r.is_half_day) === 1) {
              const mid = new Date(
                shiftStart.getTime() +
                  (shiftEnd.getTime() - shiftStart.getTime()) / 2
              );

              if (r.half_day_type === "FIRST_HALF") {
                end = mid;
              } else {
                start = mid;
              }
            }
          }

          return {
            id: r.id,
            title: `${r.employee_name} - ${r.leave_type}`,
            start,
            end,
            allDay,
            extendedProps: r,
          };
        });

      setAllEvents(transformed);
      setEvents(transformed);
      setEmployees(empRes.data || []);
    } catch (err) {
      console.error("Failed to load calendar", err);
      alert("Failed to load leave calendar");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  /* ================= FILTER ================= */

  useEffect(() => {
    if (!employeeFilter) {
      setEvents(allEvents);
    } else {
      setEvents(
        allEvents.filter(
          (e) => e.extendedProps.employee_id == employeeFilter
        )
      );
    }
  }, [employeeFilter, allEvents]);

  /* ================= UI ================= */

  return (
    <div className="main">
      <h2>Leave Calendar (HR)</h2>

      {/* ===== FILTER ===== */}
      <div style={{ marginBottom: 10 }}>
        <select
          value={employeeFilter}
          onChange={(e) => setEmployeeFilter(e.target.value)}
        >
          <option value="">All Employees</option>
          {employees.map((e) => (
            <option key={e.id} value={e.id}>
              {e.first_name} {e.last_name}
            </option>
          ))}
        </select>
      </div>

      {/* ===== LEGEND ===== */}
      <div style={{ marginBottom: 10 }}>
        <span style={{ color: "#43a047", marginRight: 15 }}>■ Paid</span>
        <span style={{ color: "#e53935", marginRight: 15 }}>■ Sick</span>
        <span style={{ color: "#fb8c00", marginRight: 15 }}>■ Casual</span>
        <span style={{ color: "#1976d2" }}>■ Other</span>
      </div>

      {loading ? (
        <p>Loading calendar...</p>
      ) : (
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek,timeGridDay",
          }}
          events={events}
          eventClick={(info) => setSelectedEvent(info.event)}
          eventDisplay="block"
          height="auto"
        />
      )}

      {/* ================= MODAL ================= */}
      {selectedEvent && (
        <div style={modal.backdrop}>
          <div style={modal.box}>
            <h3>Leave Details</h3>

            <p><strong>Employee:</strong> {selectedEvent.extendedProps.employee_name}</p>
            <p><strong>Leave Type:</strong> {selectedEvent.extendedProps.leave_type}</p>

            {Number(selectedEvent.extendedProps.is_half_day) === 1 && (
              <p style={{ color: "#b45309", fontWeight: 600 }}>
                Half Day (
                {selectedEvent.extendedProps.half_day_type === "FIRST_HALF"
                  ? "First Half"
                  : "Second Half"}
                )
              </p>
            )}

            <p>
              <strong>From:</strong>{" "}
              {new Date(selectedEvent.start).toLocaleString("en-IN")}
            </p>
            <p>
              <strong>To:</strong>{" "}
              {new Date(selectedEvent.end).toLocaleString("en-IN")}
            </p>

            <p>
              <strong>Shift:</strong>{" "}
              {selectedEvent.extendedProps.shift_name || "-"}
              {selectedEvent.extendedProps.shift_start && (
                <> ({selectedEvent.extendedProps.shift_start} – {selectedEvent.extendedProps.shift_end})</>
              )}
            </p>

            <p>
              <strong>Pay:</strong>{" "}
              {selectedEvent.extendedProps.is_unpaid ? "UNPAID" : "PAID"}
            </p>

            <div style={{ textAlign: "right", marginTop: 15 }}>
              <button onClick={() => setSelectedEvent(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= MODAL STYLES ================= */

const modal = {
  backdrop: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.4)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
  },
  box: {
    background: "#fff",
    padding: 20,
    borderRadius: 8,
    width: 420,
  },
};
