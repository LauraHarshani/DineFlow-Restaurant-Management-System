import { LogOut } from 'lucide-react';
import Button from '../../components/common/Button';

export default function LogoutConfirmModal({ isOpen, onClose, onConfirm, user }) {
  if (!isOpen) return null;

  const displayName = user?.name || 'Staff User';
  const displayEmail = user?.email || 'staff@dineflow.lk';
  const displayRole = user?.role || 'Staff';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 px-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-modal-title"
    >
      <div className="w-full max-w-[440px] rounded-[10px] border border-divider bg-white p-6 shadow-xl">
        {/* Header with danger icon */}
        <div className="flex items-start gap-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-[#DC2626]">
            <LogOut className="h-5 w-5" />
          </span>
          <div>
            <h2 id="logout-modal-title" className="text-[16px] font-semibold text-slate-900">
              Confirm Logout
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-muted">
              Are you sure you want to sign out of your current DineFlow session?
            </p>
          </div>
        </div>

        {/* Active User Session Card */}
        <div className="mt-5 flex items-center justify-between gap-3 rounded-[8px] border border-divider bg-slate-50 px-3.5 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-white">
              {initials || 'DF'}
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[13px] font-semibold text-slate-900">{displayName}</p>
              <p className="truncate text-[12px] text-muted">{displayEmail}</p>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-primary-light px-2.5 py-1 text-[11px] font-medium text-primary">
            {displayRole}
          </span>
        </div>

        {/* Session warning note */}
        <p className="mt-4 text-[12px] leading-relaxed text-muted">
          Any unsaved changes in open forms or draft orders will not be saved once your active JWT
          session ends.
        </p>

        {/* Action buttons */}
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" variant="danger" icon={<LogOut />} onClick={onConfirm}>
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
}