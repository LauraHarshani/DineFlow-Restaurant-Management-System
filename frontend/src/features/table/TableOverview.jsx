import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { tableService } from '../../services/tableService';
import { socket } from '../../services/socket';

const STATUS_STYLE = {
  Available: 'bg-green-100 text-green-700',
  Occupied: 'bg-red-100 text-red-700',
  Reserved: 'bg-blue-100 text-blue-700',
  Cleaning: 'bg-amber-100 text-amber-700',
};

const ZONES = ['All Floor Zones', 'Main Dining', 'Window Booth', 'Garden Patio', 'Private Lounge'];

export default function TableOverview() {
  const navigate = useNavigate();
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [zoneFilter, setZoneFilter] = useState('All Floor Zones');
  const [viewMode, setViewMode] = useState('grid');
  const [manageTable, setManageTable] = useState(null);
  const [combineOpen, setCombineOpen] = useState(false);
  const [selectedCombine, setSelectedCombine] = useState([]);
  const [toast, setToast] = useState('');

  const loadTables = async () => {
    setLoading(true);
    const data = await tableService.getTables();
    setTables(data);
    setLoading(false);
  };

  useEffect(() => {
    loadTables();
    const onStatus = () => loadTables();
    socket.on('table:status_updated', onStatus);
    return () => socket.off('table:status_updated', onStatus);
  }, []);

  const stats = useMemo(
    () => ({
      available: tables.filter((t) => t.status === 'Available').length,
      occupied: tables.filter((t) => t.status === 'Occupied').length,
      reserved: tables.filter((t) => t.status === 'Reserved').length,
      cleaning: tables.filter((t) => t.status === 'Cleaning').length,
    }),
    [tables]
  );

  const filtered = useMemo(
    () =>
      tables.filter((t) => {
        const matchStatus = statusFilter === 'All' || t.status === statusFilter;
        const matchZone = zoneFilter === 'All Floor Zones' || t.zone === zoneFilter;
        return matchStatus && matchZone;
      }),
    [tables, statusFilter, zoneFilter]
  );

  const handleStatusChange = async (id, status) => {
    await tableService.updateStatus(id, status);
    setManageTable(null);
    setToast(`Table ${id} marked as ${status}`);
    await loadTables();
  };

  const handleCombine = async () => {
    if (selectedCombine.length < 2) return;
    await tableService.combineTables(selectedCombine);
    setCombineOpen(false);
    setSelectedCombine([]);
    setToast('Tables combined successfully');
    await loadTables();
  };

  return (
    <div className="space-y-6">
      {/* Page Title + Tabs + Actions (පොඩි breadcrumb line එක ඉවත් කර ඇත) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-semibold text-[#334155]">
            Tables &amp; Reservations
          </h1>
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white p-1 w-fit">
            <button className="rounded-md bg-[#2563EB] px-4 py-2 text-[14px] font-medium text-white">
              Table Overview
            </button>
            <button
              onClick={() => navigate('/tables/reservations')}
              className="rounded-md px-4 py-2 text-[14px] font-medium text-[#334155] hover:bg-slate-50"
            >
              Reservations
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setCombineOpen(true)}
            className="h-[40px] rounded-md border border-[#E2E8F0] bg-white px-4 text-[14px] font-medium text-[#334155] hover:bg-slate-50"
          >
            ⛓ Combine Tables
          </button>
          <button
            onClick={() => navigate('/tables/add')}
            className="h-[40px] rounded-md bg-[#2563EB] px-4 text-[14px] font-medium text-white hover:bg-[#1D4ED8]"
          >
            + Add Table
          </button>
        </div>
      </div>

      <div className="text-[13px] text-[#64748B]">
        {loading ? 'Loading tables...' : `${filtered.length} tables shown`}
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Available Tables"
          value={stats.available}
          sub="Ready for walk-in seating"
          icon="✓"
          tone="green"
        />
        <StatCard
          title="Occupied Tables"
          value={stats.occupied}
          sub="Active dine-in orders"
          icon="🍴"
          tone="red"
        />
        <StatCard
          title="Reserved Tables"
          value={stats.reserved}
          sub="Next arrival at 7:00 PM"
          icon="🪑"
          tone="blue"
        />
        <StatCard
          title="Needs Cleaning"
          value={stats.cleaning}
          sub="Awaiting table reset"
          icon="🧹"
          tone="amber"
        />
      </div>

      {/* Filter + Grid/List Card */}
      <div className="space-y-5 rounded-[10px] border border-[#E2E8F0] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {['All', 'Available', 'Occupied', 'Reserved', 'Cleaning'].map((st) => {
              const count =
                st === 'All' ? tables.length : tables.filter((t) => t.status === st).length;
              return (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium ${
                    statusFilter === st
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-slate-100 text-[#64748B] hover:bg-slate-200'
                  }`}
                >
                  {st === 'All' ? `All (${count})` : st}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <select
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="h-[40px] rounded-md border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#334155]"
            >
              {ZONES.map((z) => (
                <option key={z}>{z}</option>
              ))}
            </select>
            <div className="flex overflow-hidden rounded-md border border-[#E2E8F0]">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-2 text-[13px] ${
                  viewMode === 'grid'
                    ? 'bg-[#DBEAFE] font-medium text-[#2563EB]'
                    : 'bg-white text-[#64748B]'
                }`}
              >
                Floor Grid
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-2 text-[13px] ${
                  viewMode === 'list'
                    ? 'bg-[#DBEAFE] font-medium text-[#2563EB]'
                    : 'bg-white text-[#64748B]'
                }`}
              >
                Table List
              </button>
            </div>
          </div>
        </div>

        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((table) => (
              <div
                key={table.id}
                className="flex flex-col justify-between rounded-[10px] border border-[#E2E8F0] bg-white p-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[15px] font-semibold text-[#334155]">
                      {table.id}{' '}
                      <span className="text-[12px] font-normal text-[#64748B]">
                        · {table.seats} Seats
                      </span>
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        STATUS_STYLE[table.status]
                      }`}
                    >
                      {table.status}
                    </span>
                  </div>
                  <p className="mt-2 text-[13px] font-medium text-[#334155]">{table.zone}</p>
                  <p className="mt-1 text-[12px] text-[#64748B]">{table.note}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[#E2E8F0] pt-3">
                  <span className="text-[12px] text-[#64748B]">{table.waiter}</span>
                  <button
                    onClick={() => setManageTable(table)}
                    className="text-[13px] font-medium text-[#2563EB] hover:underline"
                  >
                    Manage →
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead className="bg-[#F1F5F9] text-[13px] text-[#64748B]">
                <tr>
                  <th className="px-4 py-3">Table</th>
                  <th className="px-4 py-3">Seats</th>
                  <th className="px-4 py-3">Zone</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Waiter</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id} className="border-b border-[#E2E8F0] hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-[#2563EB]">{t.id}</td>
                    <td className="px-4 py-3">{t.seats} Seats</td>
                    <td className="px-4 py-3">{t.zone}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          STATUS_STYLE[t.status]
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">{t.waiter}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setManageTable(t)}
                        className="font-medium text-[#2563EB]"
                      >
                        Manage →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Manage Table Modal */}
      {manageTable && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md space-y-4 rounded-[10px] bg-white p-6">
            <div>
              <h3 className="text-[16px] font-semibold text-[#334155]">
                Manage {manageTable.id} · {manageTable.zone}
              </h3>
              <p className="text-[12px] text-[#64748B]">{manageTable.note}</p>
            </div>
            <div>
              <p className="mb-2 text-[13px] font-medium text-[#334155]">Update Table Status</p>
              <div className="grid grid-cols-2 gap-2">
                {['Available', 'Occupied', 'Reserved', 'Cleaning'].map((st) => (
                  <button
                    key={st}
                    onClick={() => handleStatusChange(manageTable.id, st)}
                    className={`rounded-md border px-3 py-2 text-[13px] font-medium ${
                      manageTable.status === st
                        ? 'border-[#2563EB] bg-[#DBEAFE] text-[#2563EB]'
                        : 'border-[#E2E8F0] text-[#334155] hover:bg-slate-50'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap justify-between gap-2 border-t border-[#E2E8F0] pt-3">
              <button
                onClick={() => navigate(`/orders/create?tableId=${manageTable.id}`)}
                className="h-[38px] rounded-md bg-[#2563EB] px-3 text-[13px] font-medium text-white"
              >
                + Create Order
              </button>
              <button
                onClick={() => setManageTable(null)}
                className="h-[38px] rounded-md border border-[#E2E8F0] px-4 text-[13px] font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Combine Tables Modal */}
      {combineOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg space-y-4 rounded-[10px] bg-white p-6">
            <h3 className="text-[16px] font-semibold text-[#334155]">Combine Tables</h3>
            <p className="text-[13px] text-[#64748B]">
              Select 2 or more available tables to combine for larger groups.
            </p>
            <div className="grid max-h-60 grid-cols-2 gap-2 overflow-y-auto">
              {tables
                .filter((t) => t.status === 'Available')
                .map((t) => {
                  const checked = selectedCombine.includes(t.id);
                  return (
                    <label
                      key={t.id}
                      className={`flex cursor-pointer items-center justify-between rounded-md border p-3 ${
                        checked ? 'border-[#2563EB] bg-[#DBEAFE]' : 'border-[#E2E8F0]'
                      }`}
                    >
                      <span className="text-[13px] font-medium">
                        {t.id} · {t.seats} Seats
                      </span>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedCombine((prev) =>
                            checked ? prev.filter((x) => x !== t.id) : [...prev, t.id]
                          )
                        }
                      />
                    </label>
                  );
                })}
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setCombineOpen(false)}
                className="h-[40px] rounded-md border border-[#E2E8F0] px-4 text-[14px] font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleCombine}
                disabled={selectedCombine.length < 2}
                className="h-[40px] rounded-md bg-[#2563EB] px-4 text-[14px] font-medium text-white disabled:opacity-50"
              >
                Combine ({selectedCombine.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 right-6 rounded-md bg-[#334155] px-4 py-2 text-[13px] text-white shadow">
          {toast}
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, sub, icon, tone }) {
  const tones = {
    green: 'bg-green-100 text-green-600',
    red: 'bg-red-100 text-red-600',
    blue: 'bg-blue-100 text-blue-600',
    amber: 'bg-amber-100 text-amber-600',
  };
  return (
    <div className="flex items-center justify-between rounded-[10px] border border-[#E2E8F0] bg-white p-5">
      <div>
        <p className="text-[13px] font-medium text-[#64748B]">{title}</p>
        <p className="mt-1 text-[24px] font-semibold text-[#334155]">{value}</p>
        <p className="mt-1 text-[12px] text-[#64748B]">{sub}</p>
      </div>
      <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${tones[tone]}`}>
        {icon}
      </div>
    </div>
  );
}