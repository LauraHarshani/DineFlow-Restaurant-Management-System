import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { kitchenService } from '../../services/kitchenService';
import { socket } from '../../services/socket';

const STATIONS = ['All Stations', 'Main Kitchen', 'Beverage Station', 'Dessert Station'];

export default function KdsBoard() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [station, setStation] = useState('All Stations');
  const [tick, setTick] = useState(0);

  const load = async () => {
    const data = await kitchenService.getKitchenOrders();
    setOrders(data);
  };

  useEffect(() => {
    load();
    const interval = setInterval(() => setTick((t) => t + 1), 1000);
    socket.on('order:new', load);
    socket.on('order:status_updated', load);
    return () => {
      clearInterval(interval);
      socket.off('order:new', load);
      socket.off('order:status_updated', load);
    };
  }, []);

  const filteredOrders = useMemo(() => {
    if (station === 'All Stations') return orders;
    return orders.filter((o) => o.items.some((it) => it.station === station));
  }, [orders, station]);

  const newOrders = filteredOrders.filter((o) =>
    ['Confirmed', 'Sent to Kitchen', 'Pending'].includes(o.status)
  );
  const preparingOrders = filteredOrders.filter((o) => o.status === 'Preparing');
  const readyOrders = filteredOrders.filter((o) => o.status === 'Ready');

  const elapsedStr = (createdAt) => {
    const mins = Math.max(0, Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000));
    const secs = Math.floor(((Date.now() - new Date(createdAt).getTime()) % 60000) / 1000);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const isDelayed = (createdAt) =>
    (Date.now() - new Date(createdAt).getTime()) / 60000 > 15;

  return (
    <div className="space-y-6" data-tick={tick}>
      {/* Page Title + Preparation Status Button (පොඩි breadcrumb line එක ඉවත් කර ඇත) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[20px] font-semibold text-[#334155]">
          Kitchen Display System (KDS)
        </h1>
        <button
          onClick={() => navigate('/kitchen/preparation-status')}
          className="h-[40px] rounded-md border border-[#E2E8F0] bg-white px-4 text-[13px] font-medium text-[#334155] hover:bg-slate-50"
        >
          Preparation Status →
        </button>
      </div>

      {/* Station Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#E2E8F0] bg-white p-3">
        <div className="flex flex-wrap gap-2">
          {STATIONS.map((st) => (
            <button
              key={st}
              onClick={() => setStation(st)}
              className={`rounded-md px-4 py-2 text-[13px] font-medium ${
                station === st ? 'bg-[#2563EB] text-white' : 'bg-slate-100 text-[#64748B]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <p className="text-[13px] text-[#64748B]">
          New: <b>{newOrders.length}</b> · Preparing: <b>{preparingOrders.length}</b> · Ready:{' '}
          <b>{readyOrders.length}</b>
        </p>
      </div>

      {/* 3 Kanban Columns */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Column title="New Orders" dot="blue" count={newOrders.length}>
          {newOrders.map((order) => (
            <KdsCard
              key={order.id}
              order={order}
              elapsed={elapsedStr(order.createdAt)}
              delayed={isDelayed(order.createdAt)}
              station={station}
              actionLabel="Start Preparing"
              actionStyle="bg-[#2563EB] text-white"
              onAction={async () => {
                await kitchenService.startPreparing(order.id);
                load();
              }}
              onToggleItem={(itemIdx) => {
                setOrders((prev) =>
                  prev.map((o) =>
                    o.id === order.id
                      ? {
                          ...o,
                          items: o.items.map((it, idx) =>
                            idx === itemIdx ? { ...it, checked: !it.checked } : it
                          ),
                        }
                      : o
                  )
                );
              }}
            />
          ))}
        </Column>

        <Column title="Preparing Orders" dot="orange" count={preparingOrders.length}>
          {preparingOrders.map((order) => (
            <KdsCard
              key={order.id}
              order={order}
              elapsed={elapsedStr(order.createdAt)}
              delayed={isDelayed(order.createdAt)}
              station={station}
              actionLabel="Mark Order Ready"
              actionStyle="bg-amber-600 text-white"
              onAction={async () => {
                await kitchenService.markReady(order.id);
                load();
              }}
              onToggleItem={(itemIdx) => {
                setOrders((prev) =>
                  prev.map((o) =>
                    o.id === order.id
                      ? {
                          ...o,
                          items: o.items.map((it, idx) =>
                            idx === itemIdx ? { ...it, checked: !it.checked } : it
                          ),
                        }
                      : o
                  )
                );
              }}
            />
          ))}
        </Column>

        <Column title="Ready Orders" dot="green" count={readyOrders.length}>
          {readyOrders.map((order) => (
            <KdsCard
              key={order.id}
              order={order}
              elapsed={elapsedStr(order.createdAt)}
              delayed={false}
              station={station}
              actionLabel="Notify Waiter & Bump"
              actionStyle="bg-green-600 text-white"
              onAction={async () => {
                await kitchenService.notifyWaiter(order.id);
                load();
              }}
              onToggleItem={() => {}}
            />
          ))}
        </Column>
      </div>
    </div>
  );
}

function Column({ title, dot, count, children }) {
  const dotColor = {
    blue: 'bg-[#2563EB]',
    orange: 'bg-amber-500',
    green: 'bg-green-600',
  }[dot];

  return (
    <div className="space-y-4 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${dotColor}`} />
          <h2 className="text-[15px] font-semibold text-[#334155]">{title}</h2>
        </div>
        <span className="rounded-full border border-[#E2E8F0] bg-white px-2.5 py-0.5 text-[12px] font-medium text-[#64748B]">
          {count}
        </span>
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function KdsCard({
  order,
  elapsed,
  delayed,
  station,
  actionLabel,
  actionStyle,
  onAction,
  onToggleItem,
}) {
  const visibleItems =
    station === 'All Stations'
      ? order.items
      : order.items.filter((it) => it.station === station);

  return (
    <div
      className={`space-y-3 rounded-[10px] border bg-white p-4 ${
        delayed ? 'border-red-400 ring-1 ring-red-200' : 'border-[#E2E8F0]'
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-[14px] font-semibold text-[#334155]">#{order.id}</p>
            {order.urgent && (
              <span className="rounded bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-red-700">
                Urgent
              </span>
            )}
            {delayed && (
              <span className="rounded bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-red-700">
                Delayed
              </span>
            )}
          </div>
          <p className="text-[12px] text-[#64748B]">
            {order.tableId
              ? `Table ${order.tableId} (${order.type})`
              : `${order.type} ${order.counterNo || ''}`}
            {station !== 'All Stations' ? ` · ${station}` : ''}
          </p>
        </div>
        <span className={`text-[13px] font-semibold ${delayed ? 'text-red-600' : 'text-[#64748B]'}`}>
          {elapsed}
        </span>
      </div>

      <div className="space-y-2">
        {visibleItems.map((it, idx) => (
          <label
            key={`${it.id}-${idx}`}
            className={`flex cursor-pointer items-start gap-2 rounded-md border border-[#E2E8F0] p-2.5 text-[13px] ${
              it.checked ? 'bg-slate-50 text-slate-400 line-through' : 'text-[#334155]'
            }`}
          >
            <input
              type="checkbox"
              checked={!!it.checked}
              onChange={() => onToggleItem(idx)}
              className="mt-0.5 accent-[#2563EB]"
            />
            <div>
              <p className="font-medium">
                {it.qty}x {it.name}
              </p>
              {it.note && (
                <p className="text-[11px] text-[#64748B] no-underline">{it.note}</p>
              )}
            </div>
          </label>
        ))}
      </div>

      <button
        onClick={onAction}
        className={`h-[40px] w-full rounded-md text-[14px] font-medium ${actionStyle}`}
      >
        {actionLabel}
      </button>
    </div>
  );
}