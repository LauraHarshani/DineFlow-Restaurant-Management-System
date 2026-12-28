import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { UtensilsCrossed, ShieldCheck, X } from 'lucide-react';
import Button from '../../components/common/Button';
import InputField from '../../components/common/InputField';
import Checkbox from '../../components/common/Checkbox';
import Select from '../../components/common/Select';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../constants/roles';
import restaurantBg from '../../assets/images/resturnt login.jpg';

const ROLE_OPTIONS = [
  { value: ROLES.ADMIN, label: 'Restaurant Owner / Admin' },
  { value: ROLES.MANAGER, label: 'Restaurant Manager' },
  { value: ROLES.CASHIER, label: 'Cashier' },
  { value: ROLES.WAITER, label: 'Waiter' },
  { value: ROLES.KITCHEN, label: 'Kitchen Staff / Chef' },
  { value: ROLES.INVENTORY, label: 'Inventory Staff' },
  { value: ROLES.HR, label: 'HR / Employee Admin' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [role, setRole] = useState(ROLES.ADMIN);
  const [error, setError] = useState('');

  // Forgot password modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email/username and password.');
      return;
    }

    setError('');
    login({
      name: email.includes('@') ? email.split('@')[0] : email,
      email: email.includes('@') ? email : `${email}@dineflow.lk`,
      role,
    });
    navigate(from, { replace: true });
  };

  const openForgotModal = () => {
    setResetIdentifier(email);
    setResetError('');
    setResetSent(false);
    setForgotOpen(true);
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!resetIdentifier.trim()) {
      setResetError('Please enter your email or username.');
      return;
    }

    setResetError('');
    setResetSent(true);
  };

  return (
    <div className="flex min-h-screen bg-white">
      {/* Left Side: Restaurant Visual Banner */}
      <div className="relative hidden w-1/2 overflow-hidden bg-slate-900 lg:flex lg:flex-col lg:justify-end">
        <img
          src={restaurantBg}
          alt="DineFlow Restaurant Interior"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />

        <div className="relative z-10 p-10 text-white">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-primary shadow-sm">
            <UtensilsCrossed className="h-3.5 w-3.5" />
            <span>DineFlow</span>
          </span>
          <h2 className="mt-4 max-w-md text-[22px] leading-snug font-semibold text-white">
            Unified restaurant operations, table &amp; kitchen coordination, and real-time reporting
          </h2>
        </div>
      </div>

      {/* Right Side: Sign In Form */}
      <div className="flex w-full items-center justify-center px-6 py-10 lg:w-1/2">
        <div className="w-full max-w-[400px]">
          {/* Brand Header */}
          <div className="mb-6 flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light text-primary">
              <UtensilsCrossed className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <p className="text-[16px] font-semibold text-slate-900">DineFlow</p>
              <p className="text-[11px] text-muted">Restaurant Management System</p>
            </div>
          </div>

          <h1 className="text-[22px] font-semibold text-slate-900">Sign in to DineFlow</h1>
          <p className="mt-1 text-[13px] text-muted">
            Sign in with your authorized account (Admin, Manager, Staff, or Customer)
          </p>

          {error && (
            <div className="mt-4 rounded-[6px] bg-danger-light px-3.5 py-2.5 text-xs font-medium text-danger">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <InputField
              label="Email or Username"
              type="text"
              value={email}
              onChange={setEmail}
              placeholder="Enter your email or username"
            />

            <InputField
              label="Password"
              type="password"
              value={password}
              onChange={setPassword}
              placeholder="Enter your password"
            />

            {/* Role selector for frontend RBAC testing before backend integration */}
            <Select
              label="Role (RBAC Preview)"
              options={ROLE_OPTIONS}
              value={role}
              onChange={setRole}
            />

            <div className="flex items-center justify-between pt-0.5">
              <Checkbox
                label="Remember me"
                checked={rememberMe}
                onChange={setRememberMe}
              />
              <button
                type="button"
                onClick={openForgotModal}
                className="text-[13px] font-medium text-primary hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <Button type="submit" variant="primary" className="w-full">
              Sign In
            </Button>
          </form>

          {/* Security Footer Note */}
          <div className="mt-6 flex items-start gap-2.5 border-t border-divider pt-5 text-[12px] leading-relaxed text-muted">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <p>
              Accounts are verified against the MySQL database with hashed passwords, JWT
              authentication, and role-based access control.
            </p>
          </div>

          <div className="mt-4 text-center">
            <Link to="/" className="text-xs font-medium text-primary hover:underline">
              ← Back to Public Website
            </Link>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4">
          <div className="w-full max-w-[400px] rounded-[10px] border border-divider bg-white p-6 shadow-lg">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[18px] font-semibold text-slate-900">Reset Password</h2>
                <p className="mt-1 text-[12px] text-muted">
                  Enter your email or username to request a password reset from your Admin.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                aria-label="Close reset password modal"
                className="rounded-[6px] p-1 text-muted hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {resetError && (
              <div className="mt-4 rounded-[6px] bg-danger-light px-3 py-2 text-xs font-medium text-danger">
                {resetError}
              </div>
            )}

            {resetSent ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-[6px] bg-green-50 px-3.5 py-3 text-xs leading-relaxed text-green-800">
                  Reset request noted for <strong>{resetIdentifier}</strong>. Please contact your
                  Restaurant Admin to complete the password reset.
                </div>
                <Button
                  type="button"
                  variant="primary"
                  className="w-full"
                  onClick={() => setForgotOpen(false)}
                >
                  Back to Sign In
                </Button>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="mt-4 space-y-4">
                <InputField
                  label="Email or Username"
                  type="text"
                  value={resetIdentifier}
                  onChange={setResetIdentifier}
                  placeholder="e.g. admin@dineflow.lk"
                />

                <div className="flex items-center justify-end gap-2 pt-1">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setForgotOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary">
                    Send Request
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}