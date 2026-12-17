
import { NavLink, Outlet } from 'react-router-dom';
import {
  CreditCard,
  FileText,
  Split,
  RotateCcw,
} from 'lucide-react';

const BILLING_TABS = [
  {
    id: 'billing',
    label: 'Billing & Payments',
    to: '/billing',
    icon: CreditCard,
  },
  {
    id: 'invoices',
    label: 'Invoices & Receipts',
    to: '/billing/invoices',
    icon: FileText,
  },
  {
    id: 'split',
    label: 'Split Billing',
    to: '/billing/split',
    icon: Split,
  },
  {
    id: 'refunds',
    label: 'Refund Management',
    to: '/billing/refunds',
    icon: RotateCcw,
  },
];

export default function BillingLayoutPage() {
  return (
    <div className="space-y-6">
      {/* Billing Sub-navigation */}
      <div className="rounded-[10px] border border-divider bg-white p-1.5">
        <div className="flex flex-wrap gap-1.5">
          {BILLING_TABS.map(({ id, label, to, icon: Icon }) => (
            <NavLink
              key={id}
              to={to}
              end={id === 'billing'}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-[6px] px-4 py-2 text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-body-text hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </div>

      {/* Selected Billing Page */}
      <Outlet />
    </div>
  );
}
