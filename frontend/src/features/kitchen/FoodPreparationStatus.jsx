import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { kitchenService } from '../../services/kitchenService';
import { socket } from '../../services/socket';

const STATIONS = ['All Stations', 'Main Kitchen', 'Beverage Station', 'Dessert Station'];

const STATUS_BADGE = {
  Queued: 'bg-slate-100 text-slate-700',
  Cooking: 'bg-amber-100 text-amber-700',
  Ready: 'bg-green-100 text-green-700',
  Delayed: 'bg-red-100 text-red-700',
};

export default function FoodPreparationStatus() {
  const navigate = useNavigate();
  const [queue, setQueue] = useState([]);
  const [station, setStation] = useState('All Stations');
  const [statusFilter, setStatusFilter] = useState('All Prep Statuses');
  const [, setTick] = useState(0);

  const load = async () => {
    const data = await kitchenService.getPrepQueue();
    setQueue(data);
  };

  useEffect(() => {
    load();
    const timer = setInterval(() => setTick((t) => t + 1), 30000);
    const onItem = () => load();
    socket.on('order_item:status_updated', onItem);
    return () => {
      clearInterval(timer);
      socket.off('order_item:status_updated', onItem);
    };
  }, []);

  const withDerivedDelay = useMemo(() => {
    return queue.map((item) => {
      const mins = Math.max(
        0,
        Math.floor((Date.now() - new Date(item.createdAt).getTime()) / 60000)
      );
      const isDelayed = mins > 15 && item.status !== 'Ready';
      return {
        ...item,
        elapsedMins: mins,
        displayStatus: isDelayed ? 'Delayed' : item.status,
      };
    });
  }, [queue]);

  const filtered = useMemo(
    () =>
      withDerivedDelay.filter((item) => {
        const matchStation = station === 'All Stations' || item.station === station;
        const matchStatus =
          statusFilter === 'All Prep Statuses' || item.displayStatus === statusFilter;
        return matchStation && matchStatus;
      }),
    [withDerivedDelay, station, statusFilter]
  );

  const stats = useMemo(
    () => ({
      queued: withDerivedDelay.filter((i) => i.displayStatus === 'Queued').length,
      cooking: withDerivedDelay.filter((i) => i.displayStatus === 'Cooking').length,
      ready: withDerivedDelay.filter((i) => i.displayStatus === 'Ready').length,
      delayed: withDerivedDelay.filter((i) => i.displayStatus === 'Delayed').length,
    }),
    [withDerivedDelay]
  );

  const updateRow = async (id, currentStatus) => {
    const next =
      currentStatus === 'Queued' || currentStatus === 'Delayed'
        ? 'Cooking'
        : 'Ready';
    await kitchenService.updateItemStatus(id, next);
    await load();
  };

  const actionLabel = (status) => {
    if (status === 'Queued' || status === 'Delayed') return 'Start Cooking';
    if (status === 'Cooking') return 'Mark Ready';
    return 'Served';
  };

  return (
    <div className="space-y-6">
      {/* Page Title (පොඩි breadcrumb line එක ඉවත් කර ඇත) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[20px] font-semibold text-[#334155]">
          Food Preparation Status
        </h1>
      </div>

      {/* Station Pills + Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {STATIONS.map((st) => (
            <button
              key={st}
              onClick={() => setStation(st)}
              className={`rounded-full px-4 py-1.5 text-[13px] font-medium ${
                station === st
                  ? 'bg-[#2563EB] text-white'
                  : 'border border-[#E2E8F0] bg-white text-[#64748B]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-[38px] rounded-md border border-[#CBD5E1] bg-white px-3 text-[13px]"
          >
            {['All Prep Statuses', 'Queued', 'Cooking', 'Ready', 'Delayed'].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <button
            onClick={() => navigate('/kitchen')}
            className="h-[38px] rounded-md border border-[#E2E8F0] bg-white px-4 text-[13px] font-medium text-[#334155]"
          >
            KDS Board View
          </button>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <PrepCard title="Queued Dishes" value={stats.queued} tone="blue" />
        <PrepCard title="Cooking Now" value={stats.cooking} tone="amber" />
        <PrepCard title="Ready to Serve" value={stats.ready} tone="green" />
        <PrepCard title="Delayed (>15m)" value={stats.delayed} tone="red" />
      </div>

      {/* Queue Table */}
      <div className="space-y-4 rounded-[10px] border border-[#E2E8F0] bg-white p-5">
        <div>
          <h2 className="text-[16px] font-semibold text-[#334155]">
            Live Dish Preparation Queue
          </h2>
          <p className="text-[12px] text-[#64748B]">
            Track and update individual dish preparation statuses across kitchen stations
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="bg-[#F1F5F9] text-[12px] uppercase tracking-wide text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Dish &amp; Qty</th>
                <th className="px-4 py-3">Order / Table</th>
                <th className="px-4 py-3">Station</th>
                <th className="px-4 py-3">Chef</th>
                <th className="px-4 py-3">Elapsed</th>
                <th className="px-4 py-3">Prep Status</th>
                <th className="px-4 py-3 text-right">Update</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id} className="border-b border-[#E2E8F0] hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-[#334155]">
                    {row.qty}x {row.dishName}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-medium text-[#2563EB]">#{row.orderId}</span>
                    <span className="text-[#64748B]"> · {row.tableLabel}</span>
                  </td>
                  <td className="px-4 py-3 text-[#64748B]">{row.station}</td>
                  <td className="px-4 py-3 text-[#64748B]">{row.chef}</td>
                  <td className="px-4 py-3 text-[#64748B]">{row.elapsedMins}m</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        STATUS_BADGE[row.displayStatus]
                      }`}
                    >
                      {row.displayStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => updateRow(row.id, row.displayStatus)}
                      className="rounded-md border border-[#E2E8F0] px-3 py-1.5 text-[12px] font-medium text-[#334155] hover:bg-slate-100"
                    >
                      {actionLabel(row.displayStatus)}
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-[13px] text-[#64748B]">
                    No dishes in preparation queue.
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

function PrepCard({ title, value, tone }) {
  const bg = {
    blue: 'bg-blue-100 text-blue-600',
    amber: 'bg-amber-100 text-amber-600',
    green: 'bg-green-100 text-green-600',
    red: 'bg-red-100 text-red-600',
  }[tone];
  return (
    <div className="flex items-center justify-between rounded-[10px] border border-[#E2E8F0] bg-white p-5">
      <div>
        <p className="text-[13px] font-medium text-[#64748B]">{title}</p>
        <p className="mt-1 text-[24px] font-semibold text-[#334155]">{value}</p>
      </div>
      <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${bg}`}>●</div>
    </div>
  );
}