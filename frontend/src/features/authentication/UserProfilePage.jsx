import { useState } from 'react';
import { Camera, CheckCircle2 } from 'lucide-react';
import Button from '../../components/common/Button';
import InputField from '../../components/common/InputField';
import { useAuth } from '../../context/AuthContext';

const INITIAL_ACTIVITY_LOGS = [
  {
    id: 1,
    action: 'Signed in via JWT',
    device: 'Chrome on Windows • Colombo, Sri Lanka',
    status: 'Success',
    timestamp: 'Dec 17, 2026 • 10:15 AM',
  },
  {
    id: 2,
    action: 'Profile phone number updated',
    device: 'Chrome on Windows • Colombo, Sri Lanka',
    status: 'Saved',
    timestamp: 'Dec 15, 2026 • 02:45 PM',
  },
  {
    id: 3,
    action: 'Password changed',
    device: 'Safari on iPadOS • Colombo, Sri Lanka',
    status: 'Verified',
    timestamp: 'Nov 28, 2026 • 09:10 PM',
  },
];

export default function UserProfilePage() {
  const { user, login } = useAuth();

  // Personal Information state
  const [fullName, setFullName] = useState(user?.name || 'Laura Harshani');
  const [email, setEmail] = useState(user?.email || 'laura.harshani@dineflow.lk');
  const [phone, setPhone] = useState('+94 77 234 5678');
  const [profileMessage, setProfileMessage] = useState('');

  // Change Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  const displayRole = user?.role || 'Restaurant Manager';
  const username = email.includes('@') ? email.split('@')[0] : 'lharshani';
  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSaveProfile = (e) => {
    e.preventDefault();
    login({
      ...user,
      name: fullName.trim() || user?.name,
      email: email.trim() || user?.email,
      role: displayRole,
    });
    setProfileMessage('Profile details updated successfully.');
    setTimeout(() => setProfileMessage(''), 3000);
  };

  const handleResetProfile = () => {
    setFullName(user?.name || 'Laura Harshani');
    setEmail(user?.email || 'laura.harshani@dineflow.lk');
    setPhone('+94 77 234 5678');
    setProfileMessage('');
  };

  const handleUpdatePassword = (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('Please fill in all password fields.');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordSuccess('Password updated successfully.');
    setTimeout(() => setPasswordSuccess(''), 3000);
  };

  const getStatusStyle = (status) => {
    if (status === 'Success') return 'bg-emerald-50 text-emerald-700';
    if (status === 'Saved') return 'bg-sky-50 text-sky-700';
    return 'bg-indigo-50 text-indigo-700';
  };

  return (
    <div className="space-y-6">
      {/* Top Profile Summary Card */}
      <div className="flex flex-col justify-between gap-4 rounded-[10px] border border-divider bg-white p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary-light text-[20px] font-semibold text-primary">
            {initials || 'LH'}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[18px] font-semibold text-slate-900">{fullName}</h1>
              <span className="rounded-full bg-primary-light px-2.5 py-0.5 text-[11px] font-medium text-primary">
                {displayRole}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Active
              </span>
            </div>
            <p className="mt-1 text-[13px] text-muted">
              {email} • Username: {username}
            </p>
            <p className="mt-0.5 text-[12px] text-slate-400">
              Last login: Dec 17, 2026 at 10:15 AM (Colombo, Sri Lanka)
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="secondary"
          icon={<Camera />}
          onClick={() => setProfileMessage('Photo upload will be enabled with backend storage.')}
        >
          Change Photo
        </Button>
      </div>

      {/* Middle 2-Column Forms */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Personal Information Card */}
        <form
          onSubmit={handleSaveProfile}
          className="flex flex-col justify-between rounded-[10px] border border-divider bg-white p-6"
        >
          <div>
            <h2 className="text-[16px] font-semibold text-slate-900">Personal Information</h2>
            <p className="mt-0.5 text-[13px] text-muted">
              Update your contact details and account profile
            </p>

            {profileMessage && (
              <div className="mt-4 flex items-center gap-2 rounded-[6px] bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{profileMessage}</span>
              </div>
            )}

            <div className="mt-5 space-y-4">
              <InputField
                label="Full Name"
                value={fullName}
                onChange={setFullName}
                placeholder="Enter your full name"
              />
              <InputField
                label="Email Address"
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="Enter your email address"
              />
              <InputField
                label="Phone Number"
                type="tel"
                value={phone}
                onChange={setPhone}
                placeholder="+94 77 000 0000"
              />

              {/* Read-only Role & Account Status Box */}
              <div className="grid grid-cols-2 gap-4 rounded-[8px] border border-divider bg-slate-50 p-3.5">
                <div>
                  <p className="text-[11px] font-medium text-muted">Assigned Role</p>
                  <p className="mt-0.5 text-[13px] font-semibold text-slate-800">{displayRole}</p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-muted">Account Status</p>
                  <p className="mt-0.5 text-[13px] font-semibold text-emerald-600">Active</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-divider pt-4">
            <Button type="button" variant="secondary" onClick={handleResetProfile}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Changes
            </Button>
          </div>
        </form>

        {/* Change Password Card */}
        <form
          onSubmit={handleUpdatePassword}
          className="flex flex-col justify-between rounded-[10px] border border-divider bg-white p-6"
        >
          <div>
            <h2 className="text-[16px] font-semibold text-slate-900">Change Password</h2>
            <p className="mt-0.5 text-[13px] text-muted">
              Secure your account with a strong, unique password
            </p>

            {passwordError && (
              <div className="mt-4 rounded-[6px] bg-danger-light px-3.5 py-2.5 text-xs font-medium text-danger">
                {passwordError}
              </div>
            )}

            {passwordSuccess && (
              <div className="mt-4 flex items-center gap-2 rounded-[6px] bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{passwordSuccess}</span>
              </div>
            )}

            <div className="mt-5 space-y-4">
              <InputField
                label="Current Password"
                type="password"
                value={currentPassword}
                onChange={setCurrentPassword}
                placeholder="Enter current password"
              />
              <InputField
                label="New Password"
                type="password"
                value={newPassword}
                onChange={setNewPassword}
                placeholder="Minimum 8 characters"
                helperText="Must include at least 8 characters, one uppercase letter, one number, and one symbol."
              />
              <InputField
                label="Confirm New Password"
                type="password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                placeholder="Re-enter new password"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end border-t border-divider pt-4">
            <Button type="submit" variant="primary">
              Update Password
            </Button>
          </div>
        </form>
      </div>

      {/* Bottom Card: Recent Account Activity & Session Log */}
      <div className="rounded-[10px] border border-divider bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-semibold text-slate-900">
              Recent Account Activity &amp; Session Log
            </h2>
            <p className="mt-0.5 text-[13px] text-muted">
              Audit trail of recent authentication and security events
            </p>
          </div>
          <span className="rounded-full border border-divider bg-slate-50 px-3 py-1 text-[11px] font-medium text-muted">
            FR-009 Audit
          </span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left">
            <thead>
              <tr className="border-b border-divider bg-[#F1F5F9] text-[12px] font-semibold text-slate-600">
                <th className="rounded-l-[6px] px-4 py-3">Action</th>
                <th className="px-4 py-3">Device / Location</th>
                <th className="px-4 py-3">Status</th>
                <th className="rounded-r-[6px] px-4 py-3 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-divider text-[13px] text-body-text">
              {INITIAL_ACTIVITY_LOGS.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5 font-medium text-slate-900">{log.action}</td>
                  <td className="px-4 py-3.5 text-muted">{log.device}</td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${getStatusStyle(
                        log.status
                      )}`}
                    >
                      {log.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right text-muted">{log.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}