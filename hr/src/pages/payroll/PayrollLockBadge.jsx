export default function PayrollLockBadge({ locked }) {
  return (
    <span
      style={{
        padding: "4px 10px",
        borderRadius: 6,
        fontSize: 12,
        fontWeight: 600,
        color: "#fff",
        background: locked ? "#dc2626" : "#16a34a",
      }}
    >
      {locked ? "LOCKED" : "OPEN"}
    </span>
  );
}
