export default function AttendanceSelfieModal({ open, onClose, record }) {
  if (!open || !record) return null;

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <h3>Employee Selfie</h3>

        <div style={{ display: "flex", gap: 20 }}>
          {record.check_in_selfie && (
            <div>
              <p>🟢 Punch In</p>
              <img
                src={`${import.meta.env.VITE_API_URL || process.env.REACT_APP_API_URL}/uploads/selfies/${record.check_in_selfie}`}
                width="200"
                alt="Punch In"
              />
            </div>
          )}

          {record.check_out_selfie && (
            <div>
              <p>🔴 Punch Out</p>
              <img
                src={`${import.meta.env.VITE_API_URL || process.env.REACT_APP_API_URL}/uploads/selfies/${record.check_out_selfie}`}
                width="200"
                alt="Punch Out"
              />
            </div>
          )}
        </div>

        <button onClick={onClose} style={{ marginTop: 10 }}>Close</button>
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
  zIndex: 999,
};

const modalStyle = {
  background: "#fff",
  padding: 20,
  borderRadius: 8,
  width: "500px",
};
