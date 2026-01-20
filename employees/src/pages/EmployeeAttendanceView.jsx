import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function MyAttendance() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [punching, setPunching] = useState(false);
  const [error, setError] = useState("");

  /* ================= LOAD DATA ================= */

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get("/attendance/my");
      setRows(res.data || []);
      setError("");
    } catch (err) {
      console.error("Load attendance error:", err);
      setError("Failed to load attendance");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  /* ================= HELPERS ================= */

  const today = new Date().toISOString().split("T")[0];

  const todayRecord = rows.find((r) => r.date === today);

  const isLeaveDay =
    todayRecord?.source === "LEAVE" ||
    todayRecord?.status?.includes("LEAVE");

  const openRecord = rows.find(
    (r) => r.check_in && !r.check_out && r.source !== "LEAVE"
  );

  const canPunchIn = !openRecord && !isLeaveDay;
  const canPunchOut = !!openRecord && !isLeaveDay;

  const formatTime = (time) => {
    if (!time) return "-";
    const [h, m] = time.split(":");
    const hour = Number(h);
    const ampm = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 || 12;
    return `${hour12}:${m} ${ampm}`;
  };

  const formatShift = (r) => {
    if (!r.shift_name) return "-";
    return (
      <>
        <div style={{ fontWeight: 600 }}>{r.shift_name}</div>
        <div style={{ fontSize: 12, color: "#666" }}>
          {formatTime(r.shift_start_time)} –{" "}
          {formatTime(r.shift_end_time)}
        </div>
      </>
    );
  };

  /* ================= SELFIE + GPS ================= */

  const captureAndSend = async (endpoint) => {
    if (!navigator.mediaDevices || !navigator.geolocation) {
      alert("Camera / Location not supported");
      return;
    }

    setPunching(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      const video = document.createElement("video");
      video.srcObject = stream;
      await video.play();

      await new Promise((r) => setTimeout(r, 800));

      const canvas = document.createElement("canvas");
      canvas.width = 320;
      canvas.height = 240;
      canvas.getContext("2d").drawImage(video, 0, 0, 320, 240);
      stream.getTracks().forEach((t) => t.stop());

      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.9)
      );

      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const formData = new FormData();
          formData.append("selfie", blob, "selfie.jpg");
          formData.append("latitude", pos.coords.latitude);
          formData.append("longitude", pos.coords.longitude);

          await api.post(endpoint, formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });

          await load();
          alert("✅ Success");
          setPunching(false);
        },
        () => {
          alert("Location permission required");
          setPunching(false);
        }
      );
    } catch {
      alert("Camera permission required");
      setPunching(false);
    }
  };

  const punchIn = () => captureAndSend("/attendance/punch-in");
  const punchOut = () => captureAndSend("/attendance/punch-out");
  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  /* ================= UI ================= */

  return (
    <div className="main">
      <h2>My Attendance</h2>

      {/* ===== SHIFT INFO ===== */}
      {todayRecord?.shift_name && (
        <div
          style={{
            marginBottom: 15,
            padding: 10,
            background: "#f0f9ff",
            border: "1px solid #bae6fd",
            borderRadius: 6,
          }}
        >
          <strong>Shift:</strong>{" "}
          {todayRecord.shift_name} (
          {formatTime(todayRecord.shift_start_time)} –{" "}
          {formatTime(todayRecord.shift_end_time)})
        </div>
      )}

      {/* ===== ACTION AREA ===== */}
      <div style={{ marginBottom: 20, display: "flex", gap: 10 }}>
        {isLeaveDay ? (
          <>
            <span style={{ color: "#e53935", fontWeight: 600 }}>
              You are on Leave today
            </span>
            <Link to="/employee/my-leaves">
              <button>📄 View Leave</button>
            </Link>
          </>
        ) : (
          <>
            <button onClick={punchIn} disabled={!canPunchIn || punching}>
              {punching ? "Processing..." : "🟢 Punch In"}
            </button>

            <button
              onClick={punchOut}
              disabled={!canPunchOut || punching}
              style={{
                background: canPunchOut ? "#e53935" : "#ccc",
                color: "#fff",
              }}
            >
              {punching ? "Processing..." : "🔴 Punch Out"}
            </button>
          </>
        )}
      </div>

      {/* ===== TABLE ===== */}
      {loading ? (
        <p>Loading attendance...</p>
      ) : error ? (
        <p style={{ color: "red" }}>{error}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Shift</th>
              <th>Check In</th>
              <th>Check Out</th>
              <th>Work Hours</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{formatDate(r.date)}</td>
                <td>
                  {r.shift_name ? (
                    <>
                      <div style={{ fontWeight: 600 }}>{r.shift_name}</div>
                      <div style={{ fontSize: 12, color: "#666" }}>
                        {r.shift_start} – {r.shift_end}
                      </div>
                    </>
                  ) : (
                    "-"
                  )}
                </td>
                <td>{r.check_in || "-"}</td>
                <td>{r.check_out || "-"}</td>
                <td>
                  {r.work_hours !== null
                    ? `${Number(r.work_hours).toFixed(2)} hrs`
                    : "-"}
                </td>
                <td>
                  {r.source === "LEAVE" ? (
                    <span style={{ color: "#e53935", fontWeight: 600 }}>
                      Leave
                    </span>
                  ) : r.check_in && r.check_out ? (
                    "Present"
                  ) : r.check_in ? (
                    "Working"
                  ) : (
                    "-"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
