import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { reservationService } from '../../services/reservationService';

const TIME_SLOTS = [
  { slot: '6:00 PM', status: 'Open' },
  { slot: '6:30 PM', status: 'Open' },
  { slot: '7:00 PM', status: 'Open' },
  { slot: '7:30 PM', status: '2 left' },
  { slot: '8:00 PM', status: 'Open' },
  { slot: '8:30 PM', status: 'Full' },
];

const PHONE_RE = /^(\+94|0)7\d{8}$/;

export default function NewReservation() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    customerName: 'Sanduni Wijesinghe',
    contactNumber: '+94 77 542 1980',
    email: '',
    date: '2026-12-07',
    guestCount: 4,
    timeSlot: '7:00 PM',
    tableId: 'T-03',
    notes: '',
    sendNotification: true,
  });
  const [tables, setTables] = useState([]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    let active = true;
    reservationService
      .getAvailability({
        date: form.date,
        timeSlot: form.timeSlot,
        guests: form.guestCount,
      })
      .then((res) => {
        if (!active) return;
        setTables(res.availableTables || []);
      });
    return () => {
      active = false;
    };
  }, [form.date, form.timeSlot, form.guestCount]);

  const selectedTable = useMemo(
    () => tables.find((t) => t.id === form.tableId),
    [tables, form.tableId]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.customerName.trim()) errs.customerName = 'Customer name is required';
    if (!form.contactNumber.trim()) errs.contactNumber = 'Contact number is required';
    else if (!PHONE_RE.test(form.contactNumber.replace(/\s+/g, ''))) {
      errs.contactNumber = 'Use +94 77 542 1980 or 0775421980';
    }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errs.email = 'Invalid email address';
    }
    if (!form.date) errs.date = 'Date is required';
    if (!form.guestCount || Number(form.guestCount) < 1) {
      errs.guestCount = 'Guests must be at least 1';
    }
    if (!form.tableId) errs.tableId = 'Select an available table';
    if (selectedTable && Number(form.guestCount) > selectedTable.seats) {
      errs.guestCount = `Table ${selectedTable.id} only seats ${selectedTable.seats} guests`;
    }

    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      await reservationService.createReservation({
        ...form,
        guestCount: Number(form.guestCount),
      });
      navigate('/tables/reservations');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <button
          onClick={() => navigate('/tables/reservations')}
          className="text-[13px] text-[#64748B] hover:text-[#334155]"
        >
          ← Back to Reservations
        </button>
        <h1 className="text-[20px] font-semibold text-[#334155]">New Reservation</h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-[10px] border border-[#E2E8F0] bg-white p-6 lg:col-span-2"
        >
          <div>
            <h2 className="text-[16px] font-semibold text-[#334155]">Guest &amp; Booking Details</h2>
            <p className="text-[13px] text-[#64748B]">
              Select an available time slot and assign a conflict-free table for the guest party.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="text-[13px] font-medium">Customer Name</label>
              <input
                value={form.customerName}
                onChange={(e) => update('customerName', e.target.value)}
                className="mt-1 h-[42px] w-full rounded-md border border-[#CBD5E1] px-3 text-[14px]"
              />
              {errors.customerName && (
                <p className="mt-1 text-[12px] text-red-600">{errors.customerName}</p>
              )}
            </div>
            <div>
              <label className="text-[13px] font-medium">Contact Number</label>
              <input
                value={form.contactNumber}
                onChange={(e) => update('contactNumber', e.target.value)}
                className="mt-1 h-[42px] w-full rounded-md border border-[#CBD5E1] px-3 text-[14px]"
              />
              {errors.contactNumber && (
                <p className="mt-1 text-[12px] text-red-600">{errors.contactNumber}</p>
              )}
            </div>
            <div>
              <label className="text-[13px] font-medium">Email (Optional)</label>
              <input
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                placeholder="guest@email.com"
                className="mt-1 h-[42px] w-full rounded-md border border-[#CBD5E1] px-3 text-[14px]"
              />
              {errors.email && <p className="mt-1 text-[12px] text-red-600">{errors.email}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="text-[13px] font-medium">Reservation Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => update('date', e.target.value)}
                className="mt-1 h-[42px] w-full rounded-md border border-[#CBD5E1] px-3 text-[14px]"
              />
            </div>
            <div>
              <label className="text-[13px] font-medium">Guest Count</label>
              <input
                type="number"
                min={1}
                value={form.guestCount}
                onChange={(e) => update('guestCount', e.target.value)}
                className="mt-1 h-[42px] w-full rounded-md border border-[#CBD5E1] px-3 text-[14px]"
              />
              {errors.guestCount && (
                <p className="mt-1 text-[12px] text-red-600">{errors.guestCount}</p>
              )}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[13px] font-medium">Available Time Slots</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {TIME_SLOTS.map(({ slot, status }) => {
                const full = status === 'Full';
                const selected = form.timeSlot === slot;
                return (
                  <button
                    type="button"
                    key={slot}
                    disabled={full}
                    onClick={() => update('timeSlot', slot)}
                    className={`flex items-center justify-between rounded-md border px-3 py-2.5 text-[13px] ${
                      selected
                        ? 'border-[#2563EB] bg-[#DBEAFE] font-semibold text-[#2563EB]'
                        : full
                        ? 'cursor-not-allowed border-[#E2E8F0] bg-slate-100 text-slate-400'
                        : 'border-[#E2E8F0] hover:bg-slate-50'
                    }`}
                  >
                    <span>{slot}</span>
                    <span className={`text-[11px] ${full ? 'text-slate-400' : 'text-green-600'}`}>
                      {selected ? 'Selected' : status}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[13px] font-medium">
              Assign Table (Conflict-Free for {form.timeSlot})
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {tables.map((t) => {
                const active = form.tableId === t.id;
                const tooSmall = Number(form.guestCount) > t.seats;
                return (
                  <button
                    type="button"
                    key={t.id}
                    disabled={tooSmall}
                    onClick={() => update('tableId', t.id)}
                    className={`flex items-center justify-between rounded-[10px] border p-4 text-left ${
                      active ? 'border-[#2563EB] bg-[#DBEAFE]/40' : 'border-[#E2E8F0]'
                    } ${tooSmall ? 'cursor-not-allowed opacity-50' : ''}`}
                  >
                    <div>
                      <p className="text-[14px] font-semibold text-[#334155]">
                        {t.id} · {t.seats} Seats
                      </p>
                      <p className="text-[12px] text-[#64748B]">
                        {t.zone} · {t.seats} Seats
                      </p>
                    </div>
                    <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-[11px] font-medium text-green-700">
                      Available
                    </span>
                  </button>
                );
              })}
              {tables.length === 0 && (
                <p className="text-[13px] text-amber-600">
                  No conflict-free tables available for this slot/guest count.
                </p>
              )}
            </div>
            {errors.tableId && <p className="mt-1 text-[12px] text-red-600">{errors.tableId}</p>}
          </div>

          <div>
            <label className="text-[13px] font-medium">Special Requests &amp; Occasion Notes</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
              placeholder="e.g. Anniversary dinner, high chair required, vegetarian menu..."
              className="mt-1 w-full rounded-md border border-[#CBD5E1] p-3 text-[14px]"
            />
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-md border border-[#E2E8F0] bg-slate-50 p-4">
            <div>
              <p className="text-[14px] font-medium">Send Confirmation Notification</p>
              <p className="text-[12px] text-[#64748B]">
                Automatically notify guest via SMS &amp; email upon booking
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.sendNotification}
              onChange={(e) => update('sendNotification', e.target.checked)}
              className="h-5 w-5 accent-[#2563EB]"
            />
          </label>

          <div className="flex justify-end gap-3 border-t border-[#E2E8F0] pt-3">
            <button
              type="button"
              onClick={() => navigate('/tables/reservations')}
              className="h-[40px] rounded-md border border-[#E2E8F0] px-4 text-[14px] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || tables.length === 0}
              className="h-[40px] rounded-md bg-[#2563EB] px-4 text-[14px] font-medium text-white disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Confirm Reservation'}
            </button>
          </div>
        </form>

        {/* Right Sticky Summary */}
        <div className="h-fit space-y-4 rounded-[10px] border border-[#E2E8F0] bg-white p-6 lg:sticky lg:top-6">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-[15px] font-semibold text-[#334155]">Booking Summary</h3>
              <p className="text-[12px] text-[#64748B]">Real-time conflict check</p>
            </div>
            <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-[11px] font-medium text-green-700">
              No Conflicts
            </span>
          </div>

          <div className="space-y-2 rounded-[10px] border border-[#E2E8F0] bg-slate-50 p-4 text-[13px]">
            <Row label="Guest" value={form.customerName || '—'} />
            <Row label="Contact" value={form.contactNumber || '—'} />
            <Row label="Date & Slot" value={`${form.date} · ${form.timeSlot}`} highlight />
            <Row label="Party Size" value={`${form.guestCount} Guests`} />
            <Row
              label="Assigned Table"
              value={selectedTable ? `${selectedTable.id} · ${selectedTable.zone}` : 'Not selected'}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, highlight }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[#64748B]">{label}</span>
      <span className={`text-right font-medium ${highlight ? 'text-[#2563EB]' : 'text-[#334155]'}`}>
        {value}
      </span>
    </div>
  );
}