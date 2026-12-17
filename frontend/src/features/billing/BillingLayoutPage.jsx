import { useState } from 'react';
import { CreditCard, FileText, Split, RotateCcw } from 'lucide-react';

const BILLING_TABS = [
  {
    id: 'billing',
    label: 'Billing & Payments',
    icon: CreditCard,
    description: 'Select customer orders, adjust rates/taxes, and process cash, card, or digital payments.',
  },
  {
    id: 'invoices',
    label: 'Invoices & Receipts',
    icon: FileText,
    description: 'View generated invoices, payment history, and printable customer receipts.',
  },
  {
    id: 'split',
    label: 'Split Billing',
    icon: Split,
    description: 'Split bills between multiple customers and handle partial payments.',
  },
  {
    id: 'refunds',
    label: 'Refund Management',
    icon: RotateCcw,
    description: 'Process authorized refunds and track refunded transaction records.',
  },
];

export default function BillingLayoutPage() {
  const [activeTab, setActiveTab] = useState('billing');
  const currentTab = BILLING_TABS.find((tab) => tab.id === activeTab) || BILLING_TABS[0];

  return (
    <div className="space-y-6">
      {/* Sub-navigation Tabs */}
      <div className="rounded-[10px] border border-divider bg-white p-1.5">
        <div className="flex flex-wrap gap-1.5">
          {BILLING_TABS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-2 rounded-[6px] px-4 py-2 text-[13px] font-medium transition-colors ${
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