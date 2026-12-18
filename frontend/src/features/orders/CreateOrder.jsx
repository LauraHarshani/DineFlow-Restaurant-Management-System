import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { orderService } from '../../services/orderService';
import { tableService } from '../../services/tableService';
import { mockStore } from '../../services/mock/mockStore';

const CATEGORIES = ['All', 'Mains', 'Starters', 'Beverages', 'Desserts'];
const WAITERS = ['Nimali Silva', 'Ruwan Bandara', 'Amila Fernando', 'Kasun Perera'];

export default function CreateOrder() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preTableId = searchParams.get('tableId');

  const [orderType, setOrderType] = useState('Dine-in');
  const [tableId, setTableId] = useState(preTableId || 'T-01');
  const [waiter, setWaiter] = useState('Nimali Silva');
  const [tables, setTables] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [instructions, setInstructions] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [promoMsg, setPromoMsg] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const menu = mockStore.menu;

  useEffect(() => {
    tableService.getTables().then((data) => {
      const available = data.filter((t) => t.status === 'Available');
      setTables(available);
      if (preTableId) setTableId(preTableId);
      else if (available.length) setTableId((prev) => prev || available[0].id);
    });
  }, [preTableId]);

  const filteredMenu = useMemo(
    () =>
      menu.filter((m) => {
        const matchCat = category === 'All' || m.category === category;
        const matchSearch = !search || m.name.toLowerCase().includes(search.toLowerCase());
        return matchCat && matchSearch;
      }),
    [menu, category, search]
  );

  const totals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const serviceCharge = Math.round(subtotal * 0.1);
    const total = Math.max(0, subtotal + serviceCharge - discount);
    return { subtotal, serviceCharge, total };
  }, [cart, discount]);

  const addItem = (menuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === menuItem.id);
      if (existing) {
        return prev.map((c) => (c.id === menuItem.id ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { ...menuItem, qty: 1 }];
    });
  };

  const changeQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((c) => (c.id === id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const applyPromo = () => {
    if (promoCode.trim().toUpperCase() === 'DINE15') {
      const disc = Math.round(totals.subtotal * 0.15);
      setDiscount(disc);
      setPromoMsg(`DINE15 applied: -LKR ${disc.toLocaleString()}`);
    } else {
      setDiscount(0);
      setPromoMsg('Invalid promo code');
    }
  };

  const handleSendToKitchen = async (e) => {
    e.preventDefault();
    setError('');
    if (cart.length === 0) return setError('Add at least one menu item to the order');
    if (orderType === 'Dine-in' && !tableId) return setError('Select a table for dine-in order');

    setSubmitting(true);
    try {
      await orderService.createOrder({
        type: orderType,
        tableId: orderType === 'Dine-in' ? tableId : null,
        counterNo: orderType === 'Takeaway' ? '#4' : null,
        waiter,
        items: cart.map((c) => ({
          name: c.name,
          qty: c.qty,
          price: c.price,
          station: c.station,
          note: instructions,
        })),
        discount,
        source: 'POS',
      });
      navigate('/orders');
    } catch {
      setError('Could not send order. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Back button + Page Title */}
      <div className="space-y-1">
        <button
          onClick={() => navigate('/orders')}
          className="text-[13px] text-[#64748B] hover:text-[#334155]"
        >
          ← Back to Order List
        </button>
        <h1 className="text-[20px] font-semibold text-[#334155]">Create Order</h1>
      </div>

      <form onSubmit={handleSendToKitchen} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Top Config Bar */}
          <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="text-[13px] font-medium text-[#334155]">Order Type</label>
                <div className="mt-1 flex rounded-md border border-[#E2E8F0] p-1">
                  {['Dine-in', 'Takeaway', 'Delivery'].map((tp) => (
                    <button
                      type="button"
                      key={tp}
                      onClick={() => setOrderType(tp)}
                      className={`flex-1 rounded px-2 py-1.5 text-[13px] font-medium ${
                        orderType === tp ? 'bg-[#2563EB] text-white' : 'text-[#64748B]'
                      }`}
                    >
                      {tp}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[13px] font-medium text-[#334155]">Assign Table</label>
                <select
                  disabled={orderType !== 'Dine-in'}
                  value={tableId}
                  onChange={(e) => setTableId(e.target.value)}
                  className="mt-1 h-[42px] w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-[14px] disabled:bg-slate-100"
                >
                  {orderType !== 'Dine-in' && <option>Not applicable ({orderType})</option>}
                  {orderType === 'Dine-in' &&
                    tables.map((t) => (
                      <option key={t.id} value={t.id}>
                        Table {t.id} (Available · {t.seats} Seats)
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="text-[13px] font-medium text-[#334155]">Assigned Waiter</label>
                <select
                  value={waiter}
                  onChange={(e) => setWaiter(e.target.value)}
                  className="mt-1 h-[42px] w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-[14px]"
                >
                  {WAITERS.map((w) => (
                    <option key={w}>{w}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Menu Selection */}
          <div className="space-y-4 rounded-[10px] border border-[#E2E8F0] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[16px] font-semibold text-[#334155]">Select Menu Items</h2>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search menu items..."
                className="h-[38px] w-56 rounded-md border border-[#CBD5E1] px-3 text-[13px]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-3.5 py-1 text-[13px] font-medium ${
                    category === cat ? 'bg-[#2563EB] text-white' : 'bg-slate-100 text-[#64748B]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {filteredMenu.map((item) => {
                const inCart = cart.find((c) => c.id === item.id);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-[10px] border border-[#E2E8F0] p-4"
                  >
                    <div>
                      <p className="text-[14px] font-semibold text-[#334155]">{item.name}</p>
                      <p className="text-[12px] text-[#64748B]">
                        {item.category} · {item.station}
                      </p>
                      <p className="mt-1 text-[13px] font-semibold text-[#2563EB]">
                        LKR {item.price.toLocaleString()}
                      </p>
                    </div>
                    {inCart ? (
                      <div className="flex items-center gap-1.5 rounded-md border border-[#2563EB] px-2 py-1">
                        <button
                          type="button"
                          onClick={() => changeQty(item.id, -1)}
                          className="px-1 text-[#2563EB]"
                        >
                          −
                        </button>
                        <span className="text-[13px] font-semibold">{inCart.qty}</span>
                        <button
                          type="button"
                          onClick={() => changeQty(item.id, 1)}
                          className="px-1 text-[#2563EB]"
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => addItem(item)}
                        className="rounded-md border border-[#E2E8F0] px-3 py-1.5 text-[13px] font-medium text-[#334155] hover:border-[#2563EB] hover:text-[#2563EB]"
                      >
                        + Add
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Cart Panel */}
        <div className="h-fit space-y-4 rounded-[10px] border border-[#E2E8F0] bg-white p-5 lg:sticky lg:top-6">
          <div className="flex items-start justify-between border-b border-[#E2E8F0] pb-3">
            <div>
              <p className="text-[16px] font-semibold text-[#334155]">#ORD-2051</p>
              <p className="text-[12px] text-[#64748B]">
                {orderType} · {orderType === 'Dine-in' ? `Table ${tableId}` : 'Counter'}
              </p>
            </div>
            <span className="rounded-full bg-[#DBEAFE] px-2.5 py-0.5 text-[11px] font-medium text-[#2563EB]">
              New Order
            </span>
          </div>

          {error && <div className="rounded bg-red-50 p-2 text-[12px] text-red-600">{error}</div>}

          <div className="max-h-64 space-y-2 overflow-y-auto">
            {cart.map((item) => (
              <div key={item.id} className="rounded-md border border-[#E2E8F0] p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[13px] font-semibold text-[#334155]">{item.name}</p>
                    <p className="text-[12px] text-[#64748B]">
                      LKR {item.price.toLocaleString()} each
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => changeQty(item.id, -1)}
                      className="h-6 w-6 rounded border border-[#E2E8F0]"
                    >
                      −
                    </button>
                    <span className="text-[13px] font-semibold">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => changeQty(item.id, 1)}
                      className="h-6 w-6 rounded border border-[#E2E8F0]"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {cart.length === 0 && (
              <p className="py-6 text-center text-[13px] text-[#64748B]">Cart is empty</p>
            )}
          </div>

          <div>
            <label className="text-[13px] font-medium text-[#334155]">
              Kitchen Special Instructions
            </label>
            <textarea
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="e.g. Less spicy, serve starters first..."
              className="mt-1 w-full rounded-md border border-[#CBD5E1] p-2.5 text-[13px]"
            />
          </div>

          <div>
            <label className="text-[13px] font-medium text-[#334155]">Promo Code (Optional)</label>
            <div className="mt-1 flex gap-2">
              <input
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="E.G. DINE15"
                className="h-[38px] flex-1 rounded-md border border-[#CBD5E1] px-3 text-[13px]"
              />
              <button
                type="button"
                onClick={applyPromo}
                className="h-[38px] rounded-md border border-[#E2E8F0] px-3 text-[13px] font-medium"
              >
                Apply
              </button>
            </div>
            {promoMsg && <p className="mt-1 text-[12px] text-[#2563EB]">{promoMsg}</p>}
          </div>

          <div className="space-y-2 rounded-[10px] bg-slate-50 p-4 text-[13px]">
            <div className="flex justify-between">
              <span className="text-[#64748B]">Subtotal</span>
              <span className="font-medium">LKR {totals.subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Service Charge (10%)</span>
              <span className="font-medium">LKR {totals.serviceCharge.toLocaleString()}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>-LKR {discount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-[#E2E8F0] pt-2 text-[15px] font-semibold text-[#334155]">
              <span>Total Payable</span>
              <span>LKR {totals.total.toLocaleString()}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="h-[40px] w-full rounded-md bg-[#2563EB] text-[14px] font-medium text-white disabled:opacity-60"
          >
            {submitting ? 'Sending...' : 'Send to Kitchen'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/orders')}
            className="h-[40px] w-full rounded-md border border-[#E2E8F0] text-[14px] font-medium text-[#334155]"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}