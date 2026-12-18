import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Users,
  CheckCircle2,
  Clock,
  UserX,
  Download,
  Plus,
  Eye,
  Pencil,
  Save,
  ArrowRight,
  BarChart3,
  ShieldCheck,
  X,
} from 'lucide-react';
import Button from '../../components/common/Button';
import SearchBar from '../../components/common/SearchBar';
import StatusBadge from '../../components/common/StatusBadge';
import Table from '../../components/common/Table';
import DeactivateEmployeeModal from './DeactivateEmployeeModal';
import {
  EMPLOYEE_ROLES,
  INITIAL_EMPLOYEES,
  RECENT_STAFF_ACTIVITIES,
  SHIFT_SCHEDULES,
  getInitials,
} from './employeeMockData';

const PAGE_SIZE = 25;

export default function EmployeeManagementPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [bannerMessage, setBannerMessage] = useState(
    location.state?.createdEmployeeName
      ? `Employee account created for ${location.state.createdEmployeeName}.`
      : ''
  );
  const [employees, setEmployees] = useState(INITIAL_EMPLOYEES);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('All Roles');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [currentPage, setCurrentPage] = useState(1);

  // Selected employee for bottom quick-edit form
  const [selectedId, setSelectedId] = useState(INITIAL_EMPLOYEES[0].id);
  const [formState, setFormState] = useState({
    name: INITIAL_EMPLOYEES[0].name,
    email: INITIAL_EMPLOYEES[0].email,
    phone: INITIAL_EMPLOYEES[0].phone,
    role: INITIAL_EMPLOYEES[0].role,
    shift: INITIAL_EMPLOYEES[0].shift,
    status: INITIAL_EMPLOYEES[0].status,
  });
  const [saveMessage, setSaveMessage] = useState('');

  // Modal state for Deactivate / Activate
  const [modalEmployee, setModalEmployee] = useState(null);

  const activeCount = employees.filter((e) => e.status === 'Active').length;
  const inactiveCount = employees.length - activeCount;
  const activePercent = employees.length
    ? Math.round((activeCount / employees.length) * 100)
    : 0;
  const onRosterCount = employees.filter((e) => e.shift !== 'Unassigned').length;

  const filteredEmployees = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return employees.filter((emp) => {
      const matchesSearch =
        !query ||
        emp.name.toLowerCase().includes(query) ||
        emp.id.toLowerCase().includes(query) ||
        emp.email.toLowerCase().includes(query);
      const matchesRole = roleFilter === 'All Roles' || emp.role === roleFilter;
      const matchesStatus =
        statusFilter === 'All Status' || emp.status === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [employees, searchTerm, roleFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedEmployees = filteredEmployees.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleSelectForQuickEdit = (emp) => {
    setSelectedId(emp.id);
    setFormState({
      name: emp.name,
      email: emp.email,
      phone: emp.phone,
      role: emp.role,
      shift: emp.shift,
      status: emp.status,
    });
    setSaveMessage('');
  };

  const handleDiscardChanges = () => {
    const original = employees.find((e) => e.id === selectedId);
    if (original) handleSelectForQuickEdit(original);
  };

  const handleSaveQuickEdit = (event) => {
    event.preventDefault();
    setEmployees((prev) =>
      prev.map((emp) =>
        emp.id === selectedId
          ? {
              ...emp,
              ...formState,
              initials: getInitials(formState.name),
            }
          : emp
      )
    );
    setSaveMessage(`Saved updates for ${selectedId}.`);
  };

  const handleConfirmToggleStatus = (targetEmp) => {
    const nextStatus = targetEmp.status === 'Active' ? 'Inactive' : 'Active';
    setEmployees((prev) =>
      prev.map((emp) =>
        emp.id === targetEmp.id
          ? {
              ...emp,
              status: nextStatus,
              shift: nextStatus === 'Inactive' ? 'Unassigned' : emp.shift,
            }
          : emp
      )
    );
    if (selectedId === targetEmp.id) {
      setFormState((prev) => ({ ...prev, status: nextStatus }));
    }
    setModalEmployee(null);
  };

  const handleExportCsv = () => {
    const headers = ['Employee ID', 'Name', 'Email', 'Role', 'Shift', 'Status'];
    const rows = filteredEmployees.map((e) => [
      e.id,
      `"${e.name}"`,
      e.email,
      `"${e.role}"`,
      `"${e.shift}"`,
      e.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'dineflow-employees.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    {
      key: 'name',
      label: 'Employee',
      render: (row) => (
        <div className="flex items-center gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold ${
              row.status === 'Active'
                ? 'bg-primary-light text-primary'
                : 'bg-slate-100 text-muted'
            }`}
          >
            {row.initials}
          </span>
          <div className="leading-tight">
            <p className="text-[13px] font-semibold text-slate-900">{row.name}</p>
            <p className="mt-0.5 text-[12px] text-muted">
              {row.id} • {row.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      render: (row) => (
        <StatusBadge
          label={row.role}
          variant={row.role === 'Restaurant Manager' ? 'info' : 'neutral'}
          showDot={false}
        />
      ),
    },
    {
      key: 'shift',
      label: 'Shift / Schedule',
      render: (row) => (
        <span className={row.shift === 'Unassigned' ? 'text-muted' : 'text-body-text'}>
          {row.shift}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Account Status',
      render: (row) => (
        <StatusBadge
          label={row.status}
          variant={row.status === 'Active' ? 'success' : 'error'}
        />
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/employees/${row.id}`, { state: { employee: row } });
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-divider bg-white text-body-text hover:bg-slate-50"
            title="View Employee Profile"
            aria-label={`View ${row.name}`}
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/employees/${row.id}/edit`, { state: { employee: row } });
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-divider bg-white text-primary hover:bg-primary-light/40"
            title="Edit Employee"
            aria-label={`Edit ${row.name}`}
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setModalEmployee(row);
            }}
            className={`rounded-[6px] border px-2.5 py-1 text-[12px] font-medium transition-colors ${
              row.status === 'Active'
                ? 'border-[#FECACA] bg-white text-danger hover:bg-danger-light'
                : 'border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D] hover:bg-[#BBF7D0]'
            }`}
          >
            {row.status === 'Active' ? 'Deactivate' : 'Activate'}
          </button>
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
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-[22px] font-semibold text-slate-900">
              Employee Management
            </h2>
            <StatusBadge
              label="Admin & Manager • RBAC Control"
              variant="info"
              icon={<ShieldCheck />}
            />
          </div>
          <p className="mt-1 text-[13px] text-muted">
            Manage staff profiles, role-based access permissions, shift schedules, and account status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="secondary"
            icon={<Download />}
            onClick={handleExportCsv}
          >
            Export Staff CSV
          </Button>
          <Button
            type="button"
            variant="primary"
            icon={<Plus />}
            onClick={() => navigate('/employees/new')}
          >
            Add Employee
          </Button>
        </div>
      </div>

      {/* Row 1: 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[10px] border border-divider bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-muted">Total Employees</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-light text-primary">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <p className="text-[22px] font-semibold text-slate-900">
              {employees.length}
            </p>
            <StatusBadge label="+2 this month" variant="info" showDot={false} />
          </div>
        </div>

        <div className="rounded-[10px] border border-divider bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-muted">Active Accounts</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#DCFCE7] text-[#15803D]">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <p className="text-[22px] font-semibold text-slate-900">
              {activeCount}
            </p>
            <StatusBadge label={`${activePercent}% Active`} variant="success" />
          </div>
        </div>

        <div className="rounded-[10px] border border-divider bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-muted">Shifts Scheduled</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-light text-primary">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-[20px] font-semibold text-slate-900">
            {onRosterCount} On Roster
          </p>
          <p className="mt-1 text-[12px] text-muted">
            6 Chefs • 8 Waiters • 6 Ops
          </p>
        </div>

        <div className="rounded-[10px] border border-divider bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-muted">Inactive Accounts</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-danger-light text-danger">
              <UserX className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <p className="text-[22px] font-semibold text-slate-900">
              {inactiveCount}
            </p>
            <StatusBadge label="Deactivated" variant="error" showDot={false} />
          </div>
        </div>
      </div>

      {/* Row 2: Employee Directory Table */}
      <div className="rounded-[10px] border border-divider bg-white p-6">
        <div className="mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div>
            <h3 className="text-[16px] font-semibold text-slate-900">
              Employee Directory
            </h3>
            <p className="mt-0.5 text-[13px] text-muted">
              Role-based access accounts &amp; active shift assignments
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-full sm:w-60">
              <SearchBar
                value={searchTerm}
                onChange={(val) => {
                  setSearchTerm(val);
                  setCurrentPage(1);
                }}
                placeholder="Search name, ID, email..."
                label="Search employees"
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
              {EMPLOYEE_ROLES.map((role) => (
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
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <Table
          columns={columns}
          data={paginatedEmployees}
          rowKey="id"
          selectedRowKey={selectedId}
          onRowClick={(row) => handleSelectForQuickEdit(row)}
          emptyVariant="no-results"
          emptyTitle="No matching employees found"
          emptyDescription="Try adjusting your search query, role filter, or status filter."
        />

        {/* Pagination Footer */}
        <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="text-[12px] text-muted">
            Showing {paginatedEmployees.length ? (safePage - 1) * PAGE_SIZE + 1 : 0} to{' '}
            {(safePage - 1) * PAGE_SIZE + paginatedEmployees.length} of{' '}
            {filteredEmployees.length} employees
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

      {/* Row 3: Quick Edit Employee & Schedule + Activity & Reports */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Add / Edit Employee & Schedule */}
        <form
          onSubmit={handleSaveQuickEdit}
          className="rounded-[10px] border border-divider bg-white p-6 lg:col-span-2"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-[16px] font-semibold text-slate-900">
                Add / Edit Employee &amp; Schedule
              </h3>
              <p className="mt-0.5 text-[13px] text-muted">
                Assign RBAC role, contact details, and active shift schedule
              </p>
            </div>
            <StatusBadge
              label={`Editing ${selectedId}`}
              variant="info"
              showDot={false}
            />
          </div>

          {saveMessage && (
            <div className="mt-4 rounded-[8px] border border-[#BBF7D0] bg-[#DCFCE7] px-3.5 py-2 text-[13px] font-medium text-[#15803D]">
              {saveMessage}
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Full Name
              </label>
              <input
                type="text"
                value={formState.name}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, name: e.target.value }))
                }
                required
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Email Address
              </label>
              <input
                type="email"
                value={formState.email}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, email: e.target.value }))
                }
                required
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Phone Number
              </label>
              <input
                type="text"
                value={formState.phone}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, phone: e.target.value }))
                }
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Assigned Role (RBAC)
              </label>
              <select
                value={formState.role}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, role: e.target.value }))
                }
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
              >
                {EMPLOYEE_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Shift Schedule
              </label>
              <select
                value={formState.shift}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, shift: e.target.value }))
                }
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
              >
                {SHIFT_SCHEDULES.map((shift) => (
                  <option key={shift} value={shift}>
                    {shift}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Account Status
              </label>
              <select
                value={formState.status}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, status: e.target.value }))
                }
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-divider pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={handleDiscardChanges}
            >
              Discard Changes
            </Button>
            <Button type="submit" variant="primary" icon={<Save />}>
              Save Employee Profile
            </Button>
          </div>
        </form>

        {/* Right: Activity & Reports */}
        <div className="flex flex-col justify-between rounded-[10px] border border-divider bg-white p-6">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-semibold text-slate-900">
                Activity &amp; Reports
              </h3>
              <button
                type="button"
                onClick={() => navigate(`/employees/${selectedId}`)}
                className="text-[12px] font-medium text-primary hover:underline"
              >
                Audit Log
              </button>
            </div>

            <ul className="mt-4 space-y-4">
              {RECENT_STAFF_ACTIVITIES.map((item) => (
                <li key={item.id} className="flex items-start gap-2.5">
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.dotClass}`}
                  />
                  <div className="leading-snug">
                    <p className="text-[13px] font-medium text-slate-800">
                      {item.text}
                    </p>
                    <p className="mt-0.5 text-[12px] text-muted">{item.time}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 space-y-2.5 border-t border-divider pt-4">
            <button
              type="button"
              onClick={() => navigate(`/employees/${selectedId}`)}
              className="flex w-full items-center justify-between rounded-[8px] border border-divider px-3.5 py-2.5 text-[13px] font-medium text-slate-800 hover:bg-slate-50"
            >
              <span>View Activity Audit</span>
              <ArrowRight className="h-4 w-4 text-muted" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/reports')}
              className="flex w-full items-center justify-between rounded-[8px] border border-divider px-3.5 py-2.5 text-[13px] font-medium text-slate-800 hover:bg-slate-50"
            >
              <span>Staff Performance Report</span>
              <BarChart3 className="h-4 w-4 text-muted" />
            </button>
          </div>
        </div>
      </div>

      {/* Deactivate / Activate Confirmation Modal */}
      <DeactivateEmployeeModal
        isOpen={Boolean(modalEmployee)}
        employee={modalEmployee}
        onClose={() => setModalEmployee(null)}
        onConfirm={handleConfirmToggleStatus}
      />
    </div>
  );
}