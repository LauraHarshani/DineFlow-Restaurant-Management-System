
import { NavLink, Outlet } from 'react-router-dom';
import {
  Boxes,
  SlidersHorizontal,
  History,
  Truck,
  ShoppingCart,
  PackageCheck,
  Trash2,
  CalendarDays,
} from 'lucide-react';

const INVENTORY_TABS = [
  {
    id: 'inventory',
    label: 'Inventory Management',
    to: '/inventory',
    icon: Boxes,
  },
  {
    id: 'adjustments',
    label: 'Stock Adjustments',
    to: '/inventory/adjustments',
    icon: SlidersHorizontal,
  },
  {
    id: 'history',
    label: 'Stock History',
    to: '/inventory/history',
    icon: History,
  },
  {
    id: 'damaged-wasted',
    label: 'Damaged & Wasted Stock',
    to: '/inventory/damaged-wasted',
    icon: Trash2,
  },
  {
    id: 'expiry',
    label: 'Expiry Management',
    to: '/inventory/expiry',
    icon: CalendarDays,
  },
  {
    id: 'suppliers',
    label: 'Supplier Management',
    to: '/inventory/suppliers',
    icon: Truck,
  },
  {
    id: 'purchase-orders',
    label: 'Purchase Orders',
    to: '/inventory/purchase-orders',
    icon: ShoppingCart,
  },
  {
    id: 'receiving',
    label: 'Stock Receiving',
    to: '/inventory/receiving',
    icon: PackageCheck,
  },
];

export default function InventoryLayoutPage() {
  return (
    <div className="space-y-6">
      {/* Inventory Sub-navigation */}
      <div className="rounded-[10px] border border-divider bg-white p-1.5">
        <div className="flex flex-wrap gap-1.5">
          {INVENTORY_TABS.map(({ id, label, to, icon: Icon }) => (
            <NavLink
              key={id}
              to={to}
              end={id === 'inventory'}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-[6px] px-3.5 py-2 text-[13px] font-medium transition-colors ${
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

      {/* Selected Inventory Page */}
      <Outlet />
    </div>
  );
}
