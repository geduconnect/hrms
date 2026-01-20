export default function PayrollAuditTimeline({ audit }) {
  if (!audit) return <p>No audit data</p>;

  return (
    <div className="audit">
      <h3>Payroll Audit</h3>

      {audit.locked_at && (
        <div className="event lock">
          🔒 Locked by <b>{audit.locked_by_name}</b>
          <div>{new Date(audit.locked_at).toLocaleString()}</div>
        </div>
      )}

      {audit.unlocked_at && (
        <div className="event unlock">
          🔓 Unlocked by <b>{audit.unlocked_by_name}</b>
          <div>{new Date(audit.unlocked_at).toLocaleString()}</div>
          <div className="reason">Reason: {audit.unlock_reason}</div>
        </div>
      )}
    </div>
  );
}
