import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { tableService } from '../../services/tableService';

const ZONES = ['Main Dining', 'Window Booth', 'Garden Patio', 'Private Lounge'];
const SHAPES = ['Square (4-top)', 'Round (4-top)', 'Rectangle (6-top)', 'Large Round (10-top)'];
const WAITERS = ['Nimali Silva', 'Ruwan Bandara', 'Amila Fernando', 'Kasun Perera'];

export default function AddTable() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    id: 'T-13',
    seats: 4,
    zone: 'Main Dining',
    waiter: 'Nimali Silva',
    status: 'Available',
    shape: 'Square (4-top)',
    qrEnabled: true,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^T-\d+$/i.test(form.id.trim())) {
      return setError('Table code must follow T-XX format (e.g. T-13)');
    }
    if (!form.seats || Number(form.seats) < 1) {
      return setError('Seating capacity must be at least 1');
    }
    setSaving(true);
    try {
      await tableService.createTable(form);
      navigate('/tables');
    } catch {
      setError('Failed to create table. Try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <button
          onClick={() => navigate('/tables')}
          className="text-[13px] text-[#64748B] hover:text-[#334155]"
        >
          ← Back to Table Overview
        </button>
        <h1 className="text-[20px] font-semibold text-[#334155]">Add Table</h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-[10px] border border-[#E2E8F0] bg-white p-6 lg:col-span-2"
        >
          <div>
            <h2 className="text-[16px] font-semibold text-[#334155]">
              Table Details &amp; Floor Assignment
            </h2>
            <p className="text-[13px] text-[#64748B]">
              Configure the table code, seating capacity, floor zone, and QR ordering availability.
            </p>
          </div>

          {error && (
            <div className="rounded-md bg-red-50 px-3 py-2 text-[13px] text-red-600">{error}</div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Table Number / Code">
              <input
                value={form.id}
                onChange={(e) => update('id', e.target.value)}
                className="mt-1 h-[42px] w-full rounded-md border border-[#CBD5E1] px-3 text-[14px] focus:border-[#2563EB] focus:outline-none"
              />
            </Field>
            <Field label="Seating Capacity">
              <input
                type="number"
                min={1}
                value={form.seats}
                onChange={(e) => update('seats', e.target.value)}
                className="mt-1 h-[42px] w-full rounded-md border border-[#CBD5E1] px-3 text-[14px] focus:border-[#2563EB] focus:outline-none"
              />
            </Field>
            <Field label="Floor Zone">
              <select
                value={form.zone}
                onChange={(e) => update('zone', e.target.value)}
                className="mt-1 h-[42px] w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-[14px]"
              >
                {ZONES.map((z) => (
                  <option key={z}>{z}</option>
                ))}
              </select>
            </Field>
            <Field label="Assigned Waiter">
              <select
                value={form.waiter}
                onChange={(e) => update('waiter', e.target.value)}
                className="mt-1 h-[42px] w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-[14px]"
              >
                {WAITERS.map((w) => (
                  <option key={w}>{w}</option>
                ))}
              </select>
            </Field>
            <Field label="Initial Status">
              <select
                value={form.status}
                onChange={(e) => update('status', e.target.value)}
                className="mt-1 h-[42px] w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-[14px]"
              >
                {['Available', 'Reserved', 'Cleaning'].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
            <Field label="Table Layout Shape">
              <select
                value={form.shape}
                onChange={(e) => update('shape', e.target.value)}
                className="mt-1 h-[42px] w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-[14px]"
              >
                {SHAPES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-md border border-[#E2E8F0] bg-slate-50 p-4">
            <div>
              <p className="text-[14px] font-medium text-[#334155]">Generate Table QR Code</p>
              <p className="text-[12px] text-[#64748B]">
                Allow guests to scan &amp; order directly from this table
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.qrEnabled}
              onChange={(e) => update('qrEnabled', e.target.checked)}
              className="h-5 w-5 accent-[#2563EB]"
            />
          </label>

          <div className="flex justify-end gap-3 border-t border-[#E2E8F0] pt-3">
            <button
              type="button"
              onClick={() => navigate('/tables')}
              className="h-[40px] rounded-md border border-[#E2E8F0] px-4 text-[14px] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-[40px] rounded-md bg-[#2563EB] px-4 text-[14px] font-medium text-white disabled:opacity-60"
            >
              {saving ? 'Creating...' : '+ Create Table'}
            </button>
          </div>
        </form>

        {/* Live Preview */}
        <div className="h-fit space-y-4 rounded-[10px] border border-[#E2E8F0] bg-white p-6">
          <div>
            <h3 className="text-[15px] font-semibold text-[#334155]">Live Floor Preview</h3>
            <p className="text-[12px] text-[#64748B]">How this table appears on the floor grid</p>
          </div>
          <div className="rounded-[10px] border border-[#E2E8F0] bg-slate-50 p-4">
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-semibold text-[#334155]">
                {form.id}{' '}
                <span className="text-[12px] font-normal text-[#64748B]">
                  · {form.seats} Seats
                </span>
              </span>
              <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-[11px] font-medium text-green-700">
                {form.status}
              </span>
            </div>
            <p className="mt-2 text-[13px] font-medium text-[#334155]">{form.zone}</p>
            <p className="text-[12px] text-[#64748B]">
              {form.shape} · {form.qrEnabled ? 'QR Enabled' : 'QR Disabled'}
            </p>
            <div className="mt-3 flex items-center justify-between border-t border-[#E2E8F0] pt-2">
              <span className="text-[12px] text-[#64748B]">{form.waiter}</span>
              <span className="text-[12px] font-medium text-[#2563EB]">Manage →</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="text-[13px] font-medium text-[#334155]">{label}</label>
      {children}
    </div>
  );
}