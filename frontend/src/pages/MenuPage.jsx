import React, { useState, useMemo } from "react";
import { menuItems, categories, dietaryFilters } from "../data/menuData";
import { useCart } from "../context/CartContext";
import MenuItemModal from "../components/MenuItemModal";

export default function MenuPage() {
  const { addToCart } = useCart();

  // Filter & modal states
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Dishes");
  const [selectedDietary, setSelectedDietary] = useState([]);
  const [customizingItem, setCustomizingItem] = useState(null);

  const toggleDietaryFilter = (filterId) => {
    setSelectedDietary((prev) =>
      prev.includes(filterId)
        ? prev.filter((id) => id !== filterId)
        : [...prev, filterId],
    );
  };

  // Filter dishes by search, category, and dietary/allergen tags
  const filteredDishes = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCategory =
        activeCategory === "All Dishes" || item.category === activeCategory;

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);

      const matchesDietary = selectedDietary.every((tag) => {
        if (tag === "Nut Allergen") {
          return item.allergens.includes("Nut Allergen");
        }
        return item.dietary.includes(tag);
      });

      return matchesCategory && matchesSearch && matchesDietary;
    });
  }, [searchQuery, activeCategory, selectedDietary]);

  // Quick Add to Cart with default portion
  const handleQuickAdd = (item) => {
    const defaultPortion = item.portions?.[0] || {
      id: "standard",
      label: "Standard Portion",
      priceDelta: 0,
    };
    addToCart({
      cartKey: `${item.id}-${defaultPortion.id}--`,
      id: item.id,
      name: item.name,
      image: item.image,
      basePrice: item.price,
      unitPrice: item.price + defaultPortion.priceDelta,
      quantity: 1,
      portion: defaultPortion,
      addOns: [],
      dietary: item.dietary,
      specialInstructions: "",
    });
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* ================= TITLE & SEARCH BAR ================= */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Seasonal Menu
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Crafted daily by DineFlow Kitchen. Filter by category, dietary
            preference, or allergen.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <svg
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"
            />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search dishes, ingredients..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
          />
        </div>
      </div>

      {/* ================= CATEGORY & DIETARY FILTER BAR ================= */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-8 shadow-xs space-y-4">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeCategory === cat
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Dietary & Allergens Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 mr-1">
              Dietary & Allergens:
            </span>
            {dietaryFilters.map((filter) => {
              const active = selectedDietary.includes(filter.id);
              return (
                <button
                  key={filter.id}
                  onClick={() => toggleDietaryFilter(filter.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? "bg-blue-50 border-blue-600 text-blue-700"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
          <span className="text-xs text-slate-500">
            Showing {filteredDishes.length}{" "}
            {filteredDishes.length === 1 ? "dish" : "dishes"}
          </span>
        </div>
      </div>

      {/* ================= MENU CARDS GRID ================= */}
      {filteredDishes.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <p className="text-slate-600 font-medium">
            No dishes match your filters.
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setActiveCategory("All Dishes");
              setSelectedDietary([]);
            }}
            className="mt-3 text-sm font-semibold text-blue-600 hover:underline cursor-pointer"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDishes.map((item) => {
            const isSoldOut = item.status === "Sold Out";
            return (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs hover:shadow-md transition-shadow flex flex-col"
              >
                {/* Image + Status Badge */}
                <div className="relative overflow-hidden rounded-lg aspect-[16/10] bg-slate-100 mb-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className={`w-full h-full object-cover ${isSoldOut ? "opacity-60 grayscale-[30%]" : ""}`}
                  />
                  <span
                    className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      item.status === "Available"
                        ? "bg-emerald-100 text-emerald-700"
                        : item.status === "Low Stock"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                {/* Title & Price */}
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900">
                    {item.name}
                  </h3>
                  <span className="text-sm font-bold text-slate-900 shrink-0">
                    LKR.{item.price}
                  </span>
                </div>

                {/* Description */}
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed flex-1">
                  {item.description}
                </p>

                {/* Dietary & Allergen Badges */}
                <div className="flex flex-wrap items-center gap-1.5 mt-3">
                  {item.dietary.map((tag) => (
                    <span
                      key={tag}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                        tag === "Vegetarian"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {tag}
                    </span>
                  ))}
                  {item.allergens.map((allergen) => (
                    <span
                      key={allergen}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                        allergen === "Nut Allergen"
                          ? "bg-rose-50 text-rose-600"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {allergen}
                    </span>
                  ))}
                </div>

                {item.customizationHint && (
                  <p className="text-[11px] text-blue-600 font-medium mt-2">
                    ⚙ {item.customizationHint}
                  </p>
                )}

                {/* Action Buttons */}
                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center gap-2.5">
                  {isSoldOut ? (
                    <button
                      disabled
                      className="w-full py-2.5 text-xs font-semibold text-slate-400 bg-slate-100 rounded-lg cursor-not-allowed"
                    >
                      Unavailable
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => handleQuickAdd(item)}
                        className="flex-1 py-2.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
                      >
                        🛒 Add to Cart
                      </button>
                      <button
                        onClick={() => setCustomizingItem(item)}
                        className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        Customize
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Customize / Menu Details Modal */}
      {customizingItem && (
        <MenuItemModal
          item={customizingItem}
          onClose={() => setCustomizingItem(null)}
        />
      )}
    </div>
  );
}
