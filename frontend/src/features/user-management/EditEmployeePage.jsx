import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Info } from 'lucide-react';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import {
  EMPLOYEE_ROLES,
  INITIAL_EMPLOYEES,
  SHIFT_SCHEDULES,
  getInitials,
} from './employeeMockData';

export default function EditEmployeePage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const employee =
    location.state?.employee ||
    INITIAL_EMPLOYEES.find((item) => item.id === id) ||
    INITIAL_EMPLOYEES[0];

  const [formData, setFormData] = useState({
    name: employee.name,
    email: employee.email,
    phone: employee.phone,
    nic: employee.nic || '',
    emergencyContact: employee.emergencyContact || '',
    role: employee.role,
    shift: employee.shift,
    status: employee.status,
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    const updatedEmployee = {
      ...employee,
      ...formData,
      initials: getInitials(formData.name),
    };
    navigate(`/employees/${employee.id}`, {
      state: { employee: updatedEmployee },
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Top Profile Header */}
      <div className="flex flex-col justify-between gap-4 rounded-[10px] border border-divider bg-white p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-light text-[16px] font-semibold text-primary">
            {getInitials(formData.name)}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[18px] font-semibold text-slate-900">
                {formData.name}
              </h2>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[12px] font-medium text-muted">
                {employee.id}
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <StatusBadge label={formData.role} variant="info" showDot={false} />
              <StatusBadge
                label={formData.status}
                variant={formData.status === 'Active' ? 'success' : 'error'}
              />
            </div>
          </div>
        </div>

        <Button
          type="button"
          variant="secondary"
          icon={<ArrowLeft />}
          onClick={() => navigate('/employees')}
        >
          Back to Employees
        </Button>
      </div>

      {/* Middle 2-Column Form */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left: Personal & Employment Details */}
        <div className="rounded-[10px] border border-divider bg-white p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-[16px] font-semibold text-slate-900">
              Personal &amp; Employment Details
            </h3>
            <span className="text-[12px] text-muted">Contact Info</span>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Full Name
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Email Address
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, email: e.target.value }))
                }
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                  NIC Number
                </label>
                <input
                  type="text"
                  value={formData.nic}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, nic: e.target.value }))
                  }
                  placeholder="e.g., 199624801924"
                  className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Emergency Contact
              </label>
              <input
                type="text"
                value={formData.emergencyContact}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    emergencyContact: e.target.value,
                  }))
                }
                placeholder="Contact name & phone"
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-divider pt-4">
              <div>
                <p className="text-[12px] text-muted">Employee ID</p>
                <span className="mt-1 inline-block rounded bg-slate-100 px-2 py-0.5 text-[13px] font-medium text-slate-800">
                  {employee.id}
                </span>
              </div>
              <div>
                <p className="text-[12px] text-muted">Joined Date</p>
                <p className="mt-1 text-[13px] font-medium text-slate-900">
                  {employee.joinedDate}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Role, Schedule & Account Status */}
        <div className="rounded-[10px] border border-divider bg-white p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-[16px] font-semibold text-slate-900">
              Role, Schedule &amp; Account Status
            </h3>
            <span className="text-[12px] font-medium text-primary">
              RBAC Access
            </span>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Assigned Role (RBAC)
              </label>
              <select
                value={formData.role}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, role: e.target.value }))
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
                Shift / Working Schedule
              </label>
              <select
                value={formData.shift}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, shift: e.target.value }))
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
                value={formData.status}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, status: e.target.value }))
                }
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div className="flex items-start gap-2.5 rounded-[8px] border border-[#BFDBFE] bg-primary-light/50 p-3.5 text-[12px] leading-relaxed text-[#1D4ED8]">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                Role and schedule changes update permissions immediately and are
                logged in the audit trail.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="flex items-center justify-end gap-2.5 rounded-[10px] border border-divider bg-white p-4">
        <Button
          type="button"
          variant="secondary"
          onClick={() => navigate('/employees')}
        >
          Cancel
        </Button>
        <Button type="submit" variant="primary" icon={<Save />}>
          Save Changes
        </Button>
      </div>
    </form>
  );
}