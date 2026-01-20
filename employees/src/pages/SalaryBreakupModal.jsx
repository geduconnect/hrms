export default function SalaryBreakupModal({ data, onClose }) {
  if (!data) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h3>Salary Breakup</h3>

        <h4>Earnings</h4>
        {Object.entries(data.earnings).map(([k, v]) => (
          <p key={k}>{k.toUpperCase()}: ₹{v}</p>
        ))}

        <h4>Deductions</h4>
        {Object.entries(data.deductions).map(([k, v]) => (
          <p key={k}>{k.toUpperCase()}: ₹{v}</p>
        ))}

        <hr />
        <p><b>Gross:</b> ₹{data.gross}</p>
        <p><b>Total Deductions:</b> ₹{data.total_deductions}</p>
        <p><b>Net Pay:</b> ₹{data.net}</p>

        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
