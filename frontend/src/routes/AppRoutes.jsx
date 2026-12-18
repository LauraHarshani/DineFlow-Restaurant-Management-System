import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import ProtectedRoute from './ProtectedRoute';
import PublicLayout from '../layouts/MainLayout/PublicLayout';
import AdminLayout from '../layouts/MainLayout/AdminLayout';
import LoginPage from '../features/authentication/LoginPage';
import UserProfilePage from '../features/authentication/UserProfilePage';
import DashboardPage from '../features/dashboard/DashboardPage';
import EmployeeManagementPage from '../features/user-management/EmployeeManagementPage';
import AddEmployeePage from '../features/user-management/AddEmployeePage';
import EmployeeProfilePage from '../features/user-management/EmployeeProfilePage';
import EditEmployeePage from '../features/user-management/EditEmployeePage';
import AttendanceManagementPage from '../features/attendance/AttendanceManagementPage';
import RecordAttendancePage from '../features/attendance/RecordAttendancePage';
import EditAttendancePage from '../features/attendance/EditAttendancePage';
import StaffAttendanceProfilePage from '../features/attendance/StaffAttendanceProfilePage';
import SalesReportsPage from '../features/reports/SalesReportsPage';
import BillingLayoutPage from '../features/billing/BillingLayoutPage';
import InventoryLayoutPage from '../features/inventory/InventoryLayoutPage';
import { ALL_STAFF_ROLES, ROLES } from '../constants/roles';

function PlaceholderPage({ title, description }) {
  return (
    <div className="rounded-[10px] border border-divider bg-white p-6">
      <h2 className="text-[16px] font-medium text-slate-900">{title}</h2>
      <p className="mt-1 text-[14px] text-muted">{description}</p>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Customer Website Routes */}
          <Route element={<PublicLayout />}>
            <Route
              path="/"
              element={
                <PlaceholderPage
                  title="Customer Home Page"
                  description="DineFlow public landing page."
                />
              }
            />
            <Route
              path="/menu"
              element={<PlaceholderPage title="Menu" description="Browse restaurant menu items." />}
            />
            <Route
              path="/about"
              element={<PlaceholderPage title="About Us" description="Our restaurant story." />}
            />
            <Route
              path="/reservations"
              element={
                <PlaceholderPage title="Table Reservations" description="Book a table online." />
              }
            />
            <Route
              path="/contact"
              element={<PlaceholderPage title="Contact Us" description="Reach out to DineFlow." />}
            />
            <Route
              path="/reviews"
              element={
                <PlaceholderPage
                  title="Customer Reviews"
                  description="Read and submit customer ratings and feedback."
                />
              }
            />
            <Route
              path="/cart"
              element={
                <PlaceholderPage
                  title="Shopping Cart"
                  description="Review selected items and proceed to checkout."
                />
              }
            />
            <Route
              path="/qr-menu"
              element={
                <PlaceholderPage title="Scan Table QR" description="Table QR ordering interface." />
              }
            />
          </Route>

          {/* Authentication Route */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Admin & Staff Portal Routes with RBAC */}
          <Route element={<ProtectedRoute allowedRoles={ALL_STAFF_ROLES} />}>
            <Route element={<AdminLayout />}>
              {/* Accessible to all authenticated staff roles */}
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/attendance" element={<AttendanceManagementPage />} />
              <Route path="/attendance/record" element={<RecordAttendancePage />} />
              <Route path="/attendance/:id/edit" element={<EditAttendancePage />} />
              <Route path="/attendance/staff/:id" element={<StaffAttendanceProfilePage />} />
              <Route path="/profile" element={<UserProfilePage />} />
              <Route
                path="/notifications"
                element={
                  <PlaceholderPage
                    title="All Notifications"
                    description="View and manage all system alerts and notifications."
                  />
                }
              />

              {/* Orders & Tables */}
              <Route
                element={
                  <ProtectedRoute
                    allowedRoles={[ROLES.ADMIN, ROLES.MANAGER, ROLES.CASHIER, ROLES.WAITER]}
                  />
                }
              >
                <Route
                  path="/orders"
                  element={<PlaceholderPage title="Orders" description="Order management module." />}
                />
                <Route
                  path="/tables"
                  element={
                    <PlaceholderPage
                      title="Tables & Reservations"
                      description="Table status and reservations."
                    />
                  }
                />
              </Route>

              {/* Kitchen Display System */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.MANAGER, ROLES.KITCHEN]} />
                }
              >
                <Route
                  path="/kitchen"
                  element={
                    <PlaceholderPage title="Kitchen (KDS)" description="Real-time kitchen display." />
                  }
                />
              </Route>

              {/* Customers & Billing */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.MANAGER, ROLES.CASHIER]} />
                }
              >
                <Route
                  path="/customers"
                  element={
                    <PlaceholderPage title="Customers" description="Customer directory and history." />
                  }
                />
                <Route path="/billing" element={<BillingLayoutPage />} />
              </Route>

              {/* Inventory & Suppliers */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.MANAGER, ROLES.INVENTORY]} />
                }
              >
                <Route path="/inventory" element={<InventoryLayoutPage />} />
              </Route>

              {/* Employees */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.MANAGER, ROLES.HR]} />
                }
              >
                <Route path="/employees" element={<EmployeeManagementPage />} />
                <Route path="/employees/new" element={<AddEmployeePage />} />
                <Route path="/employees/:id" element={<EmployeeProfilePage />} />
                <Route path="/employees/:id/edit" element={<EditEmployeePage />} />
              </Route>

              {/* Admin & Manager Only */}
              <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.MANAGER]} />}>
                <Route
                  path="/menu-management"
                  element={
                    <PlaceholderPage
                      title="Menu & QR"
                      description="Manage menu items and table QR codes."
                    />
                  }
                />
                <Route
                  path="/promotions"
                  element={
                    <PlaceholderPage
                      title="Discounts & Loyalty"
                      description="Promotions and loyalty rewards."
                    />
                  }
                />
                <Route path="/reports" element={<SalesReportsPage />} />
              </Route>

              {/* Admin Only */}
              <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
                <Route path="/settings" element={<UserProfilePage />} />
              </Route>
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}