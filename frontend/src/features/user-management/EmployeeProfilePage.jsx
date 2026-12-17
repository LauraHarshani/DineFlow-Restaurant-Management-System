import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, UserX, CheckCircle2 } from 'lucide-react';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import Table from '../../components/common/Table';
import DeactivateEmployeeModal from './DeactivateEmployeeModal';
import { EMPLOYEE_AUDIT_LOGS, INITIAL_EMPLOYEES } from './employeeMockData';

export default function EmployeeProfilePage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const initialEmp =
    location.state?.employee ||
    INITIAL_EMPLOYEES.find((item) => item.id === id) ||
    INITIAL_EMPLOYEES[0];

  const [employee, setEmployee] = useState(initialEmp);
  const [modalOpen, setModalOpen] = useState(false);

  const handleConfirmStatusToggle = (targetEmp) => {
    const nextStatus = targetEmp.status === 'Active' ? 'Inactive' : 'Active';
    setEmployee((prev) => ({
      ...prev,
      status: nextStatus,
      shift: nextStatus === 'Inactive' ? 'Unassigned' : prev.shift,
    }));
    setModalOpen(false);
  };

  const auditColumns = [
    {
      key: 'timestamp',
      label: 'Timestamp',
      render: (row) => <span className="text-muted">{row.timestamp}</span>,
    },
    {
      key: 'action',
      label: 'Activity / Action',
      render: (row) => (
        <span className="font-medium text-slate-900">{row.action}</span>
      ),
    },
    {
      key: 'module',
      label: 'Module',
    },
    {
      key: 'status',
      label: 'Status',
      align: 'right',
      render: (row) => (
        <StatusBadge
          label={row.status}
          variant={row.variant}
          showDot={false}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Profile Header Card */}
      <div className="flex flex-col justify-between gap-4 rounded-[10px] border border-divider bg-white p-6 lg:flex-row lg:items-center">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-light text-[18px] font-semibold text-primary">
            {employee.initials}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[20px] font-semibold text-slate-900">
                {employee.name}
              </h2>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[12px] font-medium text-muted">
                {employee.id}
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <StatusBadge
                label={employee.role}
                variant="info"
                showDot={false}
              />
              <StatusBadge
                label={employee.status}
                variant={employee.status === 'Active' ? 'success' : 'error'}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="secondary"
            icon={<ArrowLeft />}
            onClick={() => navigate('/employees')}
          >
            Back
          </Button>
          <Button
            type="button"
            variant="primary"
            icon={<Pencil />}
            onClick={() =>
              navigate(`/employees/${employee.id}/edit`, {
                state: { employee },
              })
            }
          >
            Edit Profile
          </Button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className={`inline-flex h-10 items-center gap-2 rounded-[6px] border px-4 text-[13px] font-medium transition-colors ${
              employee.status === 'Active'
                ? 'border-[#FECACA] bg-white text-danger hover:bg-danger-light'
                : 'border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D] hover:bg-[#BBF7D0]'
            }`}
          >
            {employee.status === 'Active' ? (
              <>
                <UserX className="h-4 w-4" />
                <span>Deactivate Account</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>Activate Account</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Middle 2-Column Details & Performance Snapshot */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left: Employment & Contact Details */}
        <div className="rounded-[10px] border border-divider bg-white p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-[16px] font-semibold text-slate-900">
              Employment &amp; Contact Details
            </h3>
            <span className="text-[12px] text-muted">Staff Record</span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-[12px] text-muted">Email Address</p>
              <p className="mt-0.5 text-[14px] font-medium text-slate-900">
                {employee.email}
              </p>
            </div>
            <div>
              <p className="text-[12px] text-muted">Phone Number</p>
              <p className="mt-0.5 text-[14px] font-medium text-slate-900">
                {employee.phone}
              </p>
            </div>
            <div>
              <p className="text-[12px] text-muted">NIC Number</p>
              <p className="mt-0.5 text-[14px] font-medium text-slate-900">
                {employee.nic || 'Not provided'}
              </p>
            </div>
            <div>
              <p className="text-[12px] text-muted">Joined Date</p>
              <p className="mt-0.5 text-[14px] font-medium text-slate-900">
                {employee.joinedDate}
              </p>
            </div>
            <div>
              <p className="text-[12px] text-muted">Assigned Shift Schedule</p>
              <p className="mt-0.5 text-[14px] font-medium text-slate-900">
                {employee.shift}
              </p>
            </div>
            <div>
              <p className="text-[12px] text-muted">Emergency Contact</p>
              <p className="mt-0.5 text-[14px] font-medium text-slate-900">
                {employee.emergencyContact || 'Not provided'}
              </p>
            </div>
          </div>

          <div className="mt-5 border-t border-divider pt-4">
            <p className="text-[12px] font-medium text-muted">
              Role Permissions Summary
            </p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-body-text">
              {employee.permissionsSummary}
            </p>
          </div>
        </div>

        {/* Right: Attendance & Performance Snapshot */}
        <div className="rounded-[10px] border border-divider bg-white p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-[16px] font-semibold text-slate-900">
              Attendance &amp; Performance Snapshot
            </h3>
            <span className="text-[12px] font-medium text-primary">
              This Month
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-[8px] border border-divider bg-slate-50/70 p-4">
              <p className="text-[12px] text-muted">Days Present</p>
              <p className="mt-1.5 text-[18px] font-semibold text-slate-900">
                {employee.daysPresent}
              </p>
            </div>
            <div className="rounded-[8px] border border-divider bg-slate-50/70 p-4">
              <p className="text-[12px] text-muted">Total Working Hours</p>
              <p className="mt-1.5 text-[18px] font-semibold text-slate-900">
                {employee.workingHours}
              </p>
            </div>
            <div className="rounded-[8px] bg-[#FEF3C7] p-4">
              <p className="text-[12px] font-medium text-[#B45309]">
                Pending Leave Requests
              </p>
              <p className="mt-1.5 text-[18px] font-semibold text-[#B45309]">
                {employee.pendingLeaves}
              </p>
            </div>
            <div className="rounded-[8px] bg-[#DCFCE7] p-4">
              <p className="text-[12px] font-medium text-[#15803D]">
                Punctuality Rate
              </p>
              <p className="mt-1.5 text-[18px] font-semibold text-[#15803D]">
                {employee.punctuality}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom: Employee Activity & Audit Log */}
      <div className="rounded-[10px] border border-divider bg-white p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-[16px] font-semibold text-slate-900">
              Employee Activity &amp; Audit Log
            </h3>
            <p className="mt-0.5 text-[13px] text-muted">
              Recent clock-ins, approvals, and system actions by {employee.name}
            </p>
          </div>
          <StatusBadge label="Audit Trail" variant="info" showDot={false} />
        </div>

        <Table columns={auditColumns} data={EMPLOYEE_AUDIT_LOGS} rowKey="id" />
      </div>

      {/* Deactivate / Activate Modal */}
      <DeactivateEmployeeModal
        isOpen={modalOpen}
        employee={employee}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirmStatusToggle}
      />
    </div>
  );
}