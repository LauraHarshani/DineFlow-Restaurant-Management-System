export const ROUTES = {
  DASHBOARD: '/dashboard',
  ORDERS: '/orders',
  ORDER_CREATE: '/orders/create',
  ORDER_DETAILS: '/orders/:orderId',
  KITCHEN: '/kitchen',
  KITCHEN_PREP_STATUS: '/kitchen/preparation-status',
  TABLES: '/tables',
  TABLES_ADD: '/tables/add',
  RESERVATIONS: '/tables/reservations',
  RESERVATIONS_NEW: '/tables/reservations/new',
};

export const SIDEBAR_ITEMS = [
  { label: 'Dashboard', path: ROUTES.DASHBOARD, icon: 'dashboard' },
  { label: 'Orders', path: ROUTES.ORDERS, icon: 'receipt' },
  { label: 'Kitchen (KDS)', path: ROUTES.KITCHEN, icon: 'chef' },
  { label: 'Tables & Reservations', path: ROUTES.TABLES, icon: 'table' },
  { label: 'Menu & QR', path: '/menu', icon: 'qr' },
  { label: 'Customers', path: '/customers', icon: 'users' },
  { label: 'Billing & Payments', path: '/billing', icon: 'card' },
  { label: 'Inventory & Suppliers', path: '/inventory', icon: 'box' },
  { label: 'Employees', path: '/employees', icon: 'user' },
  { label: 'Attendance & Leave', path: '/attendance', icon: 'calendar' },
  { label: 'Discounts & Loyalty', path: '/discounts', icon: 'tag' },
  { label: 'Sales & Financial Reports', path: '/reports', icon: 'chart' },
  { label: 'System Settings', path: '/settings', icon: 'settings' },
];