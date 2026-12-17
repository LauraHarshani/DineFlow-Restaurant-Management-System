import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2 } from 'lucide-react';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import {
  ATTENDANCE_STATUSES,
  INITIAL_ATTENDANCE_RECORDS,
  calculateWorkingHours,
  formatTime12h,
} from './attendanceMockData';

export default function EditAttendancePage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const record =
    location.state?.record ||
    INITIAL_ATTENDANCE_RECORDS.find((r) => r.recordId === id) ||
    INITIAL_ATTENDANCE_RECORDS[1];

  const previousHours = record.workingHours ?? 7.3;
  const previousRange = `${formatTime12h(record.checkIn)} – ${formatTime12h(
    record.checkOut || '14:42'
  )}`;

  const [formData, setFormData] = useState({
    checkIn: record.checkIn || '07:24',
    checkOut: record.checkOut || '15:00',
    status: record.status === 'Checked Out' ? 'Late' : record.status,
    reason: record.remarks || 'Updated after manager verification',
  });

  const recalculatedHours =
    calculateWorkingHours(formData.checkIn, formData.checkOut) ?? 0;
  const deltaHours = Number((recalculatedHours - previousHours).toFixed(1));
  const deltaMinutes = Math.round(deltaHours * 60);

  const handleSubmit = (event) => {
    event.preventDefault();
    // Will connect to PUT /api/attendance/:id in Backend Sprint 2
    navigate('/attendance', {
      state: { updatedRecordId: record.recordId },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-[22px] font-semibold text-slate-900">
            Edit Attendance Record
          </h2>
          <p className="mt-1 text-[13px] text-muted">
            Modify recorded check-in/out times, recalculate working hours, and update attendance status.
          </p>
        </div>

        <Button
          type="button"
          variant="secondary"
          icon={<ArrowLeft />}
          onClick={() => navigate('/attendance')}
        >
          Back to Attendance
        </Button>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Attendance Record Adjustment Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-[10px] border border-divider bg-white p-6 lg:col-span-2"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-[16px] font-semibold text-slate-900">
                Attendance Record Adjustment
              </h3>
              <p className="mt-0.5 text-[13px] text-muted">
                Update timestamps or status with audit note
              </p>
            </div>
            <StatusBadge
              label={record.recordId}
              variant="info"
              showDot={false}
            />
          </div>

          {/* Employee Summary Strip */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-divider bg-slate-50/70 p-3.5">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-light text-[12px] font-semibold text-primary">
                {record.initials}
              </span>
              <div className="leading-tight">
                <p className="text-[13px] font-semibold text-slate-900">
                  {record.name} • {record.employeeId} • {record.role}
                </p>
                <p className="mt-0.5 text-[12px] text-muted">
                  Assigned Shift: {record.shift}
                </p>
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 text-[12px] font-medium text-slate-700">
              <Calendar className="h-4 w-4 text-primary" />
              <span>{record.displayDate}</span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Check-In Time
              </label>
              <input
                type="time"
                required
                value={formData.checkIn}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, checkIn: e.target.value }))
                }
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Check-Out Time
              </label>
              <input
                type="time"
                required
                value={formData.checkOut}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, checkOut: e.target.value }))
                }
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Attendance Status
              </label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, status: e.target.value }))
                }
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
              >
                {ATTENDANCE_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Reason for Adjustment / Notes
              </label>
              <input
                type="text"
                required
                value={formData.reason}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, reason: e.target.value }))
                }
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-divider pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/attendance')}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" icon={<CheckCircle2 />}>
              Update Attendance
            </Button>
          </div>
        </form>

        {/* Right: Hours Comparison & Audit Metadata */}
        <div className="rounded-[10px] border border-divider bg-white p-6">
          <div>
            <h3 className="text-[16px] font-semibold text-slate-900">
              Hours Comparison
            </h3>
            <p className="mt-0.5 text-[13px] text-muted">
              Previous vs. recalculated working hours
            </p>
            <div className="mt-2.5">
              <StatusBadge label="Auto Calculated" variant="info" showDot={false} />
            </div>
          </div>

          {/* Comparison Cards */}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-[8px] border border-divider bg-slate-50 p-3.5">
              <p className="text-[11px] font-medium text-muted">
                Previous Working Hours
              </p>
              <p className="mt-1.5 text-[20px] font-semibold text-slate-900">
                {previousHours.toFixed(1)} hrs
              </p>
              <p className="mt-1 text-[11px] text-muted">{previousRange}</p>
            </div>

            <div className="rounded-[8px] border border-[#BFDBFE] bg-[#EFF6FF] p-3.5">
              <p className="text-[11px] font-medium text-primary">
                Recalculated Hours
              </p>
              <p className="mt-1.5 text-[20px] font-semibold text-primary">
                {recalculatedHours.toFixed(1)} hrs
              </p>
              <p className="mt-1 text-[11px] text-slate-600">
                {formatTime12h(formData.checkIn)} – {formatTime12h(formData.checkOut)}
              </p>
            </div>
          </div>

          {/* Net Adjustment Delta */}
          <div className="mt-3 flex items-center justify-between rounded-[8px] border border-[#BBF7D0] bg-[#DCFCE7] px-3.5 py-2.5 text-[12px] font-semibold text-[#15803D]">
            <span>Net Adjustment Delta</span>
            <span>
              {deltaHours >= 0 ? `+${deltaHours.toFixed(1)}` : deltaHours.toFixed(1)} hrs (
              {deltaMinutes >= 0 ? `+${deltaMinutes}` : deltaMinutes} mins)
            </span>
          </div>

          {/* Audit & Timestamp Metadata */}
          <div className="mt-6">
            <h4 className="text-[13px] font-semibold text-slate-900">
              Audit &amp; Timestamp Metadata
            </h4>
            <div className="mt-3 space-y-2.5 rounded-[8px] border border-divider bg-slate-50/70 p-4 text-[12px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">Record ID</span>
                <span className="font-semibold text-slate-900">{record.recordId}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">Original Check-In Logged</span>
                <span className="font-medium text-slate-900">
                  07 Dec 2026, {formatTime12h(record.checkIn)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">Last Modified By</span>
                <span className="font-medium text-slate-900">
                  {user?.name || 'Laura Harshani'} ({user?.role || 'Admin'})
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">Shift Target</span>
                <span className="font-medium text-slate-900">8.0 hrs (Morning)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}