import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  ClipboardList,
  ChefHat,
  Armchair,
  QrCode,
  Users,
  CreditCard,
  Boxes,
  UserCog,
  CalendarClock,
  Tag,
  BarChart3,
  Settings,
  LogOut,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import Button from '../../components/common/Button';
import LogoutConfirmModal from '../../features/authentication/LogoutConfirmModal';
import { useAuth } from '../../context/AuthContext';
import { ALL_STAFF_ROLES, ROLES } from '../../constants/roles';

const sidebarItems = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutGrid, roles: ALL_STAFF_ROLES },
  {
    label: 'Orders',
    to: '/orders',
    icon: ClipboardList,
    roles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.CASHIER, ROLES.WAITER],
  },
  {
    label: 'Kitchen (KDS)',
    to: '/kitchen',
    icon: ChefHat,
    roles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.KITCHEN],
  },
  {
    label: 'Tables & Reservations',
    to: '/tables',
    icon: Armchair,
    roles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.WAITER, ROLES.CASHIER],
  },
  {
    label: 'Menu & QR',
    to: '/menu-management',
    icon: QrCode,
    roles: [ROLES.ADMIN, ROLES.MANAGER],
  },
  {
    label: 'Customers',
    to: '/customers',
    icon: Users,
    roles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.CASHIER],
  },
  {
    label: 'Billing & Payments',
    to: '/billing',
    icon: CreditCard,
    roles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.CASHIER],
  },
  {
    label: 'Inventory & Suppliers',
    to: '/inventory',
    icon: Boxes,
    roles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.INVENTORY],
  },
  {
    label: 'Employees',
    to: '/employees',
    icon: UserCog,
    roles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.HR],
  },
  {
    label: 'Attendance & Leave',
    to: '/attendance',
    icon: CalendarClock,
    roles: ALL_STAFF_ROLES,
  },
  {
    label: 'Discounts & Loyalty',
    to: '/promotions',
    icon: Tag,
    roles: [ROLES.ADMIN, ROLES.MANAGER],
  },
  {
    label: 'Sales & Financial Reports',
    to: '/reports',
    icon: BarChart3,
    roles: [ROLES.ADMIN, ROLES.MANAGER],
  },
  {
    label: 'System Settings',
    to: '/settings',
    icon: Settings,
    roles: [ROLES.ADMIN],
  },
];

export default function AdminSidebar({ mobileOpen = false, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  // Filter sidebar links according to the authenticated user's role
  const currentRole = user?.role;
  const visibleItems = currentRole
    ? sidebarItems.filter((item) => item.roles.includes(currentRole))
    : [];

  const displayName = user?.name || 'Staff User';
  const displayRole = user?.role || 'Staff';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleConfirmLogout = () => {
    setLogoutModalOpen(false);
    logout();
    if (onClose) onClose();
    navigate('/login', { replace: true });
  };

  const sidebarContent = (
    <aside className="flex h-screen w-[250px] shrink-0 flex-col border-r border-divider bg-white">
      {/* Top brand header */}
      <div className="flex h-[70px] items-center justify-between border-b border-divider px-5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-light text-primary">
            <UtensilsCrossed className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <p className="text-[15px] font-semibold text-slate-900">DineFlow</p>
            <p className="text-xs text-muted">Restaurant OS</p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-[6px] p-1.5 text-muted hover:bg-slate-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Role-filtered navigation items */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {visibleItems.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-[6px] px-3 py-2.5 text-[13px] font-medium transition-colors ${
                isActive
                  ? 'bg-primary text-white'
                  : 'text-body-text hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom user profile and Logout button */}
      <div className="border-t border-divider p-3.5">
        <div className="mb-3 flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-light text-xs font-semibold text-primary">
            {initials || 'DF'}
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[13px] font-semibold text-slate-900">{displayName}</p>
            <p className="truncate text-xs text-muted">{displayRole}</p>
          </div>
        </div>
        <Button
          variant="secondary"
          icon={<LogOut />}
          onClick={() => setLogoutModalOpen(true)}
          className="w-full"
        >
          Logout
        </Button>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:self-start lg:shrink-0">
        {sidebarContent}
      </div>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} />
          <div className="relative z-10 flex h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Logout confirmation modal */}
      <LogoutConfirmModal
        isOpen={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
        user={user}
      />
    </>
  );
}