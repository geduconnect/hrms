import { Routes, Route, Navigate } from "react-router-dom";
import EmployeeLogin from "./pages/EmployeeLogin";
import EmployeeProtectedRoute from "./routes/EmployeeProtectedRoute";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import Layout from "./components/Layout";
import "./App.css"
import LeaveManagement from "./pages/LeaveManagement";
import PendingApprovals from "./pages/PendingApprovals";
import EmployeeAttendance from "./pages/EmployeeAttendanceView";
import ApplyLeave from "./pages/leaves/ApplyLeave";
import MyLeaves from "./pages/leaves/MyLeaves";
import EmployeeLeaveBalance from "./pages/leaves/EmployeeLeaveBalance";
import MyLeaveCalendar from "./pages/leaves/MyLeaveCalendar";
import NotificationsModal from "./pages/Notifications";
import SelfService from "./pages/SelfService";
import HolidayList2026 from "./pages/HolidayList2026";
import MySalary from "./pages/MySalary";
import MonthlyLeaveUsage from "./pages/leaves/MonthlyLeaveUsage";
import PayslipHistory from "./pages/PayslipHistory";
import MyPayslip from "./pages/MyPayslip";




export default function App() {
  return (
    <div>

      <Routes>
        {/* ========== PUBLIC ROUTE ========== */}
        <Route path="/login" element={<EmployeeLogin />} />

        {/* ========== PROTECTED LAYOUT ========== */}

        <Route element={<Layout />}>
          <Route
            path="/dashboard"
            element={
              <EmployeeProtectedRoute>
                <EmployeeDashboard />
              </EmployeeProtectedRoute>
            }
          />
          <Route
            path="/employee/apply-leave"
            element={
              <EmployeeProtectedRoute>
                <ApplyLeave />
              </EmployeeProtectedRoute>
            }
          />
          <Route
            path="/employee/my-leaves"
            element={
              <EmployeeProtectedRoute>
                <MyLeaves />
              </EmployeeProtectedRoute>
            }
          />

          <Route
            path="/dashboard/leaves"
            element={
              <EmployeeProtectedRoute>
                <LeaveManagement />
              </EmployeeProtectedRoute>
            }
          />
          <Route
            path="/employee/leave-balance"
            element={
              <EmployeeProtectedRoute>
                <EmployeeLeaveBalance />
              </EmployeeProtectedRoute>
            }
          />
          <Route
            path="/employee/leave-calendar"
            element={
              <EmployeeProtectedRoute>
                <MyLeaveCalendar />
              </EmployeeProtectedRoute>
            }
          />
          <Route
            path="/employee/leaves-usage"
            element={
              <EmployeeProtectedRoute>
                <MonthlyLeaveUsage />
              </EmployeeProtectedRoute>
            }
          />
          <Route
            path="/dashboard/leave-requests"
            element={
              <EmployeeProtectedRoute>
                <PendingApprovals />
              </EmployeeProtectedRoute>
            }
          />
          <Route
            path="/dashboard/EmployeeAttendanceView"
            element={
              <EmployeeProtectedRoute>
                <EmployeeAttendance />
              </EmployeeProtectedRoute>
            }
          />
          <Route
            path="/dashboard/HolidayList2026"
            element={
              <EmployeeProtectedRoute>
                <HolidayList2026 />
              </EmployeeProtectedRoute>
            }
          />
          <Route
            path="/dashboard/self-service"
            element={
              <EmployeeProtectedRoute>
                <SelfService />
              </EmployeeProtectedRoute>
            }
          />
          <Route
            path="/dashboard/Notifications"
            element={
              <EmployeeProtectedRoute>
                <NotificationsModal />
              </EmployeeProtectedRoute>
            }
          />
          <Route
            path="/salary/my"
            element={
              <EmployeeProtectedRoute>
                <MySalary />
              </EmployeeProtectedRoute>
            }
          />
          <Route
            path="/salary-slip"
            element={
              <EmployeeProtectedRoute>
                <MyPayslip />
              </EmployeeProtectedRoute>
            }
          />
          <Route
            path="/payslips"
            element={
              <EmployeeProtectedRoute>
                <PayslipHistory />
              </EmployeeProtectedRoute>
            }
          />
        </Route>
      </Routes>
    </div>
  );
}



