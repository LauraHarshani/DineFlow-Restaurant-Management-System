import { useEffect, useMemo, useState } from "react";
import { Minus, Plus, X } from "lucide-react";
import Button from "../../../components/common/Button";
import StatusBadge from "../../../components/common/StatusBadge";

const DEFAULT_SIZES = [
  { id: "regular", label: "Regular (320g)", priceDelta: 0, meta: "Included" },
  {
    id: "sharing",
    label: "Chef's Sharing (500g)",
    priceDelta: 300,
    meta: "+LKR.300.00",
  },
];

const DEFAULT_ADDONS = [
  { id: "truffle", name: "Extra Shaved Black Truffle", price: 350 },
  { id: "prawns", name: "Grilled Garlic Tiger Prawns (3 pcs)", price: 600 },
  { id: "parmigiano", name: "24-Month Aged Parmigiano Crisp", price: 200 },
];

export default function CustomizeDishModal({ dish, onClose, onAddToCart }) {
  const sizes = dish?.sizes?.length ? dish.sizes : DEFAULT_SIZES;
  const addons = dish?.addons?.length ? dish.addons : DEFAULT_ADDONS;

  const [selectedSizeId, setSelectedSizeId] = useState(sizes[0].id);
  const [selectedAddonIds, setSelectedAddonIds] = useState(["truffle"]);
  const [notes, setNotes] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!dish) return;
    const nextSizes = dish.sizes?.length ? dish.sizes : DEFAULT_SIZES;
    setSelectedSizeId(nextSizes[0].id);
    setSelectedAddonIds([]);
    setNotes("");
    setQuantity(1);
  }, [dish]);

  const selectedSize = useMemo(
    () => sizes.find((s) => s.id === selectedSizeId) || sizes[0],
    [sizes, selectedSizeId],
  );

  const selectedAddons = useMemo(
    () => addons.filter((a) => selectedAddonIds.includes(a.id)),
    [addons, selectedAddonIds],
  );

  const totalPrice = useMemo(() => {
    if (!dish) return 0;
    const addonsSum = selectedAddons.reduce((sum, a) => sum + a.price, 0);
    return (dish.price + selectedSize.priceDelta + addonsSum) * quantity;
  }, [dish, selectedSize, selectedAddons, quantity]);

  if (!dish) return null;

  function toggleAddon(addonId) {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId)
        ? prev.filter((id) => id !== addonId)
        : [...prev, addonId],
    );
  }

  function handleConfirmAdd() {
    onAddToCart({
      id: dish.id,
      name: dish.name,
      price: dish.price,
      sizeLabel: selectedSize.label,
      sizePrice: selectedSize.priceDelta,
      addons: selectedAddons,
      notes,
      quantity,
      image: dish.image,
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-[12px] border border-[#E2E8F0] bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Image + Close */}
        <div className="relative">
          <img
            src={dish.image}
            alt={dish.name}
            className="h-52 w-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customize modal"
            className="absolute top-3 right-3 inline-flex size-9 items-center justify-center rounded-full bg-white text-[#0F172A] shadow-sm hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* Title & Price */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[20px] font-semibold text-[#0F172A]">
                  {dish.name}
                </h2>
                {(dish.dietaryTags || []).slice(0, 2).map((tag) => (
                  <StatusBadge
                    key={tag}
                    label={tag}
                    variant={tag === "Vegetarian" ? "success" : "neutral"}
                    showDot={false}
                  />
                ))}
              </div>
              <p className="text-[13px] leading-5 text-[#64748B]">
                {dish.description}
              </p>
            </div>
            <span className="text-[16px] font-semibold text-[#0F172A]">
              LKR.{dish.price.toLocaleString()}
            </span>
          </div>

          {/* Portion Size */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-semibold text-[#0F172A]">Portion Size</span>
              <span className="rounded-[4px] bg-[#DBEAFE] px-2 py-0.5 text-[11px] font-medium text-[#1D4ED8]">
                Required
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {sizes.map((size) => {
                const active = size.id === selectedSize.id;
                return (
                  <button
                    key={size.id}
                    type="button"
                    onClick={() => setSelectedSizeId(size.id)}
                    className={`flex items-center justify-between rounded-[8px] border px-3.5 py-3 text-left text-[13px] transition-colors cursor-pointer ${
                      active
                        ? "border-[#2563EB] bg-[#EFF6FF] text-[#0F172A]"
                        : "border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <span
                        className={`inline-flex size-4 items-center justify-center rounded-full border ${
                          active ? "border-[#2563EB]" : "border-[#94A3B8]"
                        }`}
                      >
                        {active && (
                          <span className="size-2 rounded-full bg-[#2563EB]" />
                        )}
                      </span>
                      {size.label}
                    </span>
                    <span className="text-[12px] text-[#64748B]">
                      {size.meta ||
                        (size.priceDelta > 0
                          ? `+LKR.${size.priceDelta}.00`
                          : "Included")}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Add-ons */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-semibold text-[#0F172A]">
                Optional Add-ons
              </span>
              <span className="text-[12px] text-[#64748B]">Select any</span>
            </div>

            <div className="space-y-2">
              {addons.map((addon) => {
                const checked = selectedAddonIds.includes(addon.id);
                return (
                  <label
                    key={addon.id}
                    className={`flex cursor-pointer items-center justify-between rounded-[8px] border px-3.5 py-2.5 text-[13px] transition-colors ${
                      checked
                        ? "border-[#2563EB] bg-[#F8FAFC]"
                        : "border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 text-[#0F172A]">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddon(addon.id)}
                        className="size-4 accent-[#2563EB]"
                      />
                      {addon.name}
                    </span>
                    <span className="text-[12px] font-medium text-[#475569]">
                      +LKR.{addon.price}.00
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Special Instructions */}
          <div className="space-y-1.5">
            <label
              htmlFor="dish-special-notes"
              className="block text-[13px] font-semibold text-[#0F172A]"
            >
              Special Instructions
            </label>
            <input
              id="dish-special-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Light on butter, allergies, or serve with mains..."
              className="h-[42px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          {/* Quantity + Add to Cart */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
            <div className="inline-flex h-[42px] items-center gap-3 rounded-[6px] border border-[#CBD5E1] bg-[#F8FAFC] px-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="inline-flex size-7 items-center justify-center rounded-[4px] bg-white text-[#334155] hover:bg-[#E2E8F0] cursor-pointer"
              >
                <Minus className="size-3.5" />
              </button>
              <span className="min-w-5 text-center text-[14px] font-semibold text-[#0F172A]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="inline-flex size-7 items-center justify-center rounded-[4px] bg-white text-[#334155] hover:bg-[#E2E8F0] cursor-pointer"
              >
                <Plus className="size-3.5" />
              </button>
            </div>

            <Button variant="primary" onClick={handleConfirmAdd}>
              Add to Cart • LKR.{totalPrice.toFixed(2)}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
