import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import ProtectedRoute from './ProtectedRoute';
import PublicLayout from '../layouts/MainLayout/PublicLayout';
import AdminLayout from '../layouts/MainLayout/AdminLayout';
import LoginPage from '../features/authentication/LoginPage';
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
              <Route
                path="/dashboard"
                element={
                  <PlaceholderPage
                    title="Admin & Manager Dashboard"
                    description="Sprint 2 KPI cards, charts, and summaries will appear here."
                  />
                }
              />
              <Route
                path="/attendance"
                element={
                  <PlaceholderPage
                    title="Attendance & Leave"
                    description="Sprint 2 attendance tracking and leave approvals."
                  />
                }
              />
              <Route
                path="/profile"
                element={
                  <PlaceholderPage
                    title="My Profile"
                    description="Update personal details and change password (FR-006 & FR-007)."
                  />
                }
              />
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
                <Route
                  path="/billing"
                  element={
                    <PlaceholderPage
                      title="Billing & Payments"
                      description="Invoices, split bills, and payments."
                    />
                  }
                />
              </Route>

              {/* Inventory & Suppliers */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.MANAGER, ROLES.INVENTORY]} />
                }
              >
                <Route
                  path="/inventory"
                  element={
                    <PlaceholderPage
                      title="Inventory & Suppliers"
                      description="Stock levels and supplier orders."
                    />
                  }
                />
              </Route>

              {/* Employees */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.MANAGER, ROLES.HR]} />
                }
              >
                <Route
                  path="/employees"
                  element={
                    <PlaceholderPage
                      title="Employees"
                      description="Sprint 2 employee management module."
                    />
                  }
                />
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
                <Route
                  path="/reports"
                  element={
                    <PlaceholderPage
                      title="Sales & Financial Reports"
                      description="Sprint 2 financial analytics and exports."
                    />
                  }
                />
              </Route>

              {/* Admin Only */}
              <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
                <Route
                  path="/settings"
                  element={
                    <PlaceholderPage
                      title="System Settings"
                      description="Restaurant and system configurations."
                    />
                  }
                />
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