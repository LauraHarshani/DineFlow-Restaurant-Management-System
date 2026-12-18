import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  UserCheck,
  Clock,
  CalendarClock,
  FileText,
  Plus,
  Eye,
  Pencil,
  Save,
  Check,
  X,
  CheckCircle2,
} from 'lucide-react';
import Button from '../../components/common/Button';
import SearchBar from '../../components/common/SearchBar';
import StatusBadge from '../../components/common/StatusBadge';
import Table from '../../components/common/Table';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../constants/roles';
import {
  ATTENDANCE_ROLES,
  ATTENDANCE_STATUSES,
  INITIAL_ATTENDANCE_RECORDS,
  INITIAL_LEAVE_REQUESTS,
  STAFF_OPTIONS,
  calculateWorkingHours,
  formatTime12h,
} from './attendanceMockData';

const PAGE_SIZE = 25;

export default function AttendanceManagementPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const canManageAttendance = [ROLES.ADMIN, ROLES.MANAGER, ROLES.HR].includes(
    user?.role
  );

  const initialBanner = location.state?.savedEmployee
    ? `Attendance record saved for ${location.state.savedEmployee}.`
    : location.state?.updatedRecordId
      ? `Attendance record ${location.state.updatedRecordId} updated successfully.`
      : '';

  const [bannerMessage, setBannerMessage] = useState(initialBanner);
  const [selectedDate, setSelectedDate] = useState('2026-12-07');
  const [records, setRecords] = useState(INITIAL_ATTENDANCE_RECORDS);
  const [leaveRequests, setLeaveRequests] = useState(INITIAL_LEAVE_REQUESTS);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('All Roles');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [currentPage, setCurrentPage] = useState(1);

  // Quick Record Attendance form state
  const [quickForm, setQuickForm] = useState({
    employeeId: 'EMP-022',
    date: '2026-12-07',
    checkIn: '07:00',
    checkOut: '15:00',
  });
  const [quickMessage, setQuickMessage] = useState('');

  // Submit Leave Request inline toggle state
  const [showLeaveForm, setShowLeaveForm] = useState(false);
  const [leaveForm, setLeaveForm] = useState({
    employeeId: 'EMP-022',
    startDate: '2026-12-15',
    endDate: '2026-12-16',
    reason: '',
  });

  const calculatedQuickHours = calculateWorkingHours(
    quickForm.checkIn,
    quickForm.checkOut
  );

  const pendingLeaves = leaveRequests.filter((l) => l.status === 'Pending');
  const approvedLeavesCount =
    4 + leaveRequests.filter((l) => l.status === 'Approved').length;

  const filteredRecords = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return records.filter((rec) => {
      const matchesSearch =
        !query ||
        rec.name.toLowerCase().includes(query) ||
        rec.employeeId.toLowerCase().includes(query);
      const matchesRole = roleFilter === 'All Roles' || rec.role === roleFilter;
      const matchesStatus =
        statusFilter === 'All Status' || rec.status === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [records, searchTerm, roleFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRecords = filteredRecords.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleLeaveDecision = (leaveId, decision) => {
    if (!canManageAttendance) return;
    setLeaveRequests((prev) =>
      prev.map((item) =>
        item.id === leaveId ? { ...item, status: decision } : item
      )
    );
  };

  const handleSubmitLeave = (event) => {
    event.preventDefault();
    const staff = STAFF_OPTIONS.find((s) => s.id === leaveForm.employeeId);
    if (!staff || !leaveForm.startDate || !leaveForm.reason.trim()) return;

    const formattedRange =
      leaveForm.endDate && leaveForm.endDate !== leaveForm.startDate
        ? `${leaveForm.startDate} – ${leaveForm.endDate}`
        : leaveForm.startDate;

    setLeaveRequests((prev) => [
      {
        id: `LV-${Date.now().toString().slice(-3)}`,
        employeeId: staff.id,
        name: staff.name,
        role: staff.role,
        dateRange: formattedRange,
        reason: leaveForm.reason.trim(),
        status: 'Pending',
      },
      ...prev,
    ]);
    setLeaveForm({
      employeeId: 'EMP-022',
      startDate: '2026-12-15',
      endDate: '2026-12-16',
      reason: '',
    });
    setShowLeaveForm(false);
    setBannerMessage(`Leave request submitted for ${staff.name}.`);
  };

  const handleSaveQuickAttendance = (event) => {
    event.preventDefault();
    const staff = STAFF_OPTIONS.find((s) => s.id === quickForm.employeeId);
    if (!staff) return;

    const hours = calculateWorkingHours(quickForm.checkIn, quickForm.checkOut);
    const nextStatus = quickForm.checkOut ? 'Checked Out' : 'Recorded';

    setRecords((prev) => {
      const exists = prev.some((r) => r.employeeId === staff.id);
      if (exists) {
        return prev.map((r) =>
          r.employeeId === staff.id
            ? {
                ...r,
                date: quickForm.date,
                checkIn: quickForm.checkIn,
                checkOut: quickForm.checkOut,
                workingHours: hours,
                status: nextStatus,
              }
            : r
        );
      }
      return [
        {
          recordId: `ATT-${quickForm.date.replaceAll('-', '')}-${staff.id.slice(-3)}`,
          employeeId: staff.id,
          name: staff.name,
          initials: staff.initials,
          role: staff.role,
          shift: staff.shift,
          date: quickForm.date,
          displayDate: quickForm.date,
          checkIn: quickForm.checkIn,
          checkOut: quickForm.checkOut,
          workingHours: hours,
          status: nextStatus,
          remarks: 'Logged via quick attendance entry',
        },
        ...prev,
      ];
    });
    setQuickMessage(`Attendance saved for ${staff.name} (${hours ?? 0} hrs).`);
  };

  const handleExportReport = () => {
    const headers = [
      'Employee ID',
      'Name',
      'Role',
      'Date',
      'Check-In',
      'Check-Out',
      'Working Hours',
      'Status',
    ];
    const rows = filteredRecords.map((r) => [
      r.employeeId,
      `"${r.name}"`,
      `"${r.role}"`,
      r.date,
      formatTime12h(r.checkIn),
      r.checkOut ? formatTime12h(r.checkOut) : 'Pending',
      r.workingHours !== null ? `${r.workingHours} hrs` : 'In Progress',
      r.status,
    ]);
    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dineflow-attendance-${selectedDate}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    {
      key: 'name',
      label: 'Employee',
      render: (row) => (
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-light text-[12px] font-semibold text-primary">
            {row.initials}
          </span>
          <div className="leading-tight">
            <p className="text-[13px] font-semibold text-slate-900">{row.name}</p>
            <p className="mt-0.5 text-[12px] text-muted">
              {row.employeeId} • {row.role}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'checkIn',
      label: 'Check-In Time',
      render: (row) => (
        <span className="text-body-text">{formatTime12h(row.checkIn)}</span>
      ),
    },
    {
      key: 'checkOut',
      label: 'Check-Out Time',
      render: (row) => (
        <span className={row.checkOut ? 'text-body-text' : 'text-muted'}>
          {row.status === 'Leave'
            ? '—'
            : row.checkOut
              ? formatTime12h(row.checkOut)
              : 'Pending'}
        </span>
      ),
    },
    {
      key: 'workingHours',
      label: 'Calculated Working Hours',
      render: (row) => (
        <span className="font-semibold text-slate-900">
          {row.workingHours === null
            ? 'In Progress'
            : `${row.workingHours.toFixed(1)} hrs`}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => {
        const variantMap = {
          'Checked Out': 'success',
          Recorded: 'info',
          Late: 'warning',
          Leave: 'warning',
          Absent: 'error',
        };
        return (
          <StatusBadge
            label={row.status}
            variant={variantMap[row.status] || 'neutral'}
          />
        );
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() =>
              navigate(`/attendance/staff/${row.employeeId}`, {
                state: { record: row },
              })
            }
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-divider bg-white text-body-text hover:bg-slate-50"
            title="View Staff Attendance Profile"
            aria-label={`View ${row.name} attendance`}
          >
            <Eye className="h-4 w-4" />
          </button>
          {canManageAttendance && (
            <button
              type="button"
              onClick={() =>
                navigate(`/attendance/${row.recordId}/edit`, {
                  state: { record: row },
                })
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-divider bg-white text-primary hover:bg-primary-light/40"
              title="Edit Attendance Record"
              aria-label={`Edit ${row.name} attendance`}
            >
              <Pencil className="h-4 w-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Success Notification Banner */}
      {bannerMessage && (
        <div className="flex items-center justify-between gap-3 rounded-[10px] border border-[#BBF7D0] bg-[#DCFCE7] px-4 py-3 text-[13px] font-medium text-[#15803D]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{bannerMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setBannerMessage('')}
            className="rounded p-1 hover:bg-[#BBF7D0]/60"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-[22px] font-semibold text-slate-900">
            Attendance Management
          </h2>
          <p className="mt-1 text-[13px] text-muted">
            Track employee check-in/out times, calculated working hours, leave requests, and attendance reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="h-10 rounded-[6px] border border-input-border bg-white px-3 text-[13px] text-body-text focus:border-primary focus:outline-none"
            aria-label="Select attendance date"
          />
          <Button
            type="button"
            variant="secondary"
            icon={<FileText />}
            onClick={handleExportReport}
          >
            Generate Report
          </Button>
          <Button
            type="button"
            variant="primary"
            icon={<Plus />}
            onClick={() => navigate('/attendance/record')}
          >
            Record Attendance
          </Button>
        </div>
      </div>

      {/* Row 1: 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[10px] border border-divider bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-muted">Recorded Today</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#DCFCE7] text-[#15803D]">
              <UserCheck className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <p className="text-[22px] font-semibold text-slate-900">23</p>
            <StatusBadge label="23 / 25 Staff" variant="success" />
          </div>
        </div>

        <div className="rounded-[10px] border border-divider bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-muted">
              Total Working Hours
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-light text-primary">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-[20px] font-semibold text-slate-900">
            164.5 hrs
          </p>
          <div className="mt-2">
            <StatusBadge label="Auto Calculated" variant="info" showDot={false} />
          </div>
        </div>

        <div className="rounded-[10px] border border-divider bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-muted">
              Pending Leave Requests
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#B45309]">
              <CalendarClock className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <p className="text-[22px] font-semibold text-slate-900">
              {pendingLeaves.length}
            </p>
            <StatusBadge
              label="Awaiting Review"
              variant="warning"
              showDot={false}
            />
          </div>
        </div>

        <div className="rounded-[10px] border border-divider bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-muted">
              Approved Leaves / Reports
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-body-text">
              <FileText className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-[20px] font-semibold text-slate-900">
            {approvedLeavesCount} / Ready
          </p>
          <div className="mt-2">
            <StatusBadge
              label="CSV Export"
              variant="neutral"
              showDot={false}
            />
          </div>
        </div>
      </div>

      {/* Row 2: Employee Attendance Records Table */}
      <div className="rounded-[10px] border border-divider bg-white p-6">
        <div className="mb-4 flex flex-col justify-between gap-3">
          <div>
            <h3 className="text-[16px] font-semibold text-slate-900">
              Employee Attendance Records
            </h3>
            <p className="mt-0.5 text-[13px] text-muted">
              Check-in/out timestamps and calculated working hours for {selectedDate}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="min-w-[240px] flex-1">
              <SearchBar
                value={searchTerm}
                onChange={(val) => {
                  setSearchTerm(val);
                  setCurrentPage(1);
                }}
                placeholder="Search employee name or ID..."
                label="Search attendance records"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="h-10 rounded-[6px] border border-input-border bg-white px-3 text-[13px] text-body-text focus:border-primary focus:outline-none"
              aria-label="Filter by role"
            >
              <option value="All Roles">All Roles</option>
              {ATTENDANCE_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="h-10 rounded-[6px] border border-input-border bg-white px-3 text-[13px] text-body-text focus:border-primary focus:outline-none"
              aria-label="Filter by status"
            >
              <option value="All Status">All Status</option>
              {ATTENDANCE_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <Table
          columns={columns}
          data={paginatedRecords}
          rowKey="recordId"
          emptyVariant="no-results"
          emptyTitle="No matching attendance records"
          emptyDescription="Try searching with a different employee name, role, or attendance status."
        />

        <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="text-[12px] text-muted">
            Showing {paginatedRecords.length ? (safePage - 1) * PAGE_SIZE + 1 : 0} to{' '}
            {(safePage - 1) * PAGE_SIZE + paginatedRecords.length} of{' '}
            {filteredRecords.length} attendance records
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="primary"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      {/* Row 3: Leave Requests Management + Quick Record Attendance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left: Leave Requests Management */}
        <div className="rounded-[10px] border border-divider bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-[16px] font-semibold text-slate-900">
                Leave Requests Management
              </h3>
              <p className="mt-0.5 text-[13px] text-muted">
                Review pending applications or submit a new leave request
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              icon={<Plus />}
              onClick={() => setShowLeaveForm((prev) => !prev)}
            >
              Submit Leave Request
            </Button>
          </div>

          {showLeaveForm && (
            <form
              onSubmit={handleSubmitLeave}
              className="mt-4 space-y-3 rounded-[8px] border border-divider bg-slate-50/70 p-4"
            >
              <div>
                <label className="mb-1 block text-[12px] font-medium text-slate-700">
                  Employee
                </label>
                <select
                  value={leaveForm.employeeId}
                  onChange={(e) =>
                    setLeaveForm((prev) => ({
                      ...prev,
                      employeeId: e.target.value,
                    }))
                  }
                  className="h-9 w-full rounded-[6px] border border-input-border bg-white px-2.5 text-[13px] text-body-text"
                >
                  {STAFF_OPTIONS.map((staff) => (
                    <option key={staff.id} value={staff.id}>
                      {staff.name} ({staff.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-slate-700">
                    Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={leaveForm.startDate}
                    onChange={(e) =>
                      setLeaveForm((prev) => ({
                        ...prev,
                        startDate: e.target.value,
                      }))
                    }
                    className="h-9 w-full rounded-[6px] border border-input-border bg-white px-2.5 text-[13px] text-body-text"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-slate-700">
                    End Date
                  </label>
                  <input
                    type="date"
                    required
                    min={leaveForm.startDate}
                    value={leaveForm.endDate}
                    onChange={(e) =>
                      setLeaveForm((prev) => ({
                        ...prev,
                        endDate: e.target.value,
                      }))
                    }
                    className="h-9 w-full rounded-[6px] border border-input-border bg-white px-2.5 text-[13px] text-body-text"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-slate-700">
                  Reason
                </label>
                <input
                  type="text"
                  required
                  value={leaveForm.reason}
                  onChange={(e) =>
                    setLeaveForm((prev) => ({ ...prev, reason: e.target.value }))
                  }
                  placeholder="Reason for leave..."
                  className="h-9 w-full rounded-[6px] border border-input-border bg-white px-2.5 text-[13px] text-body-text"
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowLeaveForm(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Submit Request
                </Button>
              </div>
            </form>
          )}

          <div className="mt-5 divide-y divide-divider">
            {leaveRequests.map((req) => (
              <div
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="text-[13px] font-semibold text-slate-900">
                    {req.name} • {req.role}
                  </p>
                  <p className="mt-0.5 text-[12px] text-muted">
                    {req.dateRange} • {req.reason}
                  </p>
                </div>

                {req.status === 'Pending' ? (
                  canManageAttendance ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleLeaveDecision(req.id, 'Approved')}
                        className="inline-flex h-8 items-center gap-1 rounded-[6px] bg-success px-3 text-[12px] font-medium text-white hover:bg-success-strong"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLeaveDecision(req.id, 'Rejected')}
                        className="inline-flex h-8 items-center gap-1 rounded-[6px] bg-danger px-3 text-[12px] font-medium text-white hover:bg-danger-strong"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  ) : (
                    <StatusBadge label="Pending Review" variant="warning" />
                  )
                ) : (
                  <StatusBadge
                    label={req.status}
                    variant={req.status === 'Approved' ? 'success' : 'error'}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right: Quick Record Attendance & Calculate Hours */}
        <form
          onSubmit={handleSaveQuickAttendance}
          className="rounded-[10px] border border-divider bg-white p-6"
        >
          <h3 className="text-[16px] font-semibold text-slate-900">
            Record Attendance &amp; Calculate Hours
          </h3>
          <p className="mt-0.5 text-[13px] text-muted">
            Log check-in/out times with automatic working-hours calculation
          </p>

          {quickMessage && (
            <div className="mt-4 rounded-[8px] border border-[#BBF7D0] bg-[#DCFCE7] px-3.5 py-2 text-[13px] font-medium text-[#15803D]">
              {quickMessage}
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Employee
              </label>
              <select
                value={quickForm.employeeId}
                onChange={(e) =>
                  setQuickForm((prev) => ({
                    ...prev,
                    employeeId: e.target.value,
                  }))
                }
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[13px] text-body-text focus:border-primary focus:outline-none"
              >
                {STAFF_OPTIONS.map((staff) => (
                  <option key={staff.id} value={staff.id}>
                    {staff.name} ({staff.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Date
              </label>
              <input
                type="date"
                value={quickForm.date}
                onChange={(e) =>
                  setQuickForm((prev) => ({ ...prev, date: e.target.value }))
                }
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[13px] text-body-text focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Check-In Time
              </label>
              <input
                type="time"
                required
                value={quickForm.checkIn}
                onChange={(e) =>
                  setQuickForm((prev) => ({ ...prev, checkIn: e.target.value }))
                }
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[13px] text-body-text focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Check-Out Time
              </label>
              <input
                type="time"
                value={quickForm.checkOut}
                onChange={(e) =>
                  setQuickForm((prev) => ({ ...prev, checkOut: e.target.value }))
                }
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[13px] text-body-text focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-[180px] flex-1">
              <p className="mb-1.5 text-[12px] font-medium text-slate-700">
                Calculated Working Hours
              </p>
              <div className="flex h-10 items-center justify-between rounded-[6px] border border-divider bg-slate-50 px-3">
                <span className="text-[14px] font-semibold text-slate-900">
                  {calculatedQuickHours !== null
                    ? `${calculatedQuickHours.toFixed(1)} hrs`
                    : 'In Progress'}
                </span>
                <StatusBadge label="Auto" variant="info" showDot={false} />
              </div>
            </div>

            <Button type="submit" variant="primary" icon={<Save />}>
              Save Attendance
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}