import { useEffect, useState } from "react";
import api from "../api";

export default function EmployeeDashboard() {
  const [balances, setBalances] = useState([]);

  useEffect(() => {
    loadBalance();
  }, []);

  const loadBalance = async () => {
    const res = await api.get("/leaves/balance/my");
    setBalances(res.data);
  };

  return (
    <div className="main">
      <h2>Welcome to Employee Dashboard</h2>

      <div className="card-grid">
        {balances.map((b) => (
          <div className="card" key={b.id}>
            <h4>{b.leave_type}</h4>
            <p style={{ fontSize: 24, fontWeight: "bold" }}>{b.balance}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
