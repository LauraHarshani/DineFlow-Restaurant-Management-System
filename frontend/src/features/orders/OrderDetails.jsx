import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { orderService } from '../../services/orderService';
import { mockStore } from '../../services/mock/mockStore';

const TIMELINE = [
  'Pending',
  'Confirmed',
  'Sent to Kitchen',
  'Preparing',
  'Partially Ready',
  'Ready',
  'Served',
  'Completed',
];

export default function OrderDetails() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [extraItems, setExtraItems] = useState({});

  const load = async () => {
    const data = await orderService.getOrderById(orderId);
    setOrder(data);
  };

  useEffect(() => {
    load();
  }, [orderId]);

  if (!order) {
    return (
      <div className="space-y-4">
        <div className="space-y-1">
          <button onClick={() => navigate('/orders')} className="text-[13px] text-[#2563EB]">
            ← Back to Orders
          </button>
          <h1 className="text-[20px] font-semibold text-[#334155]">Order Details</h1>
        </div>
        <p className="text-[14px] text-[#64748B]">Order not found.</p>
      </div>
    );
  }

  const locked = ['Completed', 'Cancelled'].includes(order.status) || order.paid;

  const handleAddItems = async () => {
    const items = Object.entries(extraItems)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const m = mockStore.menu.find((x) => x.id === id);
        return { name: m.name, qty, price: m.price, station: m.station };
      });
    if (!items.length) return;
    await orderService.addItems(order.id, items);
    setAddOpen(false);
    setExtraItems({});
    await load();
  };

  const handleCancel = async () => {
    if (!cancelReason.trim()) return;
    await orderService.cancelOrder(order.id, cancelReason.trim());
    setCancelOpen(false);
    await load();
  };

  const markServed = async () => {
    await orderService.updateStatus(order.id, 'Served');
    await load();
  };

  const markCompleted = async () => {
    await orderService.updateStatus(order.id, 'Completed');
    await load();
  };

  const activeStep = TIMELINE.indexOf(order.status);

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <button
          onClick={() => navigate('/orders')}
          className="text-[13px] text-[#64748B] hover:text-[#334155]"
        >
          ← Back to Orders
        </button>
        <h1 className="text-[20px] font-semibold text-[#334155]">
          Order Details · #{order.id}
        </h1>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4 rounded-[10px] border border-[#E2E8F0] bg-white p-5">
        <div>
          <p className="text-[16px] font-semibold text-[#334155]">#{order.id}</p>
          <p className="mt-1 text-[13px] text-[#64748B]">
            {order.type} ·{' '}
            {order.tableId ? `Table ${order.tableId}` : order.counterNo || 'Takeaway'} · Waiter:{' '}
            {order.waiter} · {order.time}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={markServed}
            disabled={locked || order.status === 'Served'}
            className="h-[38px] rounded-md border border-[#E2E8F0] px-3 text-[13px] font-medium disabled:opacity-40"
          >
            Mark Served
          </button>
          <button
            onClick={markCompleted}
            disabled={locked}
            className="h-[38px] rounded-md bg-green-600 px-3 text-[13px] font-medium text-white disabled:opacity-40"
          >
            Mark Completed
          </button>
          <button
            onClick={() => setAddOpen(true)}
            disabled={locked}
            className="h-[38px] rounded-md bg-[#2563EB] px-3 text-[13px] font-medium text-white disabled:opacity-40"
          >
            + Add Items
          </button>
          <button
            onClick={() => setCancelOpen(true)}
            disabled={locked}
            className="h-[38px] rounded-md bg-red-600 px-3 text-[13px] font-medium text-white disabled:opacity-40"
          >
            Cancel Order
          </button>
        </div>
      </div>

      {/* Status Timeline */}
      <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-5">
        <p className="mb-3 text-[14px] font-semibold text-[#334155]">Order Status</p>
        <div className="flex flex-wrap items-center gap-2">
          {TIMELINE.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full px-3 py-1 text-[12px] font-medium ${
                idx <= activeStep ? 'bg-[#2563EB] text-white' : 'bg-slate-100 text-[#64748B]'
              }`}
            >
              {step}
            </span>
          ))}
        </div>
        {order.cancelReason && (
          <p className="mt-3 text-[13px] text-red-600">
            Cancellation reason: {order.cancelReason}
          </p>
        )}
      </div>

      {/* Items + Totals */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-3 rounded-[10px] border border-[#E2E8F0] bg-white p-5 lg:col-span-2">
          <h2 className="text-[16px] font-semibold text-[#334155]">Ordered Items</h2>
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-md border border-[#E2E8F0] p-3"
            >
              <div>
                <p className="text-[14px] font-medium text-[#334155]">
                  {item.qty}x {item.name}
                </p>
                <p className="text-[12px] text-[#64748B]">
                  {item.station} {item.note ? `· ${item.note}` : ''}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[13px] font-semibold">
                  LKR {(item.qty * item.price).toLocaleString()}
                </p>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] text-amber-700">
                  {item.status}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="h-fit space-y-2 rounded-[10px] border border-[#E2E8F0] bg-white p-5 text-[14px]">
          <h2 className="mb-3 text-[16px] font-semibold text-[#334155]">Bill Summary</h2>
          <div className="flex justify-between">
            <span className="text-[#64748B]">Subtotal</span>
            <span>LKR {Number(order.subtotal).toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#64748B]">Service Charge</span>
            <span>LKR {Number(order.serviceCharge).toLocaleString()}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Discount</span>
              <span>-LKR {Number(order.discount).toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-[#E2E8F0] pt-2 text-[16px] font-semibold">
            <span>Total</span>
            <span>LKR {Number(order.total).toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Add Items Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[85vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-[10px] bg-white p-6">
            <h3 className="text-[16px] font-semibold">Add Items to #{order.id}</h3>
            {mockStore.menu.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between border-b border-[#E2E8F0] py-2"
              >
                <div>
                  <p className="text-[14px] font-medium">{m.name}</p>
                  <p className="text-[12px] text-[#64748B]">LKR {m.price.toLocaleString()}</p>
                </div>
                <input
                  type="number"
                  min={0}
                  value={extraItems[m.id] || 0}
                  onChange={(e) =>
                    setExtraItems((p) => ({ ...p, [m.id]: Number(e.target.value) }))
                  }
                  className="h-[36px] w-20 rounded-md border border-[#CBD5E1] px-2 text-center text-[13px]"
                />
              </div>
            ))}
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setAddOpen(false)}
                className="h-[40px] rounded-md border border-[#E2E8F0] px-4 text-[14px]"
              >
                Cancel
              </button>
              <button
                onClick={handleAddItems}
                className="h-[40px] rounded-md bg-[#2563EB] px-4 text-[14px] font-medium text-white"
              >
                Add to Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Modal */}
      {cancelOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md space-y-4 rounded-[10px] bg-white p-6">
            <h3 className="text-[16px] font-semibold">Cancel Order #{order.id}</h3>
            <p className="text-[13px] text-[#64748B]">
              Please provide a reason (required by FR-055).
            </p>
            <textarea
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="e.g. Customer left, duplicate order..."
              className="w-full rounded-md border border-[#CBD5E1] p-3 text-[14px]"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setCancelOpen(false)}
                className="h-[40px] rounded-md border border-[#E2E8F0] px-4 text-[14px]"
              >
                Back
              </button>
              <button
                onClick={handleCancel}
                disabled={!cancelReason.trim()}
                className="h-[40px] rounded-md bg-red-600 px-4 text-[14px] font-medium text-white disabled:opacity-50"
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}