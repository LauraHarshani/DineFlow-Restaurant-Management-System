import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { reservationService } from '../../services/reservationService';

const BADGE = {
  Pending: 'bg-amber-100 text-amber-700',
  Confirmed: 'bg-blue-100 text-blue-700',
  'Checked-in': 'bg-green-100 text-green-700',
  Cancelled: 'bg-red-100 text-red-700',
  Rejected: 'bg-red-100 text-red-700',
  'No-show': 'bg-red-100 text-red-700',
  Completed: 'bg-slate-200 text-slate-700',
};

export default function ReservationsDashboard() {
  const navigate = useNavigate();
  const [reservations, setReservations] = useState([]);
  const [tab, setTab] = useState('upcoming');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [selected, setSelected] = useState(null);

  const load = async () => {
    const data = await reservationService.getReservations();
    setReservations(data);
  };

  useEffect(() => {
    load();
  }, []);

  const stats = useMemo(
    () => ({
      total: reservations.length,
      pending: reservations.filter((r) => r.status === 'Pending').length,
      checkedIn: reservations.filter((r) => r.status === 'Checked-in').length,
      noShow: reservations.filter((r) => ['No-show', 'Cancelled'].includes(r.status)).length,
    }),
    [reservations]
  );

  const filtered = useMemo(() => {
    return reservations.filter((r) => {
      const matchStatus = statusFilter === 'All Statuses' || r.status === statusFilter;
      const isHistory = ['Completed', 'Cancelled', 'Rejected', 'No-show'].includes(r.status);
      const matchTab = tab === 'history' ? isHistory : !isHistory;
      return matchStatus && matchTab;
    });
  }, [reservations, statusFilter, tab]);

  const updateStatus = async (id, status) => {
    await reservationService.updateStatus(id, status);
    setSelected(null);
    await load();
  };

  return (
    <div className="space-y-6">
      {/* Page Title + Tabs + New Reservation Button (පොඩි breadcrumb line එක ඉවත් කර ඇත) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-semibold text-[#334155]">
            Tables &amp; Reservations
          </h1>
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white p-1 w-fit">
            <button
              onClick={() => navigate('/tables')}
              className="rounded-md px-4 py-2 text-[14px] font-medium text-[#334155] hover:bg-slate-50"
            >
              Table Overview
            </button>
            <button className="rounded-md bg-[#2563EB] px-4 py-2 text-[14px] font-medium text-white">
              Reservations
            </button>
          </div>
        </div>

        <button
          onClick={() => navigate('/tables/reservations/new')}
          className="h-[40px] rounded-md bg-[#2563EB] px-4 text-[14px] font-medium text-white"
        >
          + New Reservation
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Kpi title="Today's Bookings" value={stats.total} sub="74 total expected guests" tone="blue" />
        <Kpi title="Pending Approval" value={stats.pending} sub="Awaiting staff confirmation" tone="amber" />
        <Kpi title="Checked-in" value={stats.checkedIn} sub="Seated at assigned tables" tone="green" />
        <Kpi
          title="No-Show / Cancelled"
          value={stats.noShow}
          sub="Tables released automatically"
          tone="red"
        />
      </div>

      <div className="space-y-4 rounded-[10px] border border-[#E2E8F0] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
          <div className="flex gap-5">
            <button
              onClick={() => setTab('upcoming')}
              className={`pb-2 text-[14px] font-medium ${
                tab === 'upcoming'
                  ? 'border-b-2 border-[#2563EB] text-[#2563EB]'
                  : 'text-[#64748B]'
              }`}
            >
              Upcoming &amp; Today
            </button>
            <button
              onClick={() => setTab('history')}
              className={`pb-2 text-[14px] font-medium ${
                tab === 'history'
                  ? 'border-b-2 border-[#2563EB] text-[#2563EB]'
                  : 'text-[#64748B]'
              }`}
            >
              Reservation History
            </button>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-[38px] rounded-md border border-[#CBD5E1] bg-white px-3 text-[13px]"
          >
            {[
              'All Statuses',
              'Pending',
              'Confirmed',
              'Checked-in',
              'Cancelled',
              'Rejected',
              'No-show',
              'Completed',
            ].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="bg-[#F1F5F9] text-[13px] text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Res ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Date &amp; Time</th>
                <th className="px-4 py-3">Guests</th>
                <th className="px-4 py-3">Table</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-b border-[#E2E8F0] hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-[#2563EB]">#{r.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#334155]">{r.customerName}</p>
                    <p className="text-[12px] text-[#64748B]">{r.contactNumber}</p>
                  </td>
                  <td className="px-4 py-3">
                    {r.date} · {r.time}
                  </td>
                  <td className="px-4 py-3">{r.guests} Guests</td>
                  <td className="px-4 py-3">{r.tableId}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[12px] font-medium ${
                        BADGE[r.status]
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setSelected(r)}
                      className="rounded-md border border-[#E2E8F0] px-3 py-1.5 text-[13px] font-medium hover:bg-slate-50"
                    >
                      Details
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-[13px] text-[#64748B]">
                    No reservations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md space-y-4 rounded-[10px] bg-white p-6">
            <h3 className="text-[16px] font-semibold text-[#334155]">
              #{selected.id} · {selected.customerName}
            </h3>
            <p className="text-[13px] text-[#64748B]">
              {selected.date} at {selected.time} · {selected.guests} guests · Table {selected.tableId}
            </p>
            <p className="text-[13px] text-[#334155]">Contact: {selected.contactNumber}</p>
            <div className="flex flex-wrap gap-2 border-t border-[#E2E8F0] pt-3">
              <button
                onClick={() => updateStatus(selected.id, 'Confirmed')}
                className="rounded-md bg-[#2563EB] px-3 py-2 text-[13px] font-medium text-white"
              >
                Confirm
              </button>
              <button
                onClick={() => updateStatus(selected.id, 'Checked-in')}
                className="rounded-md bg-green-600 px-3 py-2 text-[13px] font-medium text-white"
              >
                Check-in
              </button>
              <button
                onClick={() => updateStatus(selected.id, 'Rejected')}
                className="rounded-md bg-red-600 px-3 py-2 text-[13px] font-medium text-white"
              >
                Reject
              </button>
              <button
                onClick={() => updateStatus(selected.id, 'No-show')}
                className="rounded-md bg-slate-600 px-3 py-2 text-[13px] font-medium text-white"
              >
                No-show
              </button>
              <button
                onClick={() => setSelected(null)}
                className="ml-auto rounded-md border border-[#E2E8F0] px-3 py-2 text-[13px] font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Kpi({ title, value, sub, tone }) {
  const styles = {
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
        <p className="mt-1 text-[12px] text-[#64748B]">{sub}</p>
      </div>
      <div className={`flex h-9 w-9 items-center justify-center rounded-lg text-[14px] ${styles}`}>
        ●
      </div>
    </div>
  );
}