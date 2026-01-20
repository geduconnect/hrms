import { useEffect, useState } from "react";
import api from "../api";

export default function NotificationsModal({ show, onClose, onUnreadChange }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (show) load();
  }, [show]);

  const load = async () => {
    try {
      setLoading(true);

      const res = await api.get("/notifications/my-employee");
      const data = res.data || [];

      setRows(data);

      // 🔔 update unread count for bell
      if (onUnreadChange) {
        const unread = data.filter(n => !n.is_read).length;
        onUnreadChange(unread);
      }
    } catch (err) {
      console.error("Load notifications error:", err);
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  const markRead = async (note) => {
    if (note.is_read) return; // ✅ prevent duplicate calls

    try {
      await api.put(`/notifications/${note.id}/read-employee`);

      setRows(prev =>
        prev.map(r =>
          r.id === note.id ? { ...r, is_read: 1 } : r
        )
      );

      // 🔔 update unread count
      if (onUnreadChange) {
        onUnreadChange(prev =>
          typeof prev === "number" ? Math.max(prev - 1, 0) : 0
        );
      }
    } catch (err) {
      console.error("Mark read error:", err);
    }
  };

  if (!show) return null;

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h2 style={styles.heading}>🔔 Notifications</h2>

        {loading ? (
          <p style={styles.center}>Loading...</p>
        ) : rows.length === 0 ? (
          <p style={styles.center}>No notifications</p>
        ) : (
          rows.map(note => (
            <div
              key={note.id}
              style={{
                ...styles.item,
                background: note.is_read ? "#fff" : "#fff5f7",
              }}
              onClick={() => markRead(note)}
            >
              <div
                style={{
                  ...styles.icon,
                  background: getColor(note.type),
                }}
              >
                {getIcon(note.type)}
              </div>

              <div style={styles.text}>
                <div style={styles.title}>{note.title}</div>
                <div style={styles.message}>{note.message}</div>
                <div style={styles.time}>
                  {new Date(note.created_at).toLocaleString()}
                </div>
              </div>
            </div>
          ))
        )}

        <button style={styles.closeBtn} onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}

/* ================= HELPERS ================= */

const getColor = (type) => {
  switch (type) {
    case "PAYROLL":
    case "SALARY":
      return "#16a34a"; // green
    case "ATTENDANCE":
      return "#2563eb"; // blue
    case "LEAVE":
      return "#f59e0b"; // amber
    default:
      return "#6b7280"; // gray
  }
};

const getIcon = (type) => {
  switch (type) {
    case "PAYROLL":
    case "SALARY":
      return "₹";
    case "ATTENDANCE":
      return "⏱";
    case "LEAVE":
      return "📝";
    default:
      return "ℹ";
  }
};

/* ================= STYLES ================= */

const styles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    background: "rgba(0,0,0,0.4)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
  },
  modal: {
    background: "#fff",
    padding: 20,
    borderRadius: 12,
    width: 420,
    maxHeight: "80vh",
    overflowY: "auto",
    boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
  },
  heading: {
    textAlign: "center",
    marginBottom: 15,
  },
  center: {
    textAlign: "center",
    color: "#777",
  },
  item: {
    display: "flex",
    gap: 12,
    padding: 10,
    borderBottom: "1px solid #f3d0d6",
    cursor: "pointer",
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: "50%",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold",
    fontSize: 16,
  },
  text: {
    display: "flex",
    flexDirection: "column",
  },
  title: {
    fontWeight: "600",
  },
  message: {
    fontSize: 13,
    color: "#555",
  },
  time: {
    fontSize: 11,
    color: "#888",
    marginTop: 4,
  },
  closeBtn: {
    marginTop: 15,
    width: "100%",
    padding: 10,
    border: "none",
    borderRadius: 8,
    background: "#6d001b",
    color: "#fff",
    cursor: "pointer",
  },
};
