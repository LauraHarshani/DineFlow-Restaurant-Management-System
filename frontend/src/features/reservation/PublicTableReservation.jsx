import { useEffect, useMemo, useState } from 'react';
import { reservationService } from '../../services/reservationService';

const TIME_SLOTS = ['6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM', '8:00 PM'];
const PARTY_SIZES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

const formatInputDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  const weekday = d.toLocaleDateString('en-US', { weekday: 'short' });
  const day = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleDateString('en-GB', { month: 'short' });
  const year = d.getFullYear();
  return `${weekday}, ${day} ${month} ${year}`;
};

const formatFullDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const PHONE_RE = /^(\+94|0)?7\d{8}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function PublicTableReservation() {
  const [form, setForm] = useState({
    date: '2026-12-26',
    partySize: 2,
    timeSlot: '7:00 PM',
    fullName: '',
    email: '',
    phone: '',
    specialRequests: '',
  });

  const [availableTables, setAvailableTables] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [successRes, setSuccessRes] = useState(null);

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
    setSuccessRes(null);
  };

  // Check conflict-free table availability whenever date / time / party size changes
  useEffect(() => {
    let active = true;
    setLoadingSlots(true);

    reservationService
      .getAvailability({
        date: form.date,
        timeSlot: form.timeSlot,
        guests: form.partySize,
      })
      .then((res) => {
        if (!active) return;
        setAvailableTables(res?.availableTables || []);
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });

    return () => {
      active = false;
    };
  }, [form.date, form.timeSlot, form.partySize]);

  const slotUnavailable = useMemo(() => {
    return loadingSlots || availableTables.length === 0;
  }, [loadingSlots, availableTables.length]);

  const validate = () => {
    const errs = {};
    if (!form.date) errs.date = 'Select a date';
    if (!form.timeSlot) errs.timeSlot = 'Select a time';
    if (!form.fullName.trim()) errs.fullName = 'Full name is required';
    if (!form.email.trim()) {
      errs.email = 'Email address is required';
    } else if (!EMAIL_RE.test(form.email.trim())) {
      errs.email = 'Enter a valid email address';
    }
    const cleanPhone = form.phone.replace(/\s+/g, '');
    if (!cleanPhone) {
      errs.phone = 'Phone number is required';
    } else if (!PHONE_RE.test(cleanPhone)) {
      errs.phone = 'Enter a valid Sri Lankan number (e.g. 077 123 4567)';
    }
    if (availableTables.length === 0) {
      errs.timeSlot = 'No tables available for this date, time and party size';
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      // Auto-assign first conflict-free table matching party size
      const assignedTable =
        availableTables.find((t) => t.seats >= form.partySize) || availableTables[0];

      const created = await reservationService.createReservation({
        customerName: form.fullName.trim(),
        contactNumber: form.phone.trim(),
        email: form.email.trim(),
        date: form.date,
        timeSlot: form.timeSlot,
        guestCount: Number(form.partySize),
        tableId: assignedTable?.id || 'T-03',
        notes: form.specialRequests.trim(),
        sendNotification: true,
      });

      setSuccessRes(created);
    } catch {
      setErrors({ submit: 'Could not submit reservation. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-6 py-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Hero Header */}
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DBEAFE] px-3 py-1 text-[11px] font-semibold tracking-wider text-[#2563EB]">
            📅 ONLINE RESERVATIONS
          </span>
          <h1 className="text-[30px] font-bold leading-tight text-[#0F172A]">
            Reserve a table
          </h1>
          <p className="text-[14px] text-[#64748B]">
            Choose a date and time, then tell us who&apos;s coming.
          </p>
        </div>

        {/* Success Banner */}
        {successRes && (
          <div className="rounded-[10px] border border-green-200 bg-green-50 p-4 text-[14px] text-green-800">
            <p className="font-semibold">
              Reservation request received (#{successRes.id}) 🎉
            </p>
            <p className="mt-1 text-[13px]">
              We received your request for {formatFullDate(form.date)} at {form.timeSlot} for{' '}
              {form.partySize} guests. Our team will confirm shortly.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Form Card */}
          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-[10px] border border-[#E2E8F0] bg-white p-6 lg:col-span-8"
          >
            {/* Section 1: Date / Party / Time */}
            <div className="space-y-4">
              <div>
                <h2 className="text-[16px] font-semibold text-[#334155]">
                  When are you joining us?
                </h2>
                <p className="text-[12px] text-[#64748B]">
                  Select a date, party size and time. Times are shown in Sri Lanka time.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Date Picker */}
                <div>
                  <label className="text-[13px] font-medium text-[#334155]">Date</label>
                  <div className="relative mt-1">
                    <div className="flex h-[42px] w-full items-center justify-between rounded-md border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#334155]">
                      <span className="flex items-center gap-2">
                        <span className="text-[#64748B]">📅</span>
                        {formatInputDate(form.date)}
                      </span>
                      <span className="text-[#64748B]">▾</span>
                    </div>
                    <input
                      type="date"
                      value={form.date}
                      onChange={(e) => update('date', e.target.value)}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                  </div>
                  {errors.date && (
                    <p className="mt-1 text-[12px] text-red-600">{errors.date}</p>
                  )}
                </div>

                {/* Party Size */}
                <div>
                  <label className="text-[13px] font-medium text-[#334155]">
                    Party size
                  </label>
                  <div className="relative mt-1">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]">
                      👥
                    </span>
                    <select
                      value={form.partySize}
                      onChange={(e) => update('partySize', Number(e.target.value))}
                      className="h-[42px] w-full appearance-none rounded-md border border-[#CBD5E1] bg-white pl-9 pr-8 text-[13px] text-[#334155] focus:border-[#2563EB] focus:outline-none"
                    >
                      {PARTY_SIZES.map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'guest' : 'guests'}
                        </option>
                      ))}
                    </select>
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]">
                      ▾
                    </span>
                  </div>
                </div>
              </div>

              {/* Available Times */}
              <div>
                <label className="text-[13px] font-medium text-[#334155]">
                  Available times
                </label>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {TIME_SLOTS.map((slot) => {
                    const selected = form.timeSlot === slot;
                    return (
                      <button
                        type="button"
                        key={slot}
                        disabled={loadingSlots}
                        onClick={() => update('timeSlot', slot)}
                        className={`h-[38px] rounded-md border text-[13px] font-medium transition ${
                          selected
                            ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                            : 'border-[#E2E8F0] bg-white text-[#334155] hover:border-slate-300'
                        }`}
                      >
                        {selected ? `✓ ${slot}` : slot}
                      </button>
                    );
                  })}
                </div>
                {errors.timeSlot && (
                  <p className="mt-1 text-[12px] text-red-600">{errors.timeSlot}</p>
                )}
                {!loadingSlots && availableTables.length > 0 && (
                  <p className="mt-1 text-[12px] text-green-600">
                    Conflict-free tables available: {availableTables.map((t) => t.id).join(', ')}
                  </p>
                )}
              </div>
            </div>

            {/* Divider */}
            <hr className="border-[#E2E8F0]" />

            {/* Section 2: Guest Details */}
            <div className="space-y-4">
              <div>
                <h2 className="text-[16px] font-semibold text-[#334155]">Guest details</h2>
                <p className="text-[12px] text-[#64748B]">
                  We&apos;ll use these details to contact you about your reservation.
                </p>
              </div>

              {/* Full name */}
              <div>
                <label className="text-[13px] font-medium text-[#334155]">Full name</label>
                <input
                  value={form.fullName}
                  onChange={(e) => update('fullName', e.target.value)}
                  placeholder="Enter your full name"
                  className="mt-1 h-[42px] w-full rounded-md border border-[#CBD5E1] px-3 text-[13px] text-[#334155] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                />
                {errors.fullName && (
                  <p className="mt-1 text-[12px] text-red-600">{errors.fullName}</p>
                )}
              </div>

              {/* Email + Phone */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-[13px] font-medium text-[#334155]">
                    Email address
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => update('email', e.target.value)}
                    placeholder="e.g. name@example.com"
                    className="mt-1 h-[42px] w-full rounded-md border border-[#CBD5E1] px-3 text-[13px] text-[#334155] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-[12px] text-red-600">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label className="text-[13px] font-medium text-[#334155]">
                    Phone number
                  </label>
                  <input
                    value={form.phone}
                    onChange={(e) => update('phone', e.target.value)}
                    placeholder="e.g. 077 123 4567"
                    className="mt-1 h-[42px] w-full rounded-md border border-[#CBD5E1] px-3 text-[13px] text-[#334155] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-[12px] text-red-600">{errors.phone}</p>
                  )}
                </div>
              </div>

              {/* Special requests */}
              <div>
                <label className="text-[13px] font-medium text-[#334155]">
                  Special requests{' '}
                  <span className="font-normal text-[#64748B]">Optional</span>
                </label>
                <textarea
                  rows={3}
                  value={form.specialRequests}
                  onChange={(e) => update('specialRequests', e.target.value)}
                  placeholder="Any allergies, accessibility needs or special occasions?"
                  className="mt-1 w-full rounded-md border border-[#CBD5E1] p-3 text-[13px] text-[#334155] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </div>

            {errors.submit && (
              <div className="rounded-md bg-red-50 p-3 text-[13px] text-red-600">
                {errors.submit}
              </div>
            )}

            {/* Bottom Action Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
              <p className="text-[11px] text-[#64748B]">
                All fields are required unless marked optional.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="h-[40px] rounded-md bg-[#2563EB] px-5 text-[14px] font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-60"
              >
                {submitting ? 'Sending request...' : 'Request reservation →'}
              </button>
            </div>
          </form>

          {/* Right Sticky Summary */}
          <div className="space-y-4 lg:col-span-4">
            {/* Card 1: Your reservation */}
            <div className="space-y-4 rounded-[10px] border border-[#E2E8F0] bg-white p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-[15px] text-white">
                  📅
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-[#334155]">
                    Your reservation
                  </h3>
                  <p className="text-[12px] text-[#64748B]">
                    Review your visit before sending your request.
                  </p>
                </div>
              </div>

              <div className="space-y-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <SummaryRow
                  icon="📅"
                  label="Date"
                  value={formatFullDate(form.date)}
                />
                <SummaryRow
                  icon="🕒"
                  label="Time"
                  value={`${form.timeSlot} · Sri Lanka time`}
                />
                <SummaryRow
                  icon="👥"
                  label="Party size"
                  value={`${form.partySize} ${form.partySize === 1 ? 'guest' : 'guests'}`}
                />
              </div>
            </div>

            {/* Card 2: Need help booking */}
            <div className="space-y-2 rounded-[10px] border border-[#E2E8F0] bg-white p-5">
              <h3 className="flex items-center gap-2 text-[14px] font-semibold text-[#334155]">
                📞 Need help booking?
              </h3>
              <p className="text-[12px] text-[#64748B]">
                Contact us for a larger group or if you can&apos;t find a suitable time.
              </p>
              <div className="pt-1 space-y-1 text-[13px] font-medium">
                <a
                  href="tel:01112345678"
                  className="block text-[#2563EB] hover:underline"
                >
                  011 12345678
                </a>
                <a
                  href="mailto:hello@dineflow.lk"
                  className="block text-[#2563EB] hover:underline"
                >
                  hello@dineflow.lk
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryRow({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-[14px] text-[#64748B]">{icon}</span>
      <div>
        <p className="text-[11px] font-medium text-[#64748B]">{label}</p>
        <p className="text-[13px] font-semibold text-[#334155]">{value}</p>
      </div>
    </div>
  );
}