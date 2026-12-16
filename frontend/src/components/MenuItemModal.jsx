import React, { useState } from "react";
import { useCart } from "../context/CartContext";

export default function MenuItemModal({ item, onClose }) {
  const { addToCart } = useCart();

  // Default to first portion size
  const [selectedPortion, setSelectedPortion] = useState(
    item.portions?.[0] || {
      id: "standard",
      label: "Standard Portion",
      priceDelta: 0,
    },
  );
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [quantity, setQuantity] = useState(1);

  const toggleAddOn = (addOn) => {
    setSelectedAddOns((prev) =>
      prev.some((a) => a.id === addOn.id)
        ? prev.filter((a) => a.id !== addOn.id)
        : [...prev, addOn],
    );
  };

  // Calculate unit price and total price live
  const addOnsTotal = selectedAddOns.reduce((sum, a) => sum + a.price, 0);
  const unitPrice =
    item.price + (selectedPortion?.priceDelta || 0) + addOnsTotal;
  const totalPrice = unitPrice * quantity;

  const handleAddToCart = () => {
    const addOnIds = selectedAddOns
      .map((a) => a.id)
      .sort()
      .join(",");
    const cartKey = `${item.id}-${selectedPortion.id}-${addOnIds}-${specialInstructions.trim()}`;

    addToCart({
      cartKey,
      id: item.id,
      name: item.name,
      image: item.image,
      basePrice: item.price,
      unitPrice,
      quantity,
      portion: selectedPortion,
      addOns: selectedAddOns,
      dietary: item.dietary,
      specialInstructions: specialInstructions.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Image Banner */}
        <div className="relative h-48 sm:h-52 bg-slate-100 shrink-0">
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover"
          />
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-white/95 text-slate-700 hover:bg-white shadow flex items-center justify-center cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Title, Tags & Base Price */}
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">
                  {item.name}
                </h2>
                {item.dietary.map((tag) => (
                  <span
                    key={tag}
                    className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                      tag === "Vegetarian"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <span className="text-base font-bold text-slate-900 shrink-0">
                LKR.{item.price}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
              {item.description}
            </p>
          </div>

          {/* Portion Size (Required) */}
          {item.portions && item.portions.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-xs font-bold text-slate-900">
                  Portion Size
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 text-[10px] font-semibold">
                  Required
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {item.portions.map((portion) => {
                  const isSelected = selectedPortion.id === portion.id;
                  return (
                    <button
                      type="button"
                      key={portion.id}
                      onClick={() => setSelectedPortion(portion)}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                        isSelected
                          ? "border-blue-600 bg-blue-50/50 text-slate-900"
                          : "border-slate-200 hover:border-slate-300 text-slate-700"
                      }`}
                    >
                      <span className="flex items-center gap-2 font-medium">
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            isSelected ? "border-blue-600" : "border-slate-300"
                          }`}
                        >
                          {isSelected && (
                            <span className="w-2 h-2 rounded-full bg-blue-600" />
                          )}
                        </span>
                        {portion.label}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {portion.priceDelta === 0
                          ? "Included"
                          : `+LKR.${portion.priceDelta.toFixed(2)}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Optional Add-ons */}
          {item.addOns && item.addOns.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-xs font-bold text-slate-900">
                  Optional Add-ons
                </h3>
                <span className="text-[11px] text-slate-400">Select any</span>
              </div>
              <div className="space-y-2">
                {item.addOns.map((addOn) => {
                  const checked = selectedAddOns.some((a) => a.id === addOn.id);
                  return (
                    <label
                      key={addOn.id}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                        checked
                          ? "border-blue-600 bg-blue-50/40"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 font-medium text-slate-800">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddOn(addOn)}
                          className="w-4 h-4 rounded accent-blue-600"
                        />
                        {addOn.label}
                      </span>
                      <span className="text-[11px] font-medium text-slate-600">
                        {addOn.price === 0
                          ? "Free"
                          : `+LKR.${addOn.price.toFixed(2)}`}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Special Instructions */}
          <div>
            <label
              htmlFor="special-instructions"
              className="block text-xs font-bold text-slate-900 mb-1.5"
            >
              Special Instructions
            </label>
            <input
              id="special-instructions"
              type="text"
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="e.g., Light on butter, allergies, or serve with mains..."
              className="w-full px-3.5 py-2.5 text-xs text-slate-900 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* Bottom Quantity + Add to Cart Bar */}
        <div className="px-6 py-4 border-t border-slate-100 bg-white flex items-center justify-between gap-4 shrink-0">
          <div className="inline-flex items-center border border-slate-200 rounded-lg">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-9 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              −
            </button>
            <span className="w-8 text-center text-sm font-semibold text-slate-900">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="w-9 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm transition-colors cursor-pointer"
          >
            Add to Cart • LKR.{totalPrice.toFixed(2)}
          </button>
        </div>
      </div>
    </div>
  );
}
