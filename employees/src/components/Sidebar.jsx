import { NavLink } from "react-router-dom";

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <h2>HRMS</h2>

      <NavLink
        to="/dashboard"
        className={({ isActive }) =>
          isActive ? "nav-btn active" : "nav-btn"
        }
      >
        Dashboard
      </NavLink>

      <NavLink
        to="/dashboard/self-service"
        className={({ isActive }) =>
          isActive ? "nav-btn active" : "nav-btn"
        }
      >
        Self Service
      </NavLink>

      <NavLink to="/employee/apply-leave" className={({ isActive }) =>
        isActive ? "nav-btn active" : "nav-btn"
      }
      >📝 Apply Leave</NavLink>
      <NavLink to="/employee/my-leaves" className={({ isActive }) =>
        isActive ? "nav-btn active" : "nav-btn"
      }>📋 My Leaves</NavLink>
      <NavLink to="/employee/leave-balance" className={({ isActive }) =>
        isActive ? "nav-btn active" : "nav-btn"
      }> Leave  Balance</NavLink>

      <NavLink to="/employee/leave-calendar" className={({ isActive }) =>
        isActive ? "nav-btn active" : "nav-btn"
      }>📅 My Leave Calendar</NavLink>
      <NavLink to="/employee/leaves-usage" className={({ isActive }) =>
        isActive ? "nav-btn active" : "nav-btn"
      }>📅 Monthly Leave Usage</NavLink>

      <NavLink to="/salary/my" className={({ isActive }) =>
        isActive ? "nav-btn active" : "nav-btn"
      }>📅 My Salary</NavLink>
      <NavLink to="/salary-slip" className={({ isActive }) =>
        isActive ? "nav-btn active" : "nav-btn"
      }>
        📄 My Salary Slip
      </NavLink>
      <NavLink to="/payslips" className={({ isActive }) =>
        isActive ? "nav-btn active" : "nav-btn"
      }>📅 My Pay Slips</NavLink>



      <div className="nav-section">Attendance</div>

      <NavLink to="/dashboard/EmployeeAttendanceView" className={({ isActive }) =>
        isActive ? "nav-btn active" : "nav-btn"
      }>
        🟢 My Attendance
      </NavLink>






      <NavLink to="/dashboard/HolidayList2026" className={({ isActive }) =>
        isActive ? "nav-btn active" : "nav-btn"
      }>
        🟢 Holiday List
      </NavLink>

      <NavLink
        to="/payroll"
        className={({ isActive }) =>
          isActive ? "nav-btn active" : "nav-btn"
        }
      >
        Payroll
      </NavLink>

      <NavLink
        to="/documents"
        className={({ isActive }) =>
          isActive ? "nav-btn active" : "nav-btn"
        }
      >
        Documents
      </NavLink>

      <NavLink
        to="/settings"
        className={({ isActive }) =>
          isActive ? "nav-btn active" : "nav-btn"
        }
      >
        Settings
      </NavLink>
    </aside>
  );
}
