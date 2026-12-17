import { UserX, Ban, CheckCircle2, X } from 'lucide-react';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';

/**
 * Confirmation modal for activating or deactivating an employee account 
 */
export default function DeactivateEmployeeModal({
  isOpen,
  employee,
  onClose,
  onConfirm,
}) {
  if (!isOpen || !employee) return null;

  const isDeactivating = employee.status === 'Active';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="employee-status-modal-title"
    >
      <div className="w-full max-w-[440px] rounded-[12px] border border-divider bg-white p-6 shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] ${
                isDeactivating
                  ? 'bg-danger-light text-danger'
                  : 'bg-[#DCFCE7] text-[#15803D]'
              }`}
            >
              {isDeactivating ? (
                <UserX className="h-5 w-5" />
              ) : (
                <CheckCircle2 className="h-5 w-5" />
              )}
            </span>
            <div>
              <h3
                id="employee-status-modal-title"
                className="text-[16px] font-semibold text-slate-900"
              >
                {isDeactivating
                  ? 'Deactivate Employee Account'
                  : 'Activate Employee Account'}
              </h3>
              <p className="mt-0.5 text-[13px] text-muted">
                {isDeactivating
                  ? "Are you sure you want to deactivate this employee's access to DineFlow?"
                  : 'Restore login access and role-based permissions for this employee?'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-[6px] p-1 text-muted hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Employee Summary Card */}
        <div className="mt-4 flex items-center justify-between gap-3 rounded-[10px] border border-divider bg-slate-50/70 p-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-light text-[12px] font-semibold text-primary">
              {employee.initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-slate-900">
                {employee.name} • {employee.id}
              </p>
              <div className="mt-1">
                <StatusBadge
                  label={employee.role}
                  variant="info"
                  showDot={false}
                />
              </div>
            </div>
          </div>
          <StatusBadge
            label={employee.status}
            variant={employee.status === 'Active' ? 'success' : 'error'}
          />
        </div>

        {/* Impact Note */}
        <p className="mt-4 text-[12px] leading-relaxed text-muted">
          {isDeactivating
            ? 'Deactivating this account immediately revokes login access while preserving historical attendance, order, and audit records in MySQL.'
            : 'Activating this account immediately restores login access according to the employee’s assigned RBAC role.'}
        </p>

        {/* Footer Actions */}
        <div className="mt-5 flex items-center justify-end gap-2.5">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant={isDeactivating ? 'danger' : 'primary'}
            icon={isDeactivating ? <Ban /> : <CheckCircle2 />}
            onClick={() => onConfirm(employee)}
          >
            {isDeactivating ? 'Deactivate Account' : 'Activate Account'}
          </Button>
        </div>
      </div>
    </div>
  );
}