import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import Layout from "./components/Layout";
import "./App.css";
import ProtectedRoute from "./components/ProtectedRoute";

/* ===== Employees ===== */
import Employees from "./pages/employees/Employees";
import AddEmployee from "./pages/employees/AddEmployee";
import EditEmployee from "./pages/employees/EditEmployee";
import ViewEmployee from "./pages/employees/ViewEmployee";

/* ===== Self Service ===== */
import SelfService from "./pages/SelfService";

/* ===== Leave Management ===== */
import ApplyLeave from "./pages/leaves/ApplyLeave";
import MyLeaves from "./pages/leaves/MyLeaves";
import PendingApprovals from "./pages/leaves/PendingApprovals";

/* ===== Payroll ===== */
import PayrollList from "./pages/payroll/PayrollList";
import SalaryStructure from "./pages/payroll/SalaryStructure";
import ProcessPayroll from "./pages/payroll/ProcessPayroll";
import Payslips from "./pages/payroll/Payslips";

/* ===== Documents ===== */
import Documents from "./pages/documents/Documents";
import HRUpload from "./pages/documents/HRUpload";
import EmployeeUpload from "./pages/documents/EmployeeUpload";
import Departments from "./pages/Departments";
import Designations from "./pages/Designations";
import MyAttendance from "./pages/attendance/MyAttendance";
import TeamAttendance from "./pages/attendance/TeamAttendance";
import AllAttendance from "./pages/attendance/AllAttendance";
import LeaveBalance from "./pages/leaves/LeaveBalance";
import LeaveApprovals from "./pages/leaves/LeaveApprovals";
import LeaveCalendar from "./pages/leaves/LeaveCalendar";
import OfferLetter from "./pages/OfferLetter";
import PendingLeaves from "./pages/leaves/PendingLeaves";
import HolidayList2026 from "./pages/HolidayList2026";
import NotificationsModal from "./pages/Notifications";
import HRLeaveBalances from "./pages/leaves/HRLeaveBalances";
import AllLeaves from "./pages/leaves/AllLeaves";
import EmployeeSalary from "./pages/salary/EmployeeSalary";
import HrSalaryView from "./pages/salary/HrSalaryView";
import HrAttendanceSalaryView from "./pages/salary/HrAttendanceSalaryView";
import HrEmployeeLeaveUsage from "./pages/leaves/HrEmployeeLeaveUsage";
import SalaryRevision from "./pages/payroll/SalaryRevision";
import PayrollLock from "./pages/payroll/PayrollLock";
import PayrollAudit from "./pages/payroll/PayrollAudit";
import PayslipHistory from "./pages/payroll/PayslipHistory";
import HrOfferLetters from "./pages/HrOfferLetters";

function App() {
  return (
    <Routes>
      {/* ========== PUBLIC ROUTE ========== */}
      <Route path="/" element={<Login />} />

      {/* ========== PROTECTED LAYOUT ========== */}
      <Route element={<Layout />}>
        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* ========== EMPLOYEES ========== */}
        <Route
          path="/employees"
          element={
            <ProtectedRoute>
              <Employees />
            </ProtectedRoute>
          }
        />

        <Route
          path="/employees/add"
          element={
            <ProtectedRoute>
              <AddEmployee />
            </ProtectedRoute>
          }
        />

        <Route
          path="/employees/:id/edit"
          element={
            <ProtectedRoute>
              <EditEmployee />
            </ProtectedRoute>
          }
        />

        <Route
          path="/employees/:id"
          element={
            <ProtectedRoute>
              <ViewEmployee />
            </ProtectedRoute>
          }
        />

        {/* ========== SELF SERVICE ========== */}
        <Route
          path="/dashboard/HolidayList2026"
          element={
            <ProtectedRoute>
              <HolidayList2026 />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/self-service"
          element={
            <ProtectedRoute>
              <SelfService />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/Notifications"
          element={
            <ProtectedRoute>
              <NotificationsModal />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hr/leaves/all"
          element={
            <ProtectedRoute>
              {/* <MainLayout> */}
              <AllLeaves />
              {/* </MainLayout> */}
            </ProtectedRoute>
          }
        />

        <Route
          path="/hr/leaves/balances"
          element={
            <ProtectedRoute>
              {/* <MainLayout> */}
              <HRLeaveBalances />
              {/* </MainLayout> */}
            </ProtectedRoute>
          }
        />
        <Route
          path="/hr/leave-approvals"
          element={
            <ProtectedRoute>
              <LeaveApprovals />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hr/pending-leaves"
          element={
            <ProtectedRoute>
              <PendingLeaves />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hr/leave-calendar"
          element={
            <ProtectedRoute>
              <LeaveCalendar />
            </ProtectedRoute>
          }
        />
        {/* ========== LEAVE MANAGEMENT ========== */}
        <Route path="/leaves/apply" element={<ApplyLeave />} />
        <Route path="/leaves/my" element={<MyLeaves />} />
        <Route path="/leaves/balance" element={<LeaveBalance />} />
        <Route path="/hr/offer-letter" element={<OfferLetter />} />
        {/* ========== PAYROLL ========== */}
        <Route
          path="/payroll"
          element={
            <ProtectedRoute roles={["HR", "ADMIN"]}>
              <PayrollList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/payroll/lock"
          element={
            <ProtectedRoute roles={["HR", "ADMIN"]}>
              <PayrollLock />
            </ProtectedRoute>
          }
        />

        <Route
          path="/salary-revision"
          element={
            <ProtectedRoute>
              <SalaryRevision />
            </ProtectedRoute>
          }
        />

        <Route
          path="/payroll/salary-structure"
          element={
            <ProtectedRoute>
              <SalaryStructure />
            </ProtectedRoute>
          }
        />

        <Route
          path="/payroll/process"
          element={
            <ProtectedRoute>
              <ProcessPayroll />
            </ProtectedRoute>
          }
        />

        <Route
          path="/payroll/payslips/:empId"
          element={
            <ProtectedRoute>
              <Payslips />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employee/payslips"
          element={
            <ProtectedRoute>
              <PayslipHistory />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hr/offer-letters"
          element={
            <ProtectedRoute>
              <HrOfferLetters />
            </ProtectedRoute>
          }
        />

        <Route
          path="/payroll/audit"
          element={
            <ProtectedRoute roles={["HR", "ADMIN"]}>
              <PayrollAudit />
            </ProtectedRoute>
          }
        />
        {/* ========== DOCUMENTS ========== */}
        <Route
          path="/documents"
          element={
            <ProtectedRoute>
              <Documents />
            </ProtectedRoute>
          }
        />

        <Route
          path="/documents/hr-upload"
          element={
            <ProtectedRoute>
              <HRUpload />
            </ProtectedRoute>
          }
        />

        <Route
          path="/documents/employee-upload"
          element={
            <ProtectedRoute>
              <EmployeeUpload />
            </ProtectedRoute>
          }
        />

        <Route
          path="/hr/salary"
          element={
            <ProtectedRoute>
              <HrSalaryView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hr/attendance/employee/:employeeId"
          element={
            <ProtectedRoute>
              <HrAttendanceSalaryView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/leaves/usage/employee/:employeeId"

          element={
            <ProtectedRoute>
              <HrEmployeeLeaveUsage />
            </ProtectedRoute>
          }
        />

        <Route path="/attendance/my" element={<ProtectedRoute><MyAttendance /></ProtectedRoute>} />
        <Route path="/hr/attendance/team" element={<ProtectedRoute><TeamAttendance /></ProtectedRoute>} />
        <Route path="/hr/attendance/all" element={<ProtectedRoute><AllAttendance /></ProtectedRoute>} />
        <Route
          path="/masters/departments"
          element={
            <ProtectedRoute>
              <Departments />
            </ProtectedRoute>
          }
        />

        <Route
          path="/masters/designations"
          element={
            <ProtectedRoute>
              <Designations />
            </ProtectedRoute>
          }
        />
      </Route>



    </Routes>

  );
}

export default App;
