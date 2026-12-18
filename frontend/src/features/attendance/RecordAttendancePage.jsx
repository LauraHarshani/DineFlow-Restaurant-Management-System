import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import {
  ATTENDANCE_STATUSES,
  STAFF_MONTHLY_HISTORY,
  STAFF_OPTIONS,
  calculateWorkingHours,
  formatTime12h,
} from './attendanceMockData';

const SHIFT_OPTIONS = [
  'Morning Shift (07:00 – 15:00)',
  'Evening Shift (15:00 – 23:00)',
  'Full Day (09:00 – 18:00)',
];

export default function RecordAttendancePage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    employeeId: 'EMP-022',
    date: '2026-12-07',
    shift: 'Morning Shift (07:00 – 15:00)',
    checkIn: '07:24',
    checkOut: '15:00',
    status: 'Late',
    remarks: 'Arrived 24 minutes after scheduled start; verified by floor supervisor.',
  });

  const selectedStaff =
    STAFF_OPTIONS.find((s) => s.id === formData.employeeId) || STAFF_OPTIONS[1];

  const calculatedHours = calculateWorkingHours(formData.checkIn, formData.checkOut);

  // Calculate minutes late against scheduled shift start for live preview
  const lateMinutes = (() => {
    if (!formData.checkIn) return 0;
    const [h, m] = formData.checkIn.split(':').map(Number);
    const shiftStart = formData.shift.startsWith('Evening') ? 15 * 60 : 7 * 60;
    const diff = h * 60 + m - shiftStart;
    return diff > 0 ? diff : 0;
  })();

  const handleClear = () => {
    setFormData((prev) => ({
      ...prev,
      checkIn: '',
      checkOut: '',
      status: 'Recorded',
      remarks: '',
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    // Will connect to POST /api/attendance in Backend Sprint 2
    navigate('/attendance', {
      state: { savedEmployee: selectedStaff.name },
    });
  };

  const recentEntries = STAFF_MONTHLY_HISTORY.slice(1, 4);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-[22px] font-semibold text-slate-900">
            Record Attendance
          </h2>
          <p className="mt-1 text-[13px] text-muted">
            Log employee attendance, check-in/out times, and calculated working hours.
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
        {/* Left: Attendance Entry Details Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-[10px] border border-divider bg-white p-6 lg:col-span-2"
        >
          <div>
            <h3 className="text-[16px] font-semibold text-slate-900">
              Attendance Entry Details
            </h3>
            <p className="mt-0.5 text-[13px] text-muted">
              Select staff member, shift schedule, and check-in/check-out timestamps
            </p>
          </div>

          <div className="mt-5 space-y-4 border-t border-divider pt-5">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Employee
              </label>
              <select
                value={formData.employeeId}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, employeeId: e.target.value }))
                }
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
              >
                {STAFF_OPTIONS.map((staff) => (
                  <option key={staff.id} value={staff.id}>
                    {staff.name} • {staff.id} • {staff.role}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                  Attendance Date
                </label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, date: e.target.value }))
                  }
                  className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                  Shift / Schedule Reference
                </label>
                <select
                  value={formData.shift}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, shift: e.target.value }))
                  }
                  className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
                >
                  {SHIFT_OPTIONS.map((shift) => (
                    <option key={shift} value={shift}>
                      {shift}
                    </option>
                  ))}
                </select>
              </div>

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
                  value={formData.checkOut}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, checkOut: e.target.value }))
                  }
                  className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div>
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

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Remarks / Notes
              </label>
              <textarea
                rows={3}
                value={formData.remarks}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, remarks: e.target.value }))
                }
                placeholder="Add shift verification notes or late arrival reason..."
                className="w-full rounded-[6px] border border-input-border bg-white p-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-divider pt-4">
            <Button type="button" variant="secondary" onClick={handleClear}>
              Clear / Cancel
            </Button>
            <Button type="submit" variant="primary" icon={<Save />}>
              Save Attendance Record
            </Button>
          </div>
        </form>

        {/* Right: Working Hours Calculation Preview & Recent Entries */}
        <div className="rounded-[10px] border border-divider bg-white p-6">
          <div>
            <h3 className="text-[16px] font-semibold text-slate-900">
              Working Hours Calculation Preview
            </h3>
            <p className="mt-0.5 text-[13px] text-muted">
              Live duration &amp; shift adherence summary
            </p>
            <div className="mt-2.5">
              <StatusBadge label="Auto Calculated" variant="info" showDot={false} />
            </div>
          </div>

          {/* Calculation Box */}
          <div className="mt-5 rounded-[10px] border border-[#BFDBFE] bg-[#EFF6FF] p-4">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-slate-700">
                Calculated Working Hours
              </span>
              <span className="text-[22px] font-semibold text-primary">
                {calculatedHours !== null ? `${calculatedHours.toFixed(1)} hrs` : '—'}
              </span>
            </div>

            <div className="mt-4 space-y-2 border-t border-[#BFDBFE] pt-3 text-[12px]">
              <div className="flex items-center justify-between">
                <span className="text-muted">Duration Breakdown</span>
                <span className="font-medium text-slate-900">
                  {formatTime12h(formData.checkIn)} → {formatTime12h(formData.checkOut)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Scheduled Shift</span>
                <span className="font-medium text-slate-900">
                  07:00 AM – 03:00 PM (8.0 hrs)
                </span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-muted">Shift Adherence</span>
                {lateMinutes > 0 ? (
                  <StatusBadge
                    label={`+${lateMinutes}m Late Arrival`}
                    variant="warning"
                  />
                ) : (
                  <StatusBadge label="On Time" variant="success" />
                )}
              </div>
            </div>
          </div>

          {/* Recent Entries */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <h4 className="text-[13px] font-semibold text-slate-900">
                Recent Entries — {selectedStaff.name}
              </h4>
              <span className="text-[11px] text-muted">Last 3 Days</span>
            </div>

            <div className="mt-3 space-y-2.5">
              {recentEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-2 rounded-[8px] border border-divider bg-slate-50/70 p-3"
                >
                  <div>
                    <p className="text-[12px] font-semibold text-slate-900">
                      {entry.date}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      {entry.checkIn !== '—'
                        ? `${entry.checkIn} – ${entry.checkOut} • ${entry.hours}`
                        : `${entry.remarks} • ${entry.hours}`}
                    </p>
                  </div>
                  <StatusBadge
                    label={entry.status}
                    variant={
                      entry.status === 'Present'
                        ? 'success'
                        : entry.status === 'On Leave'
                          ? 'info'
                          : 'warning'
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}