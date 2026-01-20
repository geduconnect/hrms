import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
  const { user } = useAuth();

  if (!user) return null;

  const isHR = ["HR", "ADMIN"].includes(user.role);
  const isAdmin = user.role === "ADMIN";
  const isEmployee = user.role === "EMPLOYEE";

  const navClass = ({ isActive }) =>
    isActive ? "nav-btn active" : "nav-btn";

  return (
    <aside className="sidebar">
      <h2>HRMS</h2>

      {/* ================= DASHBOARD ================= */}
      <NavLink to="/dashboard" className={navClass}>
        Dashboard
      </NavLink>

      {isHR && (
        <NavLink to="/employees" className={navClass}>
          Employees
        </NavLink>
      )}


      {/* ================= LEAVES ================= */}
      {isHR && (
        <>
          <NavLink to="/hr/leaves/all" className={navClass}>
            📄 All Leaves
          </NavLink>

          <NavLink to="/hr/leave-calendar" className={navClass}>
            📅 Leave Calendar
          </NavLink>

          <NavLink to="/hr/leave-approvals" className={navClass}>
            📄 Leave Requests
          </NavLink>

          <NavLink to="/hr/leaves/balances" className={navClass}>
            ✅ Leave Balances
          </NavLink>
        </>
      )}

      {/* ================= ATTENDANCE ================= */}
      <div className="nav-section">Attendance</div>

      {isHR && (
        <NavLink to="/hr/attendance/all" className={navClass}>
          🗂 All Attendance
        </NavLink>
      )}

      <NavLink to="/dashboard/HolidayList2026" className={navClass}>
        🟢 Holiday List
      </NavLink>

      {/* ================= HR DOCUMENTS ================= */}
      {isHR && (
        <>
          <NavLink to="/hr/offer-letter" className={navClass}>
            📄 Offer Letter
          </NavLink>
          <NavLink to="/hr/offer-letters" className={navClass}>
            📄 Offer Letters
          </NavLink>

          <NavLink to="/hr/salary" className={navClass}>
            📄 Employee Salary
          </NavLink>
        </>
      )}

      {/* ================= PAYROLL ================= */}
      {isHR && (
        <>
          <div className="nav-section">Payroll</div>

          <NavLink to="/payroll" className={navClass}>
            💰 Payroll List
          </NavLink>

          <NavLink to="/payroll/process" className={navClass}>
            ⚙️ Process Payroll
          </NavLink>

          <NavLink to="/payroll/lock" className={navClass}>
            🔒 Lock Payroll
          </NavLink>

          <NavLink to="/payroll/audit" className={navClass}>
            🧾 Payroll Audit
          </NavLink>

          <NavLink to="/payroll/payslips" className={navClass}>
            📄 Employee Payslips
          </NavLink>
        </>
      )}

      {isAdmin && (
        <NavLink to="/payroll/unlock" className={navClass}>
          🔓 Unlock Payroll
        </NavLink>
      )}

      {/* ================= EMPLOYEE ================= */}
      {isEmployee && (
        <>
          <div className="nav-section">My Payroll</div>

          <NavLink to="/employee/payslips" className={navClass}>
            📄 My Payslips
          </NavLink>
        </>
      )}

      {/* ================= MASTERS ================= */}
      {isHR && (
        <>
          <div className="nav-section">Masters</div>

          <NavLink to="/masters/departments" className={navClass}>
            🏢 Departments
          </NavLink>

          <NavLink to="/masters/designations" className={navClass}>
            🏷 Designations
          </NavLink>
        </>
      )}

      {/* ================= DOCUMENTS ================= */}
      <NavLink to="/documents" className={navClass}>
        Documents
      </NavLink>

      <NavLink to="/settings" className={navClass}>
        Settings
      </NavLink>
    </aside>
  );
}
