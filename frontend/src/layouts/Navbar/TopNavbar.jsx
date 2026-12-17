import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Menu, ChevronDown, UserCircle, LogOut } from 'lucide-react';
import SearchBar from '../../components/common/SearchBar';
import NotificationPanel from './NotificationPanel';
import LogoutConfirmModal from '../../features/authentication/LogoutConfirmModal';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../constants/roles';

const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    type: 'kitchen',
    title: 'New Kitchen Order #ORD-1042',
    description: 'Table T-04 • 3 items sent to KDS prep queue.',
    time: '2 mins ago',
    unread: true,
  },
  {
    id: 2,
    type: 'ready',
    title: 'Order Ready for Table Service',
    description: 'Table T-08 • Grilled Salmon & Garlic Naan ready at pass.',
    time: '5 mins ago',
    unread: true,
  },
  {
    id: 3,
    type: 'stock',
    title: 'Low-Stock Inventory Alert',
    description: 'Basmati Rice & Olive Oil fell below reorder threshold.',
    time: '12 mins ago',
    unread: true,
  },
  {
    id: 4,
    type: 'delayed',
    title: 'Delayed Order Alert — #ORD-1037',
    description: 'Table T-11 prep time exceeded 25 mins; requires check.',
    time: '18 mins ago',
    unread: true,
  },
  {
    id: 5,
    type: 'reservation',
    title: 'Reservation Confirmed — #RES-209',
    description: 'Table T-02 confirmed for 4 guests tonight at 07:30 PM.',
    time: '42 mins ago',
    unread: false,
  },
  {
    id: 6,
    type: 'attendance',
    title: 'Staff Attendance Record Verified',
    description: 'Tharindu Fernando (EMP-022) shift log approved by Admin.',
    time: '1 hr ago',
    unread: false,
  },
];

export default function TopNavbar({
  title = 'Dashboard',
  breadcrumb = 'DineFlow > Admin > Dashboard',
  onOpenSidebar,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const unreadCount = notifications.filter((item) => item.unread).length;
  const displayName = user?.name || 'Staff User';
  const displayRole = user?.role || 'Staff';
  const profilePath = user?.role === ROLES.ADMIN ? '/settings' : '/profile';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  // Close dropdown panels when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markSingleRead = (id) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: false } : item))
    );
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  const handleOpenLogoutModal = () => {
    setProfileOpen(false);
    setLogoutModalOpen(true);
  };

  const handleConfirmLogout = () => {
    setLogoutModalOpen(false);
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      <header className="sticky top-0 z-20 flex h-[70px] items-center justify-between gap-4 border-b border-divider bg-white px-4 sm:px-6">
        {/* Left: Mobile menu button, title, and breadcrumb */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[6px] border border-input-border text-body-text hover:bg-slate-50 lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="leading-tight">
            <h1 className="text-[20px] font-semibold text-slate-900">{title}</h1>
            <p className="hidden text-xs text-muted sm:block">{breadcrumb}</p>
          </div>
        </div>

        {/* Center: Shared SearchBar component */}
        <div className="hidden max-w-md flex-1 md:block">
          <SearchBar
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Search orders, tables, menu items..."
            label="Global search"
          />
        </div>

        {/* Right: Notification bell and user profile dropdown */}
        <div className="relative flex items-center gap-3">
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setProfileOpen(false);
              }}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-[6px] border border-input-border bg-white text-body-text hover:bg-slate-50"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <NotificationPanel
                notifications={notifications}
                onMarkAsRead={markSingleRead}
                onMarkAllRead={markAllRead}
                onClose={() => setNotifOpen(false)}
              />
            )}
          </div>

          {/* Profile dropdown trigger and menu */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              className="flex items-center gap-2.5 rounded-[6px] px-1.5 py-1 transition-colors hover:bg-slate-50"
              aria-label="User profile menu"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-xs font-semibold text-white">
                {initials || 'DF'}
              </span>
              <div className="hidden text-left leading-tight sm:block">
                <p className="text-[13px] font-semibold text-slate-900">{displayName}</p>
                <p className="text-xs text-muted">{displayRole}</p>
              </div>
              <ChevronDown className="hidden h-4 w-4 text-muted sm:block" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-[10px] border border-divider bg-white py-1.5 shadow-lg">
                <div className="border-b border-divider px-3.5 py-2">
                  <p className="truncate text-[13px] font-semibold text-slate-900">{displayName}</p>
                  <p className="truncate text-xs text-muted">{user?.email || displayRole}</p>
                </div>
                <Link
                  to={profilePath}
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2 text-[13px] text-body-text hover:bg-slate-50"
                >
                  <UserCircle className="h-4 w-4 text-muted" />
                  <span>My Profile</span>
                </Link>
                <div className="my-1 border-t border-divider" />
                <button
                  type="button"
                  onClick={handleOpenLogoutModal}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[13px] font-medium text-danger hover:bg-danger-light"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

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