import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChefHat,
  Utensils,
  Package,
  AlertTriangle,
  CalendarCheck,
  UserCheck,
  Settings,
} from 'lucide-react';

const ICON_CONFIG = {
  kitchen: { icon: ChefHat, bg: 'bg-blue-100 text-primary' },
  ready: { icon: Utensils, bg: 'bg-green-100 text-success' },
  stock: { icon: Package, bg: 'bg-amber-100 text-warning' },
  delayed: { icon: AlertTriangle, bg: 'bg-red-100 text-danger' },
  reservation: { icon: CalendarCheck, bg: 'bg-blue-50 text-primary' },
  attendance: { icon: UserCheck, bg: 'bg-slate-100 text-muted' },
};

export default function NotificationPanel({
  notifications,
  onMarkAsRead,
  onMarkAllRead,
  onClose,
}) {
  const [activeTab, setActiveTab] = useState('all');

  const unreadCount = notifications.filter((item) => item.unread).length;
  const visibleItems =
    activeTab === 'unread'
      ? notifications.filter((item) => item.unread)
      : notifications;

  return (
    <div className="absolute right-0 mt-2 w-[360px] overflow-hidden rounded-[10px] border border-divider bg-white shadow-xl sm:w-[400px]">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <div className="flex items-center gap-2">
          <h3 className="text-[15px] font-semibold text-slate-900">Notifications</h3>
          <span className="rounded-full bg-primary-light px-2.5 py-0.5 text-[11px] font-semibold text-primary">
            {unreadCount} Unread
          </span>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="text-xs font-medium text-primary hover:underline"
          >
            Mark all as read
          </button>
        )}
      </div>

      {/* Tabs: All / Unread */}
      <div className="flex items-center gap-5 border-b border-divider px-4">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`border-b-2 py-2.5 text-xs font-semibold transition-colors ${
            activeTab === 'all'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted hover:text-slate-900'
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('unread')}
          className={`border-b-2 py-2.5 text-xs font-semibold transition-colors ${
            activeTab === 'unread'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted hover:text-slate-900'
          }`}
        >
          Unread ({unreadCount})
        </button>
      </div>

      {/* Notification List */}
      <div className="max-h-[380px] divide-y divide-divider overflow-y-auto">
        {visibleItems.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-muted">
            No unread notifications.
          </div>
        ) : (
          visibleItems.map((item) => {
            const config = ICON_CONFIG[item.type] || ICON_CONFIG.kitchen;
            const Icon = config.icon;

            return (
              <div
                key={item.id}
                className={`flex items-start gap-3 px-4 py-3 transition-colors ${
                  item.unread ? 'bg-primary-light/55' : 'bg-white hover:bg-slate-50'
                }`}
              >
                {/* Category Icon */}
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${config.bg}`}
                >
                  <Icon className="h-4 w-4" />
                </span>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-semibold text-slate-900">{item.title}</p>
                    {item.unread && (
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                    )}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-body-text">
                    {item.description}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between">
                    <span className="text-[11px] text-muted">{item.time}</span>
                    {item.unread && (
                      <button
                        type="button"
                        onClick={() => onMarkAsRead(item.id)}
                        className="text-[11px] font-medium text-primary hover:underline"
                      >
                        Mark as read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-divider bg-white px-4 py-3">
        <Link
          to="/notifications"
          onClick={onClose}
          className="text-xs font-semibold text-primary hover:underline"
        >
          View All Notifications
        </Link>
        <Link
          to="/settings"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-slate-900"
        >
          <Settings className="h-3.5 w-3.5" />
          <span>Settings</span>
        </Link>
      </div>
    </div>
  );
}