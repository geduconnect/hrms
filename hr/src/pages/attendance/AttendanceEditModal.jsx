import { useEffect, useState } from "react";

export default function AttendanceEditModal({ open, onClose, record, onSave }) {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [remarks, setRemarks] = useState("");

  useEffect(() => {
    if (record) {
      setCheckIn(record.check_in || "");
      setCheckOut(record.check_out || "");
      setRemarks(record.remarks || "");
    }
  }, [record]);

  if (!open || !record) return null;

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <h3>Edit Attendance</h3>

        <label>Check In</label>
        <input type="time" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />

        <label>Check Out</label>
        <input type="time" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />

        <label>Remarks</label>
        <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} />

        <div style={{ marginTop: 10 }}>
          <button onClick={() => onSave(checkIn, checkOut, remarks)}>Save</button>
          <button onClick={onClose} style={{ marginLeft: 10 }}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

const overlayStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: "rgba(0,0,0,0.4)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 999
};

const modalStyle = {
  background: "#fff",
  padding: 20,
  borderRadius: 8,
  width: "400px"
};
