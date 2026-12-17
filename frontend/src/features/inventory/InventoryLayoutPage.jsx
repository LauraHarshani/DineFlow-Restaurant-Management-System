import { useState } from 'react';
import {
  Boxes,
  SlidersHorizontal,
  History,
  Truck,
  ShoppingCart,
  PackageCheck,
} from 'lucide-react';

const INVENTORY_TABS = [
  {
    id: 'inventory',
    label: 'Inventory Management',
    icon: Boxes,
    description: 'Monitor current ingredient stock levels, minimum thresholds, and expiry dates.',
  },
  {
    id: 'adjustments',
    label: 'Stock Adjustments',
    icon: SlidersHorizontal,
    description: 'Update stock quantities and record damaged or wasted ingredients.',
  },
  {
    id: 'history',
    label: 'Stock History',
    icon: History,
    description: 'Track stock adjustment history, usage logs, and automatic deductions.',
  },
  {
    id: 'suppliers',
    label: 'Supplier Management',
    icon: Truck,
    description: 'Register and manage restaurant suppliers, contact details, and payment status.',
  },
  {
    id: 'purchase-orders',
    label: 'Purchase Orders',
    icon: ShoppingCart,
    description: 'Create, review, and approve ingredient purchase orders.',
  },
  {
    id: 'receiving',
    label: 'Stock Receiving',
    icon: PackageCheck,
    description: 'Record received stock quantities and update inventory levels automatically.',
  },
];

export default function InventoryLayoutPage() {
  const [activeTab, setActiveTab] = useState('inventory');
  const currentTab = INVENTORY_TABS.find((tab) => tab.id === activeTab) || INVENTORY_TABS[0];

  return (
    <div className="space-y-6">
      {/* Sub-navigation Tabs */}
      <div className="rounded-[10px] border border-divider bg-white p-1.5">
        <div className="flex flex-wrap gap-1.5">
          {INVENTORY_TABS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-2 rounded-[6px] px-3.5 py-2 text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-body-text hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content Area — Samri can replace each section with her feature components */}
      <div className="rounded-[10px] border border-divider bg-white p-6">
        <h2 className="text-[16px] font-semibold text-slate-900">{currentTab.label}</h2>
        <p className="mt-1 text-[14px] text-muted">{currentTab.description}</p>
      </div>
    </div>
  );
}