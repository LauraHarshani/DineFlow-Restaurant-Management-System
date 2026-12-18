// Shared mock data and working-hours calculation helpers for Attendance Management (FR-122 to FR-128)

export const ATTENDANCE_ROLES = [
  'Restaurant Manager',
  'Chef',
  'Waiter',
  'Cashier',
  'Inventory Staff',
];

export const ATTENDANCE_STATUSES = [
  'Checked Out',
  'Recorded',
  'Late',
  'Leave',
  'Absent',
];

export const STAFF_OPTIONS = [
  { id: 'EMP-014', name: 'Nimali Jayawardena', initials: 'NJ', role: 'Restaurant Manager', shift: 'Morning (07:00 – 15:00)' },
  { id: 'EMP-022', name: 'Tharindu Fernando', initials: 'TF', role: 'Waiter', shift: 'Morning (07:00 – 15:00)' },
  { id: 'EMP-019', name: 'Roshan Silva', initials: 'RS', role: 'Chef', shift: 'Evening (15:00 – 23:00)' },
  { id: 'EMP-025', name: 'Dilani Mendis', initials: 'DM', role: 'Cashier', shift: 'Evening (15:00 – 23:00)' },
  { id: 'EMP-027', name: 'Kasun Bandara', initials: 'KB', role: 'Waiter', shift: 'Evening (15:00 – 23:00)' },
];

export const INITIAL_ATTENDANCE_RECORDS = [
  {
    recordId: 'ATT-2026-1207-014',
    employeeId: 'EMP-014',
    name: 'Nimali Jayawardena',
    initials: 'NJ',
    role: 'Restaurant Manager',
    shift: 'Morning (07:00 – 15:00)',
    date: '2026-12-07',
    displayDate: 'Mon, 07 Dec 2026',
    checkIn: '06:54',
    checkOut: '14:54',
    workingHours: 8.0,
    status: 'Checked Out',
    remarks: 'On-time shift completion',
  },
  {
    recordId: 'ATT-2026-1207-022',
    employeeId: 'EMP-022',
    name: 'Tharindu Fernando',
    initials: 'TF',
    role: 'Waiter',
    shift: 'Morning (07:00 – 15:00)',
    date: '2026-12-07',
    displayDate: 'Mon, 07 Dec 2026',
    checkIn: '07:24',
    checkOut: '15:00',
    workingHours: 7.6,
    status: 'Checked Out',
    remarks: 'Updated after manager verification',
  },
  {
    recordId: 'ATT-2026-1207-019',
    employeeId: 'EMP-019',
    name: 'Roshan Silva',
    initials: 'RS',
    role: 'Chef',
    shift: 'Evening (15:00 – 23:00)',
    date: '2026-12-07',
    displayDate: 'Mon, 07 Dec 2026',
    checkIn: '14:55',
    checkOut: '',
    workingHours: null,
    status: 'Recorded',
    remarks: 'Currently on evening shift',
  },
  {
    recordId: 'ATT-2026-1207-025',
    employeeId: 'EMP-025',
    name: 'Dilani Mendis',
    initials: 'DM',
    role: 'Cashier',
    shift: 'Evening (15:00 – 23:00)',
    date: '2026-12-07',
    displayDate: 'Mon, 07 Dec 2026',
    checkIn: '',
    checkOut: '',
    workingHours: 0,
    status: 'Leave',
    remarks: 'Approved family leave',
  },
  {
    recordId: 'ATT-2026-1207-027',
    employeeId: 'EMP-027',
    name: 'Kasun Bandara',
    initials: 'KB',
    role: 'Waiter',
    shift: 'Evening (15:00 – 23:00)',
    date: '2026-12-07',
    displayDate: 'Mon, 07 Dec 2026',
    checkIn: '14:58',
    checkOut: '',
    workingHours: null,
    status: 'Recorded',
    remarks: 'Evening floor duty',
  },
];

export const INITIAL_LEAVE_REQUESTS = [
  {
    id: 'LV-101',
    employeeId: 'EMP-025',
    name: 'Dilani Mendis',
    role: 'Cashier',
    dateRange: '07 Dec – 08 Dec 2026',
    reason: 'Family event',
    status: 'Pending',
  },
  {
    id: 'LV-102',
    employeeId: 'EMP-019',
    name: 'Roshan Silva',
    role: 'Chef',
    dateRange: '12 Dec 2026',
    reason: 'Medical appointment',
    status: 'Pending',
  },
];

export const STAFF_MONTHLY_HISTORY = [
  {
    id: 1,
    date: 'Mon, 07 Dec 2026',
    checkIn: '07:24 AM',
    checkOut: '03:00 PM',
    hours: '7.6 hrs',
    status: 'Late',
    remarks: 'Updated after manager verification',
  },
  {
    id: 2,
    date: 'Sun, 06 Dec 2026',
    checkIn: '06:56 AM',
    checkOut: '03:05 PM',
    hours: '8.2 hrs',
    status: 'Present',
    remarks: 'On-time shift completion',
  },
  {
    id: 3,
    date: 'Sat, 05 Dec 2026',
    checkIn: '06:58 AM',
    checkOut: '03:30 PM',
    hours: '8.5 hrs',
    status: 'Present',
    remarks: 'Weekend dinner prep overtime (+0.5h)',
  },
  {
    id: 4,
    date: 'Fri, 04 Dec 2026',
    checkIn: '—',
    checkOut: '—',
    hours: '0.0 hrs',
    status: 'On Leave',
    remarks: 'Approved Annual Leave',
  },
  {
    id: 5,
    date: 'Thu, 03 Dec 2026',
    checkIn: '07:02 AM',
    checkOut: '03:02 PM',
    hours: '8.0 hrs',
    status: 'Present',
    remarks: 'Regular shift',
  },
  {
    id: 6,
    date: 'Wed, 02 Dec 2026',
    checkIn: '—',
    checkOut: '—',
    hours: '0.0 hrs',
    status: 'Absent',
    remarks: 'Unscheduled absence',
  },
];

/**
 * Calculates working hours between HH:MM check-in and check-out strings (FR-124).
 */
export function calculateWorkingHours(checkIn, checkOut) {
  if (!checkIn || !checkOut) return null;
  const [inH, inM] = checkIn.split(':').map(Number);
  const [outH, outM] = checkOut.split(':').map(Number);
  if (Number.isNaN(inH) || Number.isNaN(outH)) return null;

  let diffMinutes = outH * 60 + outM - (inH * 60 + inM);
  if (diffMinutes < 0) diffMinutes += 24 * 60;
  return Number((diffMinutes / 60).toFixed(1));
}

/**
 * Formats 24h HH:MM string into 12h AM/PM format.
 */
export function formatTime12h(time24) {
  if (!time24) return '—';
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return time24;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${String(hour12).padStart(2, '0')}:${mStr} ${period}`;
}