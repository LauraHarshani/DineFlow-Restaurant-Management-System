import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, subtotal } = useCart();

  const [orderType, setOrderType] = useState("Dine-in");
  const [promoInput, setPromoInput] = useState("DINE15");
  const [appliedPromo, setAppliedPromo] = useState("DINE15");
  const [promoError, setPromoError] = useState("");

  // Promo discount (DINE15 = 15% off)
  const discountRate = appliedPromo === "DINE15" ? 0.15 : 0;
  const promoDiscount = subtotal * discountRate;
  const taxableAmount = subtotal - promoDiscount;
  const taxAndService = taxableAmount * 0.1;
  const totalPayable = taxableAmount + taxAndService;
  const loyaltyPoints = Math.floor(totalPayable / 10);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === "DINE15") {
      setAppliedPromo(code);
      setPromoError("");
    } else {
      setAppliedPromo("");
      setPromoError("Invalid promo code. Try DINE15 for 15% off.");
    }
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Your Shopping Cart
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Review your customized items, apply a promo code, and place your
            order.
          </p>
        </div>
        <Link
          to="/menu"
          className="text-sm font-semibold text-blue-600 hover:text-blue-700"
        >
          ← Continue Browsing Menu
        </Link>
      </div>

      {cartItems.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-xs">
          <p className="text-base font-semibold text-slate-800">
            Your cart is empty
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Browse our seasonal menu to add dishes to your order.
          </p>
          <Link
            to="/menu"
            className="inline-block mt-5 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
          >
            Explore Menu
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: CART ITEMS */}
          <div className="lg:col-span-7 space-y-4">
            {cartItems.map((item) => (
              <div
                key={item.cartKey}
                className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs flex gap-4"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg object-cover bg-slate-100 shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">
                        {item.name}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {item.portion?.label}
                        {item.addOns?.length > 0 &&
                          ` • + ${item.addOns
                            .map((a) => `${a.label} (+LKR.${a.price})`)
                            .join(", ")}`}
                      </p>
                      {item.specialInstructions && (
                        <p className="text-xs text-blue-600 mt-1">
                          Note: {item.specialInstructions}
                        </p>
                      )}
                    </div>
                    <span className="text-sm font-bold text-slate-900 shrink-0">
                      LKR.{(item.unitPrice * item.quantity).toFixed(0)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100">
                    <div className="inline-flex items-center border border-slate-200 rounded-lg">
                      <button
                        onClick={() => updateQuantity(item.cartKey, -1)}
                        className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-xs font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.cartKey, 1)}
                        className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.cartKey)}
                      className="text-xs font-medium text-rose-600 hover:text-rose-700 cursor-pointer"
                    >
                      🗑 Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* RIGHT COLUMN: ORDER SUMMARY */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
            <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

            {/* Order Type Tabs */}
            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">
                Order Type
              </p>
              <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-lg">
                {["Dine-in", "Takeaway", "Delivery"].map((type) => (
                  <button
                    key={type}
                    onClick={() => setOrderType(type)}
                    className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      orderType === type
                        ? "bg-blue-600 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-500 mt-2">
                {orderType === "Dine-in"
                  ? "Serving to Table #04 • Estimated 15–20 mins"
                  : orderType === "Takeaway"
                    ? "Pickup at Homagama Counter • Estimated 15 mins"
                    : "Delivery in Homagama Area • Estimated 30–40 mins"}
              </p>
            </div>

            {/* Promo Code */}
            <form onSubmit={handleApplyPromo}>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Promo Code
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Enter code (e.g. DINE15)"
                  className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {appliedPromo && (
                <p className="text-[11px] text-emerald-600 font-medium mt-1.5">
                  ✓ Code {appliedPromo} applied (15% off subtotal)
                </p>
              )}
              {promoError && (
                <p className="text-[11px] text-rose-600 mt-1.5">{promoError}</p>
              )}
            </form>

            {/* Price Breakdown */}
            <div className="space-y-2.5 pt-4 border-t border-slate-100 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900">
                  LKR.{subtotal.toFixed(2)}
                </span>
              </div>
              {promoDiscount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Promo Discount (15%)</span>
                  <span className="font-semibold">
                    -LKR.{promoDiscount.toFixed(2)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Tax & Service Charge (10%)</span>
                <span className="font-semibold text-slate-900">
                  LKR.{taxAndService.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Total Payable */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <span className="text-sm font-bold text-slate-900">
                Total Payable
              </span>
              <span className="text-xl font-extrabold text-blue-600">
                LKR.{totalPayable.toFixed(2)}
              </span>
            </div>

            {/* Checkout Button */}
            <button
              type="button"
              onClick={() =>
                alert(`Order placed! Total: LKR.${totalPayable.toFixed(2)}`)
              }
              className="w-full py-3 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm transition-colors cursor-pointer"
            >
              🔒 Proceed to Checkout
            </button>

            <p className="text-center text-[11px] text-slate-500">
              Earn{" "}
              <span className="font-bold text-slate-800">
                +{loyaltyPoints} pts
              </span>{" "}
              with DineFlow Loyalty on this order.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
