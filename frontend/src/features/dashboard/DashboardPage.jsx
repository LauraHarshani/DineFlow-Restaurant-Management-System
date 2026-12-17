import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Wallet,
  ClipboardList,
  Armchair,
  AlertTriangle,
  TrendingUp,
  ShieldCheck,
} from 'lucide-react';
import Button from '../../components/common/Button';
import SearchBar from '../../components/common/SearchBar';
import StatusBadge from '../../components/common/StatusBadge';
import Table from '../../components/common/Table';
import { useAuth } from '../../context/AuthContext';

const PERIOD_DATA = {
  today: {
    sales: 'LKR 284,500',
    salesTrend: '+12.4%',
    salesCompare: 'vs yesterday',
    ordersTotal: 142,
    ordersPending: 18,
    ordersCompleted: 124,
    totalRevenueLabel: 'Total: LKR 1,842,000',
    chart: [
      { day: 'Mon', value: 215, amount: 'LKR 215,000', highlight: false },
      { day: 'Tue', value: 248, amount: 'LKR 248,000', highlight: false },
      { day: 'Wed', value: 230, amount: 'LKR 230,000', highlight: false },
      { day: 'Thu', value: 275, amount: 'LKR 275,000', highlight: false },
      { day: 'Fri', value: 315, amount: 'LKR 315,000', highlight: true },
      { day: 'Sat', value: 345, amount: 'LKR 345,000', highlight: true },
      { day: 'Sun', value: 290, amount: 'LKR 290,000', highlight: true },
    ],
  },
  week: {
    sales: 'LKR 1,842,000',
    salesTrend: '+8.7%',
    salesCompare: 'vs last week',
    ordersTotal: 964,
    ordersPending: 24,
    ordersCompleted: 940,
    totalRevenueLabel: 'Total: LKR 1,842,000',
    chart: [
      { day: 'Mon', value: 215, amount: 'LKR 215,000', highlight: false },
      { day: 'Tue', value: 248, amount: 'LKR 248,000', highlight: false },
      { day: 'Wed', value: 230, amount: 'LKR 230,000', highlight: false },
      { day: 'Thu', value: 275, amount: 'LKR 275,000', highlight: false },
      { day: 'Fri', value: 315, amount: 'LKR 315,000', highlight: true },
      { day: 'Sat', value: 345, amount: 'LKR 345,000', highlight: true },
      { day: 'Sun', value: 290, amount: 'LKR 290,000', highlight: true },
    ],
  },
  month: {
    sales: 'LKR 7,420,500',
    salesTrend: '+15.2%',
    salesCompare: 'vs last month',
    ordersTotal: 3890,
    ordersPending: 31,
    ordersCompleted: 3859,
    totalRevenueLabel: 'Total: LKR 7,420,500',
    chart: [
      { day: 'Mon', value: 260, amount: 'LKR 260,000', highlight: false },
      { day: 'Tue', value: 285, amount: 'LKR 285,000', highlight: false },
      { day: 'Wed', value: 270, amount: 'LKR 270,000', highlight: false },
      { day: 'Thu', value: 300, amount: 'LKR 300,000', highlight: false },
      { day: 'Fri', value: 335, amount: 'LKR 335,000', highlight: true },
      { day: 'Sat', value: 350, amount: 'LKR 350,000', highlight: true },
      { day: 'Sun', value: 310, amount: 'LKR 310,000', highlight: true },
    ],
  },
};

const ORDER_CHANNELS = [
  { label: 'Dine-in & Table QR', percent: 62, count: 88, barClass: 'bg-primary' },
  { label: 'Takeaway', percent: 24, count: 34, barClass: 'bg-primary' },
  { label: 'Delivery', percent: 14, count: 20, barClass: 'bg-slate-400' },
];

const RECENT_ACTIVITIES = [
  {
    id: 1,
    text: 'Table 12 placed QR order #ORD-1048',
    time: '2 mins ago',
    dotClass: 'bg-primary',
  },
  {
    id: 2,
    text: 'KDS marked order #ORD-1045 Ready',
    time: '9 mins ago',
    dotClass: 'bg-success',
  },
  {
    id: 3,
    text: 'Reservation confirmed for 6 guests (7:30 PM)',
    time: '22 mins ago',
    dotClass: 'bg-warning',
  },
];

const LOW_STOCK_ALERTS = [
  { id: 1, item: 'Extra Virgin Olive Oil', remaining: '2 L left', variant: 'error' },
  { id: 2, item: 'Basmati Rice (25kg)', remaining: '1 bag left', variant: 'warning' },
  { id: 3, item: 'Fresh Mozzarella', remaining: '1.5 kg left', variant: 'warning' },
];

const RECENT_TRANSACTIONS = [
  {
    id: '#ORD-1048',
    customerTable: 'Table 12 • Kasun Perera',
    type: 'Dine-in',
    paymentStatus: 'Pending',
    amount: 8450,
    time: '08:42 PM',
  },
  {
    id: '#ORD-1047',
    customerTable: 'Nethmi Silva',
    type: 'Takeaway',
    paymentStatus: 'Paid',
    amount: 4200,
    time: '08:35 PM',
  },
  {
    id: '#ORD-1046',
    customerTable: 'Table 04 • Dilshan Fernando',
    type: 'Dine-in',
    paymentStatus: 'Paid',
    amount: 14900,
    time: '08:21 PM',
  },
  {
    id: '#ORD-1045',
    customerTable: 'Amaya Jayawardena',
    type: 'Delivery',
    paymentStatus: 'Refunded',
    amount: 3150,
    time: '07:58 PM',
  },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [period, setPeriod] = useState('today');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');

  const activeData = PERIOD_DATA[period];
  const displayName = user?.name || 'Laura Harshani';
  const displayRole = user?.role || 'Admin / Manager';

  const handleSort = (columnKey, nextDir) => {
    setSortBy(columnKey);
    setSortDirection(nextDir);
  };

  const filteredTransactions = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    let rows = RECENT_TRANSACTIONS.filter(
      (row) =>
        !query ||
        row.id.toLowerCase().includes(query) ||
        row.customerTable.toLowerCase().includes(query) ||
        row.type.toLowerCase().includes(query) ||
        row.paymentStatus.toLowerCase().includes(query)
    );

    if (sortBy) {
      rows = [...rows].sort((a, b) => {
        const valA = a[sortBy];
        const valB = b[sortBy];
        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortDirection === 'asc' ? valA - valB : valB - valA;
        }
        return sortDirection === 'asc'
          ? String(valA).localeCompare(String(valB))
          : String(valB).localeCompare(String(valA));
      });
    }

    return rows;
  }, [searchTerm, sortBy, sortDirection]);

  const columns = [
    {
      key: 'id',
      label: 'Order ID',
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-primary">{row.id}</span>
      ),
    },
    {
      key: 'customerTable',
      label: 'Customer / Table',
      sortable: true,
      render: (row) => (
        <span className="font-medium text-slate-800">{row.customerTable}</span>
      ),
    },
    {
      key: 'type',
      label: 'Type',
      sortable: true,
    },
    {
      key: 'paymentStatus',
      label: 'Payment Status',
      render: (row) => {
        const variantMap = {
          Paid: 'success',
          Pending: 'warning',
          Refunded: 'error',
        };
        return (
          <StatusBadge
            label={row.paymentStatus}
            variant={variantMap[row.paymentStatus] || 'neutral'}
            showDot={false}
          />
        );
      },
    },
    {
      key: 'amount',
      label: 'Amount',
      align: 'right',
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-slate-900">
          LKR {row.amount.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'time',
      label: 'Time',
      align: 'right',
      render: (row) => <span className="text-muted">{row.time}</span>,
    },
    {
      key: 'action',
      label: 'Action',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={() => navigate('/orders', { state: { orderId: row.id } })}
          className="text-[13px] font-medium text-primary hover:underline"
        >
          View
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Row: Welcome, Role View Badge, Period Filter & New Order CTA */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[13px] text-muted">
              Welcome back, {displayName}
            </span>
            <StatusBadge
              label={`Role View: ${displayRole} • Filtered by Permissions`}
              variant="info"
              icon={<ShieldCheck />}
            />
          </div>
          <h2 className="mt-1 text-[22px] font-semibold text-slate-900">
            Admin &amp; Manager Dashboard
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Segmented Period Filter */}
          <div className="inline-flex rounded-[8px] border border-divider bg-white p-1">
            {[
              { id: 'today', label: 'Today' },
              { id: 'week', label: 'This Week' },
              { id: 'month', label: 'This Month' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPeriod(tab.id)}
                className={`rounded-[6px] px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  period === tab.id
                    ? 'bg-primary text-white'
                    : 'text-body-text hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <Button
            type="button"
            variant="primary"
            icon={<Plus />}
            onClick={() => navigate('/orders')}
          >
            New Order
          </Button>
        </div>
      </div>

      {/* Row 1: 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: Total Sales */}
        <div className="rounded-[10px] border border-divider bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-muted">
              Today&apos;s Total Sales
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-light text-primary">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-4 text-[22px] font-semibold text-slate-900">
            {activeData.sales}
          </p>
          <div className="mt-2.5 flex items-center gap-2">
            <StatusBadge
              label={activeData.salesTrend}
              variant="success"
              icon={<TrendingUp />}
            />
            <span className="text-[12px] text-muted">
              {activeData.salesCompare}
            </span>
          </div>
        </div>

        {/* Card 2: Orders Received Today */}
        <div className="rounded-[10px] border border-divider bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-muted">
              Orders Received Today
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-light text-primary">
              <ClipboardList className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-[22px] font-semibold text-slate-900">
            {activeData.ordersTotal}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <StatusBadge
              label={`${activeData.ordersPending} Pending`}
              variant="warning"
              showDot={false}
            />
            <StatusBadge
              label={`${activeData.ordersCompleted} Completed`}
              variant="success"
              showDot={false}
            />
          </div>
        </div>

        {/* Card 3: Table Status Summary */}
        <div className="rounded-[10px] border border-divider bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-muted">
              Table Status Summary
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-light text-primary">
              <Armchair className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-4 text-[20px] font-semibold text-slate-900">
            14 / 24 Occupied
          </p>
          <p className="mt-2.5 text-[12px] text-muted">
            7 Available • 3 Reserved
          </p>
        </div>

        {/* Card 4: Inventory & Staff Status */}
        <div className="rounded-[10px] border border-divider bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-muted">
              Inventory &amp; Staff Status
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-danger-light text-danger">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] text-body-text">
                Low-Stock Alerts
              </span>
              <StatusBadge label="4 Items" variant="error" showDot={false} />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] text-body-text">
                Staff Attendance
              </span>
              <StatusBadge
                label="18 / 20 Present"
                variant="success"
                showDot={false}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Sales & Revenue Trend + Order Channel Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Sales & Revenue Trend Bar Chart */}
        <div className="rounded-[10px] border border-divider bg-white p-6 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-[16px] font-semibold text-slate-900">
                Sales &amp; Revenue Trend
              </h3>
              <p className="mt-0.5 text-[13px] text-muted">
                Weekly revenue performance across dine-in, takeaway, and QR orders
              </p>
            </div>
            <span className="text-[13px] font-semibold text-primary">
              {activeData.totalRevenueLabel}
            </span>
          </div>

          <div className="mt-6 flex items-end gap-4">
            {/* Y-axis scale */}
            <div className="flex h-[180px] flex-col justify-between pb-6 text-right text-[11px] text-muted">
              <span>350k</span>
              <span>250k</span>
              <span>150k</span>
              <span>0</span>
            </div>

            {/* Bars */}
            <div className="grid flex-1 grid-cols-7 items-end gap-3 border-b border-divider pb-1">
              {activeData.chart.map((bar) => {
                const heightPercent = Math.round((bar.value / 350) * 100);
                return (
                  <div
                    key={bar.day}
                    className="group flex flex-col items-center gap-2"
                  >
                    <div className="relative flex h-[155px] w-full items-end justify-center">
                      <span className="pointer-events-none absolute -top-7 rounded bg-slate-900 px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100">
                        {bar.amount}
                      </span>
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className={`w-full max-w-[44px] rounded-t-[6px] transition-all ${
                          bar.highlight
                            ? 'bg-primary group-hover:bg-primary-dark'
                            : 'bg-primary-light group-hover:bg-blue-300'
                        }`}
                      />
                    </div>
                    <span
                      className={`text-[12px] ${
                        bar.highlight
                          ? 'font-semibold text-slate-900'
                          : 'text-muted'
                      }`}
                    >
                      {bar.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Order Channel Breakdown */}
        <div className="flex flex-col justify-between rounded-[10px] border border-divider bg-white p-6">
          <div>
            <h3 className="text-[16px] font-semibold text-slate-900">
              Order Channel Breakdown
            </h3>
            <p className="mt-0.5 text-[13px] text-muted">
              Distribution across service channels today
            </p>

            <div className="mt-6 space-y-5">
              {ORDER_CHANNELS.map((channel) => (
                <div key={channel.label}>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-medium text-slate-800">
                      {channel.label}
                    </span>
                    <span className="font-semibold text-slate-900">
                      {channel.percent}% ({channel.count})
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      style={{ width: `${channel.percent}%` }}
                      className={`h-full rounded-full ${channel.barClass}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-divider pt-4 text-[13px]">
            <span className="text-muted">Avg. Kitchen Prep Time</span>
            <span className="font-semibold text-slate-900">14 mins</span>
          </div>
        </div>
      </div>

      {/* Row 3: Operational Summaries (3 Cards) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Card 1: Recent Activities */}
        <div className="rounded-[10px] border border-divider bg-white p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-semibold text-slate-900">
              Recent Activities
            </h3>
            <button
              type="button"
              onClick={() => navigate('/notifications')}
              className="text-[12px] font-medium text-primary hover:underline"
            >
              Live Feed
            </button>
          </div>
          <ul className="mt-4 space-y-3.5">
            {RECENT_ACTIVITIES.map((activity) => (
              <li key={activity.id} className="flex items-start gap-2.5">
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${activity.dotClass}`}
                />
                <div className="leading-snug">
                  <p className="text-[13px] font-medium text-slate-800">
                    {activity.text}
                  </p>
                  <p className="mt-0.5 text-[12px] text-muted">{activity.time}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Card 2: Low-Stock Inventory Alerts */}
        <div className="rounded-[10px] border border-divider bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[15px] font-semibold text-slate-900">
              Low-Stock Inventory Alerts
            </h3>
            <StatusBadge label="4 Critical" variant="error" showDot={false} />
          </div>
          <div className="mt-4 divide-y divide-divider">
            {LOW_STOCK_ALERTS.map((alert) => (
              <div
                key={alert.id}
                className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
              >
                <span className="text-[13px] font-medium text-slate-800">
                  {alert.item}
                </span>
                <StatusBadge
                  label={alert.remaining}
                  variant={alert.variant}
                  showDot={false}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Card 3: Staff Attendance Today */}
        <div className="flex flex-col justify-between rounded-[10px] border border-divider bg-white p-5">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-slate-900">
                Staff Attendance Today
              </h3>
              <span className="text-[12px] text-muted">20 Scheduled</span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-[8px] bg-[#DCFCE7] px-2 py-3">
                <p className="text-[18px] font-semibold text-[#15803D]">18</p>
                <p className="mt-0.5 text-[11px] font-medium text-[#15803D]">
                  Present
                </p>
              </div>
              <div className="rounded-[8px] bg-[#F1F5F9] px-2 py-3">
                <p className="text-[18px] font-semibold text-slate-700">1</p>
                <p className="mt-0.5 text-[11px] font-medium text-slate-600">
                  On Leave
                </p>
              </div>
              <div className="rounded-[8px] bg-[#FEF3C7] px-2 py-3">
                <p className="text-[18px] font-semibold text-[#B45309]">1</p>
                <p className="mt-0.5 text-[11px] font-medium text-[#B45309]">
                  Late
                </p>
              </div>
            </div>
          </div>

          <p className="mt-4 text-[12px] text-muted">
            Kitchen &amp; Floor shifts fully staffed for dinner service.
          </p>
        </div>
      </div>

      {/* Row 4: Recent Transactions & Orders Table */}
      <div className="rounded-[10px] border border-divider bg-white p-6">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-[16px] font-semibold text-slate-900">
              Recent Transactions &amp; Orders
            </h3>
            <p className="mt-0.5 text-[13px] text-muted">
              Real-time order and payment status across all service channels
            </p>
          </div>
          <div className="w-full sm:w-64">
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Filter by ID or table..."
              label="Filter recent transactions"
            />
          </div>
        </div>

        <Table
          columns={columns}
          data={filteredTransactions}
          rowKey="id"
          sortBy={sortBy}
          sortDirection={sortDirection}
          onSort={handleSort}
          emptyVariant="no-results"
          emptyTitle="No matching orders found"
          emptyDescription="Try searching with a different Order ID, customer name, or table number."
        />
      </div>
    </div>
  );
}