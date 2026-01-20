export default function AttendanceSelfieModal({ open, onClose, record }) {
  if (!open) return null;

  const baseUrl =
    import.meta.env.VITE_API_URL || "http://localhost:8007";

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <h3>Employee Selfie</h3>

        {!record ? (
          <p>No data available</p>
        ) : (
          <div style={{ display: "flex", gap: 20 }}>
            {record.check_in_selfie ? (
              <div>
                <p>🟢 Punch In</p>
                <img
                  src={`${baseUrl}/uploads/attendance/${record.check_in_selfie}`}
                  width="200"
                  alt="Punch In"
                />
              </div>
            ) : (
              <p>🟢 No Punch-In Selfie</p>
            )}

            {record.check_out_selfie ? (
              <div>
                <p>🔴 Punch Out</p>
                <img
                  src={`${baseUrl}/uploads/attendance/${record.check_out_selfie}`}
                  width="200"
                  alt="Punch Out"
                />
              </div>
            ) : (
              <p>🔴 No Punch-Out Selfie</p>
            )}
          </div>
        )}

        <button onClick={onClose} style={{ marginTop: 15 }}>
          Close
        </button>
      </div>
    </div>
  );
}
const overlayStyle = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.4)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 9999,
};

const modalStyle = {
  background: "#fff",
  padding: 20,
  borderRadius: 8,
  width: "500px",
  maxHeight: "80vh",
  overflowY: "auto",
};
