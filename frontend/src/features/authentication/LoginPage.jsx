import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { UtensilsCrossed, LogIn } from 'lucide-react';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../constants/roles';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(ROLES.ADMIN);
  const [error, setError] = useState('');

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
      email,
      role,
    });
    navigate(from, { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-app-background px-4">
      <div className="w-full max-w-md rounded-[10px] border border-divider bg-white p-6 shadow-sm sm:p-8">
        {/* Brand header */}
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light text-primary">
            <UtensilsCrossed className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-[20px] font-semibold text-slate-900">DineFlow Sign In</h1>
            <p className="text-xs text-muted">Access the restaurant management portal</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-[6px] bg-danger-light px-3.5 py-2.5 text-xs font-medium text-danger">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-slate-700">
              Email or Username
            </label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@dineflow.lk"
              className="h-[42px] w-full rounded-[6px] border border-input-border px-3 text-[14px] text-slate-900 focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-slate-700">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-[42px] w-full rounded-[6px] border border-input-border px-3 text-[14px] text-slate-900 focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-slate-700">
              Role (RBAC Preview)
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="h-[42px] w-full rounded-[6px] border border-input-border bg-white px-3 text-[14px] text-slate-900 focus:border-primary focus:outline-none"
            >
              <option value={ROLES.ADMIN}>Restaurant Owner / Admin</option>
              <option value={ROLES.MANAGER}>Restaurant Manager</option>
              <option value={ROLES.CASHIER}>Cashier</option>
              <option value={ROLES.WAITER}>Waiter</option>
              <option value={ROLES.KITCHEN}>Kitchen Staff / Chef</option>
              <option value={ROLES.INVENTORY}>Inventory Staff</option>
              <option value={ROLES.HR}>HR / Employee Admin</option>
            </select>
          </div>

          <Button type="submit" variant="primary" icon={<LogIn />} className="w-full">
            Sign In
          </Button>
        </form>

        <div className="mt-5 text-center">
          <Link to="/" className="text-xs font-medium text-primary hover:underline">
            ← Back to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}