import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";

const OFFICE_LOCATION = {
  lat: 26.8989641,
  lng: 75.8232835,
  radius: 200
};

export default function AttendanceLocationModal({ open, onClose, record }) {
  if (!open || !record) return null;

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <h3>Employee Movement</h3>

        <MapContainer
          center={[OFFICE_LOCATION.lat, OFFICE_LOCATION.lng]}
          zoom={17}
          style={{ height: "400px", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Office Radius */}
          <Circle
            center={[OFFICE_LOCATION.lat, OFFICE_LOCATION.lng]}
            radius={OFFICE_LOCATION.radius}
            pathOptions={{ color: "green", fillOpacity: 0.1 }}
          />

          {/* Punch In */}
          {record.check_in_latitude && record.check_in_longitude && (
            <Marker position={[record.check_in_latitude, record.check_in_longitude]}>
              <Popup>🟢 Punch In</Popup>
            </Marker>
          )}

          {/* Punch Out */}
          {record.check_out_latitude && record.check_out_longitude && (
            <Marker position={[record.check_out_latitude, record.check_out_longitude]}>
              <Popup>🔴 Punch Out</Popup>
            </Marker>
          )}
        </MapContainer>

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
  zIndex: 999
};

const modalStyle = {
  background: "#fff",
  padding: 20,
  borderRadius: 8,
  width: "600px",
  maxWidth: "95%"
};
