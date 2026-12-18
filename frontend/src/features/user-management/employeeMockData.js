// Shared mock data and constants for the Employee Management module (FR-114 to FR-121)

export const EMPLOYEE_ROLES = [
  'Restaurant Manager',
  'Chef',
  'Waiter',
  'Cashier',
  'Inventory Staff',
  'HR Administrator',
];

export const SHIFT_SCHEDULES = [
  'Morning (07:00 – 15:00)',
  'Evening (15:00 – 23:00)',
  'Full Day (09:00 – 18:00)',
  'Unassigned',
];

export const INITIAL_EMPLOYEES = [
  {
    id: 'EMP-014',
    name: 'Nimali Jayawardena',
    initials: 'NJ',
    email: 'nimali.j@dineflow.lk',
    phone: '+94 77 318 4420',
    nic: '199254801122',
    emergencyContact: 'Kamal Jayawardena — +94 71 224 8810',
    username: 'nimali.j',
    role: 'Restaurant Manager',
    shift: 'Morning (07:00 – 15:00)',
    status: 'Active',
    joinedDate: '14 Mar 2024',
    daysPresent: '21 / 22 Days',
    workingHours: '168.5 hrs',
    pendingLeaves: '1 Request',
    punctuality: '97.8%',
    permissionsSummary:
      'Full operational access to Orders, Kitchen (KDS), Table & Reservation overrides, Staff Rosters, Void/Refund approvals, and Daily Sales Reports.',
  },
  {
    id: 'EMP-019',
    name: 'Roshan Silva',
    initials: 'RS',
    email: 'roshan.s@dineflow.lk',
    phone: '+94 77 451 2290',
    nic: '199412304455',
    emergencyContact: 'Mala Silva — +94 77 889 1120',
    username: 'roshan.s',
    role: 'Chef',
    shift: 'Evening (15:00 – 23:00)',
    status: 'Active',
    joinedDate: '02 Jun 2024',
    daysPresent: '20 / 22 Days',
    workingHours: '160.0 hrs',
    pendingLeaves: '0 Requests',
    punctuality: '95.4%',
    permissionsSummary:
      'Real-time access to Kitchen Display System (KDS), food preparation status updates, and urgent order prioritization.',
  },
  {
    id: 'EMP-022',
    name: 'Tharindu Fernando',
    initials: 'TF',
    email: 'tharindu.f@dineflow.lk',
    phone: '+94 71 662 9014',
    nic: '199824507788',
    emergencyContact: 'Sunil Fernando — +94 71 445 3321',
    username: 'tharindu.f',
    role: 'Waiter',
    shift: 'Morning (07:00 – 15:00)',
    status: 'Active',
    joinedDate: '19 Aug 2024',
    daysPresent: '22 / 22 Days',
    workingHours: '176.0 hrs',
    pendingLeaves: '0 Requests',
    punctuality: '99.1%',
    permissionsSummary:
      'Access to assigned Tables & Reservations, customer order creation, kitchen status tracking, and table readiness updates.',
  },
  {
    id: 'EMP-025',
    name: 'Dilani Mendis',
    initials: 'DM',
    email: 'dilani.m@dineflow.lk',
    phone: '+94 76 901 3345',
    nic: '199633109901',
    emergencyContact: 'Ruwan Mendis — +94 77 312 6670',
    username: 'dilani.m',
    role: 'Cashier',
    shift: 'Evening (15:00 – 23:00)',
    status: 'Active',
    joinedDate: '10 Nov 2024',
    daysPresent: '19 / 22 Days',
    workingHours: '152.0 hrs',
    pendingLeaves: '1 Request',
    punctuality: '96.0%',
    permissionsSummary:
      'Access to Billing & Payments, invoice generation, cash/card/digital payment processing, and authorized discounts.',
  },
  {
    id: 'EMP-011',
    name: 'Kavinda Perera',
    initials: 'KP',
    email: 'kavinda.p@dineflow.lk',
    phone: '+94 70 512 7781',
    nic: '199511803344',
    emergencyContact: 'Nilanthi Perera — +94 71 990 1123',
    username: 'kavinda.p',
    role: 'Inventory Staff',
    shift: 'Unassigned',
    status: 'Inactive',
    joinedDate: '05 Jan 2024',
    daysPresent: '14 / 22 Days',
    workingHours: '112.0 hrs',
    pendingLeaves: '0 Requests',
    punctuality: '91.2%',
    permissionsSummary:
      'Access to Inventory & Suppliers, stock level adjustments, expiry tracking, and purchase order receiving.',
  },
];

export const RECENT_STAFF_ACTIVITIES = [
  {
    id: 1,
    text: 'Nimali Jayawardena clocked in',
    time: 'Today, 06:54 AM',
    dotClass: 'bg-success',
  },
  {
    id: 2,
    text: 'Roshan Silva assigned Evening Shift',
    time: 'Yesterday, 04:15 PM',
    dotClass: 'bg-primary',
  },
  {
    id: 3,
    text: 'Kavinda Perera account deactivated',
    time: '2 days ago',
    dotClass: 'bg-danger',
  },
];

export const EMPLOYEE_AUDIT_LOGS = [
  {
    id: 1,
    timestamp: 'Today, 06:54 AM',
    action: 'Morning Shift Check-in',
    module: 'Attendance',
    status: 'On Time',
    variant: 'success',
  },
  {
    id: 2,
    timestamp: 'Today, 09:18 AM',
    action: 'Order #ORD-1042 Discount Approved',
    module: 'Orders & Billing',
    status: 'Approved',
    variant: 'info',
  },
  {
    id: 3,
    timestamp: 'Yesterday, 02:40 PM',
    action: 'Waiter Shift Roster Updated',
    module: 'Employees',
    status: 'Completed',
    variant: 'success',
  },
  {
    id: 4,
    timestamp: 'Yesterday, 03:05 PM',
    action: 'Morning Shift Check-out',
    module: 'Attendance',
    status: 'Logged',
    variant: 'neutral',
  },
];

export function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}