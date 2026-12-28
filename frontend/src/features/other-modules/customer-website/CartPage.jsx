import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Lock, Minus, Plus, Trash2, X } from "lucide-react";
import Button from "../../../components/common/Button";
import EmptyState from "../../../components/common/EmptyState";
import { useCart } from "../../../context/CartContext";

const ORDER_TYPES = ["Dine-in", "Takeaway", "Delivery"];

export default function CartPage() {
  const navigate = useNavigate();
  const {
    items,
    orderType,
    setOrderType,
    appliedPromo,
    applyPromoCode,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
    discount,
    taxAndService,
    totalPayable,
    loyaltyPointsEarned,
  } = useCart();

  const [promoInput, setPromoInput] = useState(appliedPromo?.code || "DINE15");
  const [promoFeedback, setPromoFeedback] = useState(
    appliedPromo
      ? {
          ok: true,
          message: `Code ${appliedPromo.code} applied (${appliedPromo.label}).`,
        }
      : null,
  );
  const [toast, setToast] = useState(null);

  function handleApplyPromo(e) {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoFeedback(res);
  }

  function handleCheckout() {
    if (items.length === 0) return;
    const orderRef = `#DF-${Math.floor(1000 + Math.random() * 8999)}`;
    clearCart();
    setToast(
      `Order ${orderRef} confirmed (${orderType}). +${loyaltyPointsEarned} pts earned!`,
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[30px] font-semibold tracking-tight text-[#0F172A]">
            Your Shopping Cart
          </h1>
          <p className="mt-1 text-[14px] text-[#64748B]">
            Review your customized items, apply a promo code, and place your
            order.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/menu")}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
        >
          <ArrowLeft className="size-4" />
          <span>Continue Browsing Menu</span>
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-10">
          <EmptyState
            title="Your cart is empty"
            description="Browse our seasonal dishes and add items to start your order."
            actionLabel="Explore Menu"
            onAction={() => navigate("/menu")}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Cart Items List */}
          <div className="space-y-3 lg:col-span-7">
            {items.map((item) => {
              const addonsText = (item.addons || [])
                .map((a) => `${a.name} (+LKR.${a.price.toFixed(2)})`)
                .join(" • ");

              return (
                <article
                  key={item.lineId}
                  className="flex flex-col gap-4 rounded-[10px] border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="size-20 shrink-0 rounded-[8px] border border-[#E2E8F0] object-cover"
                  />

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-[15px] font-semibold text-[#0F172A]">
                        {item.name}
                      </h2>
                      <span className="shrink-0 text-[14px] font-semibold text-[#0F172A]">
                        LKR.{(item.price * item.quantity).toLocaleString()}
                      </span>
                    </div>

                    <p className="text-[12px] text-[#64748B]">
                      {item.sizeLabel}
                      {addonsText ? ` • ${addonsText}` : ""}
                    </p>

                    {item.notes && (
                      <p className="text-[12px] font-medium text-[#2563EB]">
                        Note: {item.notes}
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-2">
                      <div className="inline-flex items-center gap-2 rounded-[6px] border border-[#CBD5E1] bg-[#F8FAFC] p-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.lineId, -1)}
                          aria-label={`Decrease ${item.name} quantity`}
                          className="inline-flex size-7 items-center justify-center rounded-[4px] bg-white text-[#334155] hover:bg-[#E2E8F0] cursor-pointer"
                        >
                          <Minus className="size-3.5" />
                        </button>
                        <span className="min-w-5 text-center text-[13px] font-semibold text-[#0F172A]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.lineId, 1)}
                          aria-label={`Increase ${item.name} quantity`}
                          className="inline-flex size-7 items-center justify-center rounded-[4px] bg-white text-[#334155] hover:bg-[#E2E8F0] cursor-pointer"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.lineId)}
                        className="inline-flex items-center gap-1 text-[12px] font-medium text-[#DC2626] hover:underline cursor-pointer"
                      >
                        <Trash2 className="size-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Order Summary Card */}
          <aside className="space-y-4 rounded-[10px] border border-[#E2E8F0] bg-white p-5 lg:col-span-5">
            <h2 className="text-[18px] font-semibold text-[#0F172A]">
              Order Summary
            </h2>

            {/* Order Type */}
            <div className="space-y-1.5">
              <span className="block text-[13px] font-medium text-[#334155]">
                Order Type
              </span>
              <div className="grid grid-cols-3 rounded-[6px] border border-[#E2E8F0] bg-[#F8FAFC] p-1">
                {ORDER_TYPES.map((type) => {
                  const active = orderType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setOrderType(type)}
                      className={`h-[34px] rounded-[5px] text-[12px] font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-[#2563EB] text-white"
                          : "text-[#334155] hover:bg-white"
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
              <p className="text-[12px] text-[#64748B]">
                {orderType === "Dine-in"
                  ? "Serving to Table #04 • Estimated 15–20 mins"
                  : orderType === "Takeaway"
                    ? "Homagama Pickup Counter • Estimated 15–20 mins"
                    : "Colombo Local Delivery • Estimated 30–40 mins"}
              </p>
            </div>

            {/* Promo Code */}
            <form onSubmit={handleApplyPromo} className="space-y-1.5">
              <label
                htmlFor="cart-promo-input"
                className="block text-[13px] font-medium text-[#334155]"
              >
                Promo Code
              </label>
              <div className="flex gap-2">
                <input
                  id="cart-promo-input"
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="DINE15"
                  className="h-[40px] flex-1 rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                />
                <Button type="submit" variant="secondary">
                  Apply
                </Button>
              </div>
              {promoFeedback && (
                <p
                  className={`text-[12px] font-medium ${
                    promoFeedback.ok ? "text-[#15803D]" : "text-[#DC2626]"
                  }`}
                >
                  {promoFeedback.ok ? "✓ " : ""}
                  {promoFeedback.message}
                </p>
              )}
            </form>

            {/* Totals */}
            <div className="space-y-2.5 border-t border-[#E2E8F0] pt-4 text-[13px]">
              <div className="flex items-center justify-between text-[#475569]">
                <span>Subtotal</span>
                <span>LKR.{subtotal.toFixed(2)}</span>
              </div>

              {discount > 0 && (
                <div className="flex items-center justify-between font-medium text-[#15803D]">
                  <span>
                    Promo Discount (
                    {appliedPromo?.type === "percentage"
                      ? `${appliedPromo.value}%`
                      : appliedPromo?.code}
                    )
                  </span>
                  <span>-LKR.{discount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex items-center justify-between text-[#475569]">
                <span>Tax &amp; Service Charge (10%)</span>
                <span>LKR.{taxAndService.toFixed(2)}</span>
              </div>

              <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-3 text-[16px] font-semibold text-[#0F172A]">
                <span>Total Payable</span>
                <span className="text-[#2563EB]">
                  LKR.{totalPayable.toFixed(2)}
                </span>
              </div>
            </div>

            <Button
              variant="primary"
              onClick={handleCheckout}
              className="w-full justify-center"
            >
              <Lock className="size-4" />
              <span>Proceed to Checkout</span>
            </Button>

            <p className="text-center text-[12px] text-[#64748B]">
              Earn{" "}
              <strong className="text-[#0F172A]">
                +{loyaltyPointsEarned} pts
              </strong>{" "}
              with DineFlow Loyalty on this order.
            </p>
          </aside>
        </div>
      )}

      {toast && (
        <div className="fixed right-5 bottom-5 z-50 flex items-center gap-3 rounded-[8px] border border-[#BBF7D0] bg-[#DCFCE7] px-4 py-3 text-[13px] font-medium text-[#15803D] shadow-md">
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
