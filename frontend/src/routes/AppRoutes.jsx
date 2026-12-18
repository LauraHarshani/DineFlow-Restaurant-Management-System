import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import { CartProvider } from "../context/CartContext";
import ProtectedRoute from "./ProtectedRoute";
import PublicLayout from "../layouts/MainLayout/PublicLayout";
import AdminLayout from "../layouts/MainLayout/AdminLayout";

import LoginPage from "../features/authentication/LoginPage";
import UserProfilePage from "../features/authentication/UserProfilePage";
import DashboardPage from "../features/dashboard/DashboardPage";
import MenuManagementPage from "../features/menu/MenuManagementPage";
import CustomerManagementPage from "../features/customers/CustomerManagementPage";
import DiscountManagementPage from "../features/promotions/DiscountManagementPage";

// Customer Website
import HomePage from "../features/other-modules/customer-website/HomePage";
import CustomerMenuPage from "../features/other-modules/customer-website/CustomerMenuPage";
import CartPage from "../features/other-modules/customer-website/CartPage";
import AboutUsPage from "../features/other-modules/customer-website/AboutUsPage";
import ContactUsPage from "../features/other-modules/customer-website/ContactUsPage";
import ReviewsLoyaltyPage from "../features/other-modules/customer-website/ReviewsLoyaltyPage";
import QrMenuPage from "../features/other-modules/customer-website/QrMenuPage";

import EmployeeManagementPage from "../features/user-management/EmployeeManagementPage";
import AddEmployeePage from "../features/user-management/AddEmployeePage";
import EmployeeProfilePage from "../features/user-management/EmployeeProfilePage";
import EditEmployeePage from "../features/user-management/EditEmployeePage";

import AttendanceManagementPage from "../features/attendance/AttendanceManagementPage";
import RecordAttendancePage from "../features/attendance/RecordAttendancePage";
import EditAttendancePage from "../features/attendance/EditAttendancePage";
import StaffAttendanceProfilePage from "../features/attendance/StaffAttendanceProfilePage";

import SalesReportsPage from "../features/reports/SalesReportsPage";

// Billing
import BillingLayoutPage from "../features/billing/BillingLayoutPage";
import BillingPaymentsPage from "../features/billing/pages/BillingPaymentsPage";
import PaymentEntryPage from "../features/billing/pages/PaymentEntryPage";
import PaymentResultPage from "../features/billing/pages/PaymentResultPage";
import SplitBillingPage from "../features/billing/pages/SplitBillingPage";
import InvoicesReceiptsPage from "../features/billing/pages/InvoicesReceiptsPage";
import InvoiceDetailsPage from "../features/billing/pages/InvoiceDetailsPage";
import RefundsManagementPage from "../features/billing/pages/RefundsManagementPage";

// Inventory
import InventoryLayoutPage from "../features/inventory/InventoryLayoutPage";
import InventoryManagementPage from "../features/inventory/pages/InventoryManagementPage";
import InventoryItemDetailsPage from "../features/inventory/pages/InventoryItemDetailsPage";
import StockAdjustmentsHistoryPage from "../features/inventory/pages/StockAdjustmentsHistoryPage";
import DamagedWastedStockPage from "../features/inventory/pages/DamagedWastedStockPage";
import ExpiryManagementPage from "../features/inventory/pages/ExpiryManagementPage";

// Suppliers
import SupplierManagementPage from "../features/suppliers/pages/SupplierManagementPage";

// Purchase Orders
import PurchaseOrdersPage from "../features/purchase-orders/pages/PurchaseOrdersPage";
import CreatePurchaseOrderPage from "../features/purchase-orders/pages/CreatePurchaseOrderPage";
import PurchaseOrderDetailsPage from "../features/purchase-orders/pages/PurchaseOrderDetailsPage";

// Stock Receiving
import StockReceivingPage from "../features/stock-receiving/pages/StockReceivingPage";

// Tables & Reservations
import TableOverview from "../features/table/TableOverview";
import AddTable from "../features/table/AddTable";
import ReservationsDashboard from "../features/reservation/ReservationsDashboard";
import NewReservation from "../features/reservation/NewReservation";

// Orders
import OrdersList from "../features/orders/OrdersList";
import CreateOrder from "../features/orders/CreateOrder";
import OrderDetails from "../features/orders/OrderDetails";

// Kitchen (KDS)
import KdsBoard from "../features/kitchen/KdsBoard";
import FoodPreparationStatus from "../features/kitchen/FoodPreparationStatus";

import { ALL_STAFF_ROLES, ROLES } from "../constants/roles";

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
      <CartProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Customer Website Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/menu" element={<CustomerMenuPage />} />
              <Route path="/about" element={<AboutUsPage />} />
              <Route
                path="/reservations"
                element={
                  <PlaceholderPage
                    title="Table Reservations"
                    description="Book a table online."
                  />
                }
              />
              <Route path="/contact" element={<ContactUsPage />} />
              <Route path="/reviews" element={<ReviewsLoyaltyPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/qr-menu" element={<QrMenuPage />} />
            </Route>

            {/* Authentication */}
            <Route path="/login" element={<LoginPage />} />

            {/* Protected Admin & Staff Portal */}
            <Route element={<ProtectedRoute allowedRoles={ALL_STAFF_ROLES} />}>
              <Route element={<AdminLayout />}>
                {/* All authenticated staff */}
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route
                  path="/attendance"
                  element={<AttendanceManagementPage />}
                />
                <Route
                  path="/attendance/record"
                  element={<RecordAttendancePage />}
                />
                <Route
                  path="/attendance/:id/edit"
                  element={<EditAttendancePage />}
                />
                <Route
                  path="/attendance/staff/:id"
                  element={<StaffAttendanceProfilePage />}
                />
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

                {/* Orders & Tables & Reservations */}
                <Route
                  element={
                    <ProtectedRoute
                      allowedRoles={[
                        ROLES.ADMIN,
                        ROLES.MANAGER,
                        ROLES.CASHIER,
                        ROLES.WAITER,
                      ]}
                    />
                  }
                >
                  {/* Orders */}
                  <Route path="/orders" element={<OrdersList />} />
                  <Route path="/orders/create" element={<CreateOrder />} />
                  <Route path="/orders/:orderId" element={<OrderDetails />} />

                  {/* Tables */}
                  <Route path="/tables" element={<TableOverview />} />
                  <Route path="/tables/add" element={<AddTable />} />

                  {/* Reservations */}
                  <Route
                    path="/tables/reservations"
                    element={<ReservationsDashboard />}
                  />
                  <Route
                    path="/tables/reservations/new"
                    element={<NewReservation />}
                  />
                </Route>

                {/* Kitchen Display System */}
                <Route
                  element={
                    <ProtectedRoute
                      allowedRoles={[ROLES.ADMIN, ROLES.MANAGER, ROLES.KITCHEN]}
                    />
                  }
                >
                  <Route path="/kitchen" element={<KdsBoard />} />
                  <Route
                    path="/kitchen/preparation-status"
                    element={<FoodPreparationStatus />}
                  />
                </Route>

                {/* Customers & Billing */}
                <Route
                  element={
                    <ProtectedRoute
                      allowedRoles={[ROLES.ADMIN, ROLES.MANAGER, ROLES.CASHIER]}
                    />
                  }
                >
                  <Route
                    path="/customers"
                    element={<CustomerManagementPage />}
                  />

                  <Route path="/billing" element={<BillingLayoutPage />}>
                    <Route index element={<BillingPaymentsPage />} />
                    <Route
                      path="payment/:orderId"
                      element={<PaymentEntryPage />}
                    />
                    <Route
                      path="payment-result/:orderId/:transactionId"
                      element={<PaymentResultPage />}
                    />
                    <Route path="invoices" element={<InvoicesReceiptsPage />} />
                    <Route
                      path="invoices/:orderId"
                      element={<InvoiceDetailsPage />}
                    />
                    <Route path="split" element={<SplitBillingPage />} />
                    <Route
                      path="split/:orderId"
                      element={<SplitBillingPage />}
                    />
                    <Route path="refunds" element={<RefundsManagementPage />} />
                  </Route>
                </Route>

                {/* Inventory, Suppliers, Purchase Orders & Stock Receiving */}
                <Route
                  element={
                    <ProtectedRoute
                      allowedRoles={[
                        ROLES.ADMIN,
                        ROLES.MANAGER,
                        ROLES.INVENTORY,
                      ]}
                    />
                  }
                >
                  <Route path="/inventory" element={<InventoryLayoutPage />}>
                    <Route index element={<InventoryManagementPage />} />

                    <Route
                      path="adjustments"
                      element={<StockAdjustmentsHistoryPage />}
                    />
                    <Route
                      path="history"
                      element={<StockAdjustmentsHistoryPage />}
                    />

                    <Route
                      path="damaged-wasted"
                      element={<DamagedWastedStockPage />}
                    />
                    <Route path="expiry" element={<ExpiryManagementPage />} />

                    <Route
                      path="suppliers"
                      element={<SupplierManagementPage />}
                    />

                    <Route
                      path="purchase-orders"
                      element={<PurchaseOrdersPage />}
                    />
                    <Route
                      path="purchase-orders/new"
                      element={<CreatePurchaseOrderPage />}
                    />
                    <Route
                      path="purchase-orders/:orderId"
                      element={<PurchaseOrderDetailsPage />}
                    />

                    <Route path="receiving" element={<StockReceivingPage />} />

                    <Route
                      path=":itemId"
                      element={<InventoryItemDetailsPage />}
                    />
                  </Route>
                </Route>

                {/* Employees */}
                <Route
                  element={
                    <ProtectedRoute
                      allowedRoles={[ROLES.ADMIN, ROLES.MANAGER, ROLES.HR]}
                    />
                  }
                >
                  <Route
                    path="/employees"
                    element={<EmployeeManagementPage />}
                  />
                  <Route path="/employees/new" element={<AddEmployeePage />} />
                  <Route
                    path="/employees/:id"
                    element={<EmployeeProfilePage />}
                  />
                  <Route
                    path="/employees/:id/edit"
                    element={<EditEmployeePage />}
                  />
                </Route>

                {/* Admin & Manager Only */}
                <Route
                  element={
                    <ProtectedRoute
                      allowedRoles={[ROLES.ADMIN, ROLES.MANAGER]}
                    />
                  }
                >
                  <Route
                    path="/menu-management"
                    element={<MenuManagementPage />}
                  />
                  <Route
                    path="/promotions"
                    element={<DiscountManagementPage />}
                  />
                  <Route path="/reports" element={<SalesReportsPage />} />
                </Route>

                {/* Admin Only */}
                <Route
                  element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}
                >
                  <Route path="/settings" element={<UserProfilePage />} />
                </Route>
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
