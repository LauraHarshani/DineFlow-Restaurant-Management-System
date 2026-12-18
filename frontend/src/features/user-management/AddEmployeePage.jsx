import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, UserPlus, IdCard } from 'lucide-react';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import { EMPLOYEE_ROLES, SHIFT_SCHEDULES } from './employeeMockData';

export default function AddEmployeePage() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    nic: '',
    emergencyContact: '',
    username: '',
    password: 'DineFlow@2026',
    role: 'Waiter',
    shift: 'Morning (07:00 – 15:00)',
    active: true,
  });

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    // Will connect to POST /api/employees in Backend Sprint 1
    navigate('/employees', {
      state: { createdEmployeeName: formData.fullName },
    });
  };

  return (
    <div className="mx-auto max-w-4xl">
      <form
        onSubmit={handleSubmit}
        className="rounded-[10px] border border-divider bg-white p-6"
      >
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-divider pb-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-[20px] font-semibold text-slate-900">
                Register New Employee
              </h2>
              <StatusBadge
                label="EMP-029"
                variant="info"
                icon={<IdCard />}
              />
            </div>
            <p className="mt-1 text-[13px] text-muted">
              Create staff account, assign RBAC role, and set initial shift schedule
            </p>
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

        {/* Section 1: Personal & Contact Information */}
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-semibold text-slate-900">
              Personal &amp; Contact Information
            </h3>
            <span className="text-[12px] text-muted">Required staff profile fields</span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Full Name
              </label>
              <input
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => handleChange('fullName', e.target.value)}
                placeholder="e.g., Amaya Wijesekera"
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
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="e.g., amaya.w@dineflow.lk"
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Phone Number
              </label>
              <input
                type="text"
                required
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="e.g., +94 77 540 8210"
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                NIC Number
              </label>
              <input
                type="text"
                required
                value={formData.nic}
                onChange={(e) => handleChange('nic', e.target.value)}
                placeholder="e.g., 199624801924"
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Emergency Contact
              </label>
              <input
                type="text"
                value={formData.emergencyContact}
                onChange={(e) => handleChange('emergencyContact', e.target.value)}
                placeholder="Contact name & phone (e.g., Sunil Wijesekera — +94 71 224 9901)"
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Account, Role & Schedule */}
        <div className="mt-7 border-t border-divider pt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-semibold text-slate-900">
              Account, Role &amp; Schedule
            </h3>
            <span className="text-[12px] text-muted">RBAC credentials &amp; roster</span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Username
              </label>
              <input
                type="text"
                required
                value={formData.username}
                onChange={(e) => handleChange('username', e.target.value)}
                placeholder="e.g., amaya.wijesekera"
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Temporary Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  className="h-10 w-full rounded-[6px] border border-input-border bg-white pr-10 pl-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted hover:text-slate-700"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <p className="mt-1 text-[11px] text-muted">
                Encrypted and hashed in MySQL on account creation.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-800">
                Assigned Role
              </label>
              <select
                value={formData.role}
                onChange={(e) => handleChange('role', e.target.value)}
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
                Assigned Shift / Working Schedule
              </label>
              <select
                value={formData.shift}
                onChange={(e) => handleChange('shift', e.target.value)}
                className="h-10 w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-body-text focus:border-primary focus:outline-none"
              >
                {SHIFT_SCHEDULES.map((shift) => (
                  <option key={shift} value={shift}>
                    {shift}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Initial Account Status Toggle */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-divider bg-slate-50/70 p-4">
            <div>
              <p className="text-[13px] font-semibold text-slate-900">
                Initial Account Status
              </p>
              <p className="mt-0.5 text-[12px] text-muted">
                Allow immediate login access with role-based permissions
              </p>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge
                label={formData.active ? 'Active' : 'Inactive'}
                variant={formData.active ? 'success' : 'error'}
              />
              <button
                type="button"
                role="switch"
                aria-checked={formData.active}
                onClick={() => handleChange('active', !formData.active)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  formData.active ? 'bg-success' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    formData.active ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-divider pt-5">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate('/employees')}
          >
            Cancel
          </Button>
          <Button type="submit" variant="primary" icon={<UserPlus />}>
            Create Employee Account
          </Button>
        </div>
      </form>
    </div>
  );
}