
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'

// Billing pages
import BillingPaymentsPage from './features/billing/pages/BillingPaymentsPage'
import PaymentEntryPage from './features/billing/pages/PaymentEntryPage'
import PaymentResultPage from './features/billing/pages/PaymentResultPage'
import SplitBillingPage from './features/billing/pages/SplitBillingPage'

// Invoice and receipt pages
import InvoicesReceiptsPage from './features/billing/pages/InvoicesReceiptsPage'
import InvoiceDetailsPage from './features/billing/pages/InvoiceDetailsPage'

// Inventory pages
import InventoryManagementPage from './features/inventory/pages/InventoryManagementPage'
import InventoryItemDetailsPage from './features/inventory/pages/InventoryItemDetailsPage'
import StockAdjustmentsHistoryPage from './features/inventory/pages/StockAdjustmentsHistoryPage'
import DamagedWastedStockPage from './features/inventory/pages/DamagedWastedStockPage'
import ExpiryManagementPage from './features/inventory/pages/ExpiryManagementPage'


import SupplierManagementPage from './features/suppliers/pages/SupplierManagementPage'

import PurchaseOrdersPage from './features/purchase-orders/pages/PurchaseOrdersPage'
import CreatePurchaseOrderPage from './features/purchase-orders/pages/CreatePurchaseOrderPage'
import PurchaseOrderDetailsPage from './features/purchase-orders/pages/PurchaseOrderDetailsPage'
import StockReceivingPage from './features/stock-receiving/pages/StockReceivingPage'


// Main application routing
export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Default page */}
        <Route
          path="/"
          element={<Navigate to="/billing" replace />}
        />

        {/* Billing management */}
        <Route
          path="/billing"
          element={<BillingPaymentsPage />}
        />

        {/* Payment entry */}
        <Route
          path="/billing/payment/:orderId"
          element={<PaymentEntryPage />}
        />

        {/* Payment result */}
        <Route
          path="/billing/payment-result/:orderId/:transactionId"
          element={<PaymentResultPage />}
        />

        {/* Split billing */}
        <Route
          path="/split-billing/:orderId?"
          element={<SplitBillingPage />}
        />

        {/* Invoice and receipt management */}
        <Route
          path="/invoices"
          element={<InvoicesReceiptsPage />}
        />

        {/* Invoice details and receipt preview */}
        <Route
          path="/invoices/:orderId"
          element={<InvoiceDetailsPage />}
        />

        {/* Inventory management */}
        <Route
          path="/inventory"
          element={<InventoryManagementPage />}
        />

        {/* Stock adjustments history */}
        <Route
          path="/inventory/adjustments"
          element={<StockAdjustmentsHistoryPage />}
        />

        {/* Complete stock history */}
        <Route
          path="/inventory/history"
          element={<StockAdjustmentsHistoryPage />}
        />
        {/* Inventory item details */}
        <Route
          path="/inventory/:itemId"
          element={<InventoryItemDetailsPage />}
        />  

        {/* Damaged and wasted stock */}
        <Route
          path="/inventory/damaged-wasted"
          element={<DamagedWastedStockPage />}
        />

        <Route
          path="/inventory/damaged-waste"
          element={<DamagedWastedStockPage />}
        />

        {/* Expiry management */}
        <Route
          path="/inventory/expiry"
          element={<ExpiryManagementPage />}
        />

        {/* Supplier management */}
        <Route
          path="/suppliers"
          element={<SupplierManagementPage />}
        />


        {/* Purchase Orders */}
          <Route
            path="/purchase-orders"
            element={<PurchaseOrdersPage />}
          />

          {/* Create Purchase Order */}
          <Route
            path="/purchase-orders/new"
            element={<CreatePurchaseOrderPage />}
          />

          {/* Purchase Order Details */}
          <Route
            path="/purchase-orders/:orderId"
            element={<PurchaseOrderDetailsPage />}
          />

        {/* Stock Receiving */}
        <Route
          path="/stock-receiving"
          element={<StockReceivingPage />}
        />

        {/* Keep wildcard route LAST */}
        <Route
          path="*"
          element={<Navigate to="/billing" replace />}
        />

      </Routes>
    </BrowserRouter>
  )
}
