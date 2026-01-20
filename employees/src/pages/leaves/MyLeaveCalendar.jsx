import { useEffect, useState } from "react";
import api from "../../api";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";

export default function MyLeaveCalendar() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/leaves/calendar/my")
      .then((res) => {
        // Backend already returns FullCalendar events
        setEvents(res.data || []);
      })
      .catch((err) => {
        console.error("Failed to load my calendar", err);
        alert("Failed to load calendar");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="main">
      <h2>My Leave Calendar</h2>

      {/* ===== Legend ===== */}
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
          eventDisplay="block"
          height="auto"
        />
      )}
    </div>
  );
}
