import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Bell,
  Check,
  Flame,
  Minus,
  Plus,
  QrCode,
  Send,
  Utensils,
  X,
} from "lucide-react";
import Button from "../../../components/common/Button";
import StatusBadge from "../../../components/common/StatusBadge";

const QR_CATEGORIES = ["Table Favorites", "Mains", "Drinks", "Desserts"];

const ORDER_STEPS = [
  { key: "pending", label: "Pending", icon: Check },
  { key: "confirmed", label: "Confirmed", icon: Check },
  { key: "kitchen", label: "Kitchen", icon: Check },
  { key: "preparing", label: "Preparing", icon: Flame },
  { key: "ready", label: "Ready", icon: Bell },
  { key: "served", label: "Served", icon: Utensils },
];

const QR_MENU_ITEMS = [
  {
    id: "qr-1",
    name: "Truffle Mushroom Risotto",
    description: "Wild porcini, shaved black truffle, Parmigiano.",
    price: 2200,
    category: "Mains",
    favorite: true,
    tag: "Vegetarian",
    tagVariant: "success",
    image:
      "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "qr-2",
    name: "Wagyu Brioche Burger",
    description: "Aged cheddar, caramelized shallots, rosemary fries.",
    price: 2400,
    category: "Mains",
    favorite: true,
    tag: "Low Stock",
    tagVariant: "warning",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "qr-3",
    name: "Sparkling Yuzu Matcha",
    description: "Ceremonial Uji matcha over chilled yuzu tonic.",
    price: 1400,
    category: "Drinks",
    favorite: true,
    tag: "Dairy-Free",
    tagVariant: "neutral",
    image:
      "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "qr-4",
    name: "Espresso Tiramisu",
    description: "Mascarpone mousse, espresso-soaked savoiardi, cocoa.",
    price: 1250,
    category: "Desserts",
    favorite: false,
    tag: "Vegetarian",
    tagVariant: "success",
    image:
      "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=400&q=80",
  },
];

export default function QrMenuPage() {
  const [searchParams] = useSearchParams();
  const tableNumber = searchParams.get("table") || "04";

  const [activeCategory, setActiveCategory] = useState("Table Favorites");
  const [cart, setCart] = useState({ "qr-1": 1, "qr-3": 1 });
  const [activeOrder, setActiveOrder] = useState({
    orderNumber: "#DF-904",
    statusIndex: 3, // Preparing
    statusTitle: "Preparing in Kitchen",
    eta: "~12 min",
  });
  const [toast, setToast] = useState(null);

  const visibleItems = useMemo(() => {
    if (activeCategory === "Table Favorites") {
      return QR_MENU_ITEMS.filter((item) => item.favorite);
    }
    return QR_MENU_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const { totalItems, totalAmount } = useMemo(() => {
    let count = 0;
    let sum = 0;
    for (const item of QR_MENU_ITEMS) {
      const qty = cart[item.id] || 0;
      if (qty > 0) {
        count += qty;
        sum += qty * item.price;
      }
    }
    return { totalItems: count, totalAmount: sum };
  }, [cart]);

  function handleIncrement(itemId) {
    setCart((prev) => ({ ...prev, [itemId]: (prev[itemId] || 0) + 1 }));
  }

  function handleDecrement(itemId) {
    setCart((prev) => {
      const nextQty = (prev[itemId] || 0) - 1;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: nextQty };
    });
  }

  function handleSubmitTableOrder() {
    if (totalItems === 0) return;
    const newOrderNum = `#DF-${Math.floor(905 + Math.random() * 90)}`;
    setActiveOrder({
      orderNumber: newOrderNum,
      statusIndex: 1,
      statusTitle: "Order Sent to Kitchen",
      eta: "~15 min",
    });
    setCart({});
    setToast(
      `Order ${newOrderNum} submitted for Table #${tableNumber} (${totalItems} items).`,
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-28">
      {/* Top Table QR Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#E2E8F0] bg-white px-4 py-3">
        <div>
          <h1 className="text-[18px] font-semibold text-[#0F172A]">
            Table QR Ordering
          </h1>
          <p className="text-[12px] text-[#64748B]">
            Browse menu items and send orders directly to the kitchen.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DBEAFE] px-3 py-1.5 text-[12px] font-semibold text-[#1D4ED8]">
          <QrCode className="size-3.5" />
          Table #{tableNumber} • Scanned via QR
        </span>
      </div>

      {/* Active Order Status Tracker */}
      <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[12px] text-[#64748B]">
              Table #{tableNumber} Active Order {activeOrder.orderNumber}
            </p>
            <h2 className="mt-0.5 text-[17px] font-semibold text-[#0F172A]">
              {activeOrder.statusTitle}
            </h2>
          </div>
          <StatusBadge
            label={activeOrder.eta}
            variant="warning"
            showDot={false}
          />
        </div>

        <div className="mt-5 grid grid-cols-6 gap-2">
          {ORDER_STEPS.map((step, index) => {
            const Icon = step.icon;
            const isDone = index < activeOrder.statusIndex;
            const isCurrent = index === activeOrder.statusIndex;

            return (
              <div
                key={step.key}
                className="flex flex-col items-center gap-1.5 text-center"
              >
                <span
                  className={`inline-flex size-8 items-center justify-center rounded-full ${
                    isDone
                      ? "bg-[#15803D] text-white"
                      : isCurrent
                        ? "bg-[#2563EB] text-white ring-4 ring-[#DBEAFE]"
                        : "bg-[#F1F5F9] text-[#64748B]"
                  }`}
                >
                  <Icon className="size-4" />
                </span>
                <span
                  className={`text-[11px] font-medium ${
                    isCurrent
                      ? "text-[#2563EB]"
                      : isDone
                        ? "text-[#0F172A]"
                        : "text-[#64748B]"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {QR_CATEGORIES.map((category) => {
          const active = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`h-[38px] rounded-[6px] border px-4 text-[13px] font-medium transition-colors cursor-pointer ${
                active
                  ? "border-[#2563EB] bg-[#2563EB] text-white"
                  : "border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F1F5F9]"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Menu Items List */}
      <div className="space-y-3">
        {visibleItems.map((item) => {
          const qty = cart[item.id] || 0;
          return (
            <article
              key={item.id}
              className="flex items-center gap-4 rounded-[10px] border border-[#E2E8F0] bg-white p-4"
            >
              <img
                src={item.image}
                alt={item.name}
                className="size-20 shrink-0 rounded-[8px] border border-[#E2E8F0] object-cover sm:size-24"
              />

              <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-semibold text-[#0F172A]">
                      {item.name}
                    </h3>
                    <p className="mt-0.5 text-[12px] leading-5 text-[#64748B]">
                      {item.description}
                    </p>
                  </div>
                  <span className="shrink-0 text-[14px] font-semibold text-[#0F172A]">
                    LKR {item.price.toLocaleString()}.00
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <StatusBadge
                    label={item.tag}
                    variant={item.tagVariant}
                    showDot={false}
                  />

                  {qty === 0 ? (
                    <Button
                      variant="primary"
                      onClick={() => handleIncrement(item.id)}
                      className="h-9 px-3.5 text-[13px]"
                    >
                      <Plus className="size-3.5" />
                      <span>Add</span>
                    </Button>
                  ) : (
                    <div className="inline-flex items-center gap-2 rounded-[6px] border border-[#CBD5E1] bg-[#F8FAFC] p-1">
                      <button
                        type="button"
                        onClick={() => handleDecrement(item.id)}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="inline-flex size-7 items-center justify-center rounded-[4px] bg-white text-[#334155] hover:bg-[#E2E8F0] cursor-pointer"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span className="min-w-5 text-center text-[13px] font-semibold text-[#0F172A]">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleIncrement(item.id)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="inline-flex size-7 items-center justify-center rounded-[4px] bg-[#2563EB] text-white hover:bg-[#1D4ED8] cursor-pointer"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Sticky Bottom Table Order Summary Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E2E8F0] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-4 py-3.5">
          <div>
            <p className="text-[12px] text-[#64748B]">
              {totalItems} {totalItems === 1 ? "item" : "items"} • Table #
              {tableNumber}
            </p>
            <p className="text-[16px] font-semibold text-[#0F172A]">
              LKR {totalAmount.toLocaleString()}.00
            </p>
          </div>

          <Button
            variant="primary"
            disabled={totalItems === 0}
            onClick={handleSubmitTableOrder}
          >
            <Send className="size-4" />
            <span>Submit Table Order</span>
          </Button>
        </div>
      </div>

      {/* Toast Feedback */}
      {toast && (
        <div className="fixed right-5 bottom-20 z-50 flex items-center gap-3 rounded-[8px] border border-[#BBF7D0] bg-[#DCFCE7] px-4 py-3 text-[13px] font-medium text-[#15803D] shadow-md">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-[#15803D] hover:opacity-75 cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
