// src/constants/roles.js
export const ROLES = {
  ADMIN: 'ADMIN',        // Restaurant Owner / Super Admin (existing AppRoutes uses this)
  OWNER: 'ADMIN',        // alias
  MANAGER: 'MANAGER',
  CASHIER: 'CASHIER',
  WAITER: 'WAITER',
  KITCHEN: 'KITCHEN',
  INVENTORY: 'INVENTORY',
  HR: 'HR',
  CUSTOMER: 'CUSTOMER',
};

export const ALL_STAFF_ROLES = [
  ROLES.ADMIN,
  ROLES.MANAGER,
  ROLES.CASHIER,
  ROLES.WAITER,
  ROLES.KITCHEN,
  ROLES.INVENTORY,
  ROLES.HR,
];

export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Super Admin / Owner',
  [ROLES.MANAGER]: 'Restaurant Manager',
  [ROLES.CASHIER]: 'Cashier',
  [ROLES.WAITER]: 'Waiter',
  [ROLES.KITCHEN]: 'Kitchen Staff / Chef',
  [ROLES.INVENTORY]: 'Inventory Staff',
  [ROLES.HR]: 'HR / Employee Admin',
  [ROLES.CUSTOMER]: 'Customer',
};

export const PERMISSIONS = {
  DASHBOARD_VIEW: 'dashboard.view',
  TABLES_VIEW: 'tables.view',
  TABLES_MANAGE: 'tables.manage',
  TABLES_COMBINE: 'tables.combine',
  RESERVATIONS_VIEW: 'reservations.view',
  RESERVATIONS_MANAGE: 'reservations.manage',
  ORDERS_VIEW: 'orders.view',
  ORDERS_CREATE: 'orders.create',
  ORDERS_ADD_ITEMS: 'orders.add_items',
  ORDERS_UPDATE: 'orders.update',
  ORDERS_CANCEL: 'orders.cancel',
  ORDERS_SERVE: 'orders.serve',
  KITCHEN_VIEW: 'kitchen.view',
  KITCHEN_UPDATE: 'kitchen.update',
  BILLING_VIEW: 'billing.view',
  REPORTS_VIEW: 'reports.view',
};

const ADMIN_PERMS = Object.values(PERMISSIONS);

export const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: ADMIN_PERMS,
  [ROLES.MANAGER]: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.TABLES_VIEW,
    PERMISSIONS.TABLES_MANAGE,
    PERMISSIONS.TABLES_COMBINE,
    PERMISSIONS.RESERVATIONS_VIEW,
    PERMISSIONS.RESERVATIONS_MANAGE,
    PERMISSIONS.ORDERS_VIEW,
    PERMISSIONS.ORDERS_CREATE,
    PERMISSIONS.ORDERS_ADD_ITEMS,
    PERMISSIONS.ORDERS_UPDATE,
    PERMISSIONS.ORDERS_CANCEL,
    PERMISSIONS.ORDERS_SERVE,
    PERMISSIONS.KITCHEN_VIEW,
    PERMISSIONS.BILLING_VIEW,
    PERMISSIONS.REPORTS_VIEW,
  ],
  [ROLES.CASHIER]: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.TABLES_VIEW,
    PERMISSIONS.RESERVATIONS_VIEW,
    PERMISSIONS.ORDERS_VIEW,
    PERMISSIONS.ORDERS_CREATE,
    PERMISSIONS.ORDERS_UPDATE,
    PERMISSIONS.ORDERS_CANCEL,
    PERMISSIONS.ORDERS_SERVE,
    PERMISSIONS.BILLING_VIEW,
  ],
  [ROLES.WAITER]: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.TABLES_VIEW,
    PERMISSIONS.RESERVATIONS_VIEW,
    PERMISSIONS.ORDERS_VIEW,
    PERMISSIONS.ORDERS_CREATE,
    PERMISSIONS.ORDERS_ADD_ITEMS,
    PERMISSIONS.ORDERS_UPDATE,
    PERMISSIONS.ORDERS_SERVE,
  ],
  [ROLES.KITCHEN]: [
    PERMISSIONS.KITCHEN_VIEW,
    PERMISSIONS.KITCHEN_UPDATE,
    PERMISSIONS.ORDERS_VIEW,
  ],
  [ROLES.INVENTORY]: [],
  [ROLES.HR]: [],
  [ROLES.CUSTOMER]: [],
};

export const normalizeRole = (role) => {
  if (!role) return '';
  const upper = String(role).toUpperCase();
  if (upper === 'OWNER' || upper === 'SUPER_ADMIN') return ROLES.ADMIN;
  return upper;
};

export const hasPermission = (role, permission) => {
  const normalized = normalizeRole(role);
  if (!normalized) return false;
  const perms = ROLE_PERMISSIONS[normalized] || [];
  return perms.includes(permission);
};