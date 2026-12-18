import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderService } from '../../services/orderService';
import { socket } from '../../services/socket';

const STATUS_STYLE = {
  Pending: 'bg-slate-100 text-slate-700',
  Confirmed: 'bg-blue-100 text-blue-700',
  'Sent to Kitchen': 'bg-indigo-100 text-indigo-700',
  Preparing: 'bg-amber-100 text-amber-700',
  'Partially Ready': 'bg-amber-100 text-amber-700',
  Ready: 'bg-green-100 text-green-700',
  Served: 'bg-emerald-100 text-emerald-700',
  Completed: 'bg-slate-200 text-slate-700',
  Cancelled: 'bg-red-100 text-red-700',
};

export default function OrdersList() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [tab, setTab] = useState('active');
  const [typeFilter, setTypeFilter] = useState('All Order Types');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    setLoading(true);
    const data = await orderService.getOrders();
    setOrders(data);
    setLoading(false);
  };

  useEffect(() => {
    loadOrders();
    const refresh = () => loadOrders();
    socket.on('order:new', refresh);
    socket.on('order:status_updated', refresh);
    return () => {
      socket.off('order:new', refresh);
      socket.off('order:status_updated', refresh);
    };
  }, []);

  const activeOrders = useMemo(
    () => orders.filter((o) => !['Completed', 'Cancelled'].includes(o.status)),
    [orders]
  );
  const historyOrders = useMemo(
    () => orders.filter((o) => ['Completed', 'Cancelled'].includes(o.status)),
    [orders]
  );

  const stats = useMemo(() => {
    const active = activeOrders.length;
    const preparing = activeOrders.filter((o) =>
      ['Preparing', 'Sent to Kitchen'].includes(o.status)
    ).length;
    const ready = activeOrders.filter((o) => o.status === 'Ready').length;
    const revenue = historyOrders.reduce((sum, o) => sum + (o.total || 0), 0) || 186450;
    const dineIn = activeOrders.filter((o) => o.type === 'Dine-in').length;
    const takeaway = activeOrders.filter((o) => o.type === 'Takeaway').length;
    const delivery = activeOrders.filter((o) => o.type === 'Delivery').length;
    return { active, preparing, ready, revenue, dineIn, takeaway, delivery };
  }, [activeOrders, historyOrders]);

  const filtered = useMemo(() => {
    const base = tab === 'active' ? activeOrders : historyOrders;
    return base.filter((o) => {
      const matchType = typeFilter === 'All Order Types' || o.type === typeFilter;
      const matchStatus = statusFilter === 'All Statuses' || o.status === statusFilter;
      return matchType && matchStatus;
    });
  }, [tab, activeOrders, historyOrders, typeFilter, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Page Title + Create Order Button (පොඩි breadcrumb line එක ඉවත් කර ඇත) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[20px] font-semibold text-[#334155]">Orders</h1>
        <button
          onClick={() => navigate('/orders/create')}
          className="h-[40px] rounded-md bg-[#2563EB] px-4 text-[14px] font-medium text-white hover:bg-[#1D4ED8]"
        >
          🛒 Create Order
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setTab('active')}
          className={`rounded-md px-4 py-2 text-[13px] font-medium ${
            tab === 'active'
              ? 'bg-[#2563EB] text-white'
              : 'border border-[#E2E8F0] bg-white text-[#334155]'
          }`}
        >
          Active Orders
        </button>
        <button
          onClick={() => setTab('history')}
          className={`rounded-md px-4 py-2 text-[13px] font-medium ${
            tab === 'history'
              ? 'bg-[#2563EB] text-white'
              : 'border border-[#E2E8F0] bg-white text-[#334155]'
          }`}
        >
          Order History
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Active Orders"
          value={stats.active}
          sub={`${stats.dineIn} Dine-in · ${stats.takeaway} Takeaway · ${stats.delivery} Delivery`}
        />
        <StatCard title="In Kitchen (Preparing)" value={stats.preparing} sub="Avg prep time: 11m" />
        <StatCard title="Ready to Serve" value={stats.ready} sub="Waiters notified" />
        <StatCard
          title="Today's Revenue"
          value={`LKR ${stats.revenue.toLocaleString()}`}
          sub="Across 52 completed orders"
        />
      </div>

      {/* Orders Table */}
      <div className="space-y-4 rounded-[10px] border border-[#E2E8F0] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-3">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="h-[38px] rounded-md border border-[#CBD5E1] bg-white px-3 text-[13px]"
            >
              {['All Order Types', 'Dine-in', 'Takeaway', 'Delivery'].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-[38px] rounded-md border border-[#CBD5E1] bg-white px-3 text-[13px]"
            >
              {[
                'All Statuses',
                'Pending',
                'Confirmed',
                'Sent to Kitchen',
                'Preparing',
                'Partially Ready',
                'Ready',
                'Served',
                'Completed',
                'Cancelled',
              ].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <span className="text-[12px] text-[#64748B]">
            Click any order to track status or update items
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="bg-[#F1F5F9] text-[13px] text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Type &amp; Table</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id} className="border-b border-[#E2E8F0] hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => navigate(`/orders/${o.id}`)}
                        className="font-semibold text-[#2563EB] hover:underline"
                      >
                        #{o.id}
                      </button>
                      {o.source === 'QR' && (
                        <span className="rounded bg-purple-100 px-1.5 py-0.5 text-[10px] font-semibold text-purple-700">
                          QR Order
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#334155]">{o.type}</p>
                    <p className="text-[12px] text-[#64748B]">
                      {o.tableId
                        ? `Table ${o.tableId}`
                        : o.counterNo
                        ? `Counter ${o.counterNo}`
                        : '—'}{' '}
                      · {o.time}
                    </p>
                  </td>
                  <td className="max-w-xs px-4 py-3 text-[13px] text-[#64748B]">
                    {o.items.map((it) => `${it.qty}x ${it.name}`).join(', ')}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#334155]">
                    LKR {Number(o.total).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[12px] font-medium ${
                        STATUS_STYLE[o.status] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {o.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => navigate(`/orders/${o.id}`)}
                      className="rounded-md border border-[#E2E8F0] px-3 py-1.5 text-[13px] font-medium hover:bg-slate-50"
                    >
                      Track / Edit
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[13px] text-[#64748B]">
                    No orders found for this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, sub }) {
  return (
    <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-5">
      <p className="text-[13px] font-medium text-[#64748B]">{title}</p>
      <p className="mt-1 text-[22px] font-semibold text-[#334155]">{value}</p>
      <p className="mt-1 text-[12px] text-[#64748B]">{sub}</p>
    </div>
  );
}