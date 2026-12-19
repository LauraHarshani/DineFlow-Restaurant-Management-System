import { useMemo, useState } from "react";
import {
  Leaf,
  Ruler,
  ShieldAlert,
  ShoppingCart,
  SlidersHorizontal,
  Wheat,
  X,
} from "lucide-react";
import Button from "../../../components/common/Button";
import SearchBar from "../../../components/common/SearchBar";
import StatusBadge from "../../../components/common/StatusBadge";
import EmptyState from "../../../components/common/EmptyState";
import { useCart } from "../../../context/CartContext";
import CustomizeDishModal from "./CustomizeDishModal";

const CATEGORIES = ["All Dishes", "Starters", "Mains", "Desserts", "Drinks"];

const DIETARY_FILTERS = [
  { key: "Vegetarian", label: "Vegetarian", icon: Leaf },
  { key: "Gluten-Free", label: "Gluten-Free", icon: Wheat },
  { key: "Dairy-Free", label: "Dairy-Free", icon: SlidersHorizontal },
  { key: "Nut Allergen", label: "Nut Allergen Info", icon: ShieldAlert },
];

const MENU_ITEMS = [
  {
    id: "menu-1",
    name: "Truffle Mushroom Risotto",
    category: "Mains",
    price: 2200,
    status: "available",
    statusLabel: "Available",
    description:
      "Creamy Arborio rice simmered with wild porcini, shaved black truffle, and 24-month Parmigiano.",
    dietaryTags: ["Vegetarian", "Gluten-Free", "Contains Dairy"],
    optionsMeta: "2 sizes • 3 add-ons available",
    image:
      "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "menu-2",
    name: "Pan-Seared Atlantic Salmon",
    category: "Mains",
    price: 2850,
    status: "available",
    statusLabel: "Available",
    description:
      "Crispy-skin salmon fillet served with charred green asparagus and citrus herb reduction.",
    dietaryTags: ["Gluten-Free", "Dairy-Free"],
    optionsMeta: "",
    image:
      "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "menu-3",
    name: "Wagyu Brioche Burger",
    category: "Mains",
    price: 2400,
    status: "low-stock",
    statusLabel: "Low Stock",
    description:
      "Seared Wagyu beef patty, aged sharp cheddar, caramelized shallots, and rosemary fries.",
    dietaryTags: ["Contains Dairy"],
    optionsMeta: "",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "menu-4",
    name: "Heirloom Burrata Salad",
    category: "Starters",
    price: 1950,
    status: "available",
    statusLabel: "Available",
    description:
      "Creamy Pugliese burrata with vine-ripened heirloom tomatoes, sweet basil oil, and toasted pine nuts.",
    dietaryTags: ["Vegetarian", "Nut Allergen"],
    optionsMeta: "",
    image:
      "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "menu-5",
    name: "Dark Chocolate Lava Cake",
    category: "Desserts",
    price: 1100,
    status: "sold-out",
    statusLabel: "Sold Out",
    description:
      "Warm 70% Valrhona chocolate fondant paired with Madagascar vanilla bean gelato.",
    dietaryTags: ["Vegetarian", "Contains Dairy"],
    optionsMeta: "",
    image:
      "https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "menu-6",
    name: "Sparkling Yuzu Matcha Tonic",
    category: "Drinks",
    price: 1400,
    status: "available",
    statusLabel: "Available",
    description:
      "Ceremonial Uji matcha layered over cold-pressed Japanese yuzu citrus and sparkling tonic.",
    dietaryTags: ["Vegetarian", "Dairy-Free"],
    optionsMeta: "",
    image:
      "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=800&q=80",
  },
];

function getBadgeVariant(status) {
  if (status === "available") return "success";
  if (status === "low-stock") return "warning";
  return "danger";
}

function getTagBadgeVariant(tag) {
  if (tag === "Vegetarian" || tag === "Gluten-Free") return "success";
  if (tag === "Contains Dairy") return "warning";
  if (tag === "Nut Allergen") return "danger";
  return "neutral";
}

export default function CustomerMenuPage() {
  const { addToCart } = useCart();

  const [category, setCategory] = useState("All Dishes");
  const [search, setSearch] = useState("");
  const [selectedDietary, setSelectedDietary] = useState([]);
  const [activeDish, setActiveDish] = useState(null);
  const [toast, setToast] = useState(null);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      const matchesCat =
        category === "All Dishes" || item.category === category;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.dietaryTags.some((t) => t.toLowerCase().includes(q));
      const matchesDietary =
        selectedDietary.length === 0 ||
        selectedDietary.every((tag) => item.dietaryTags.includes(tag));
      return matchesCat && matchesQuery && matchesDietary;
    });
  }, [category, search, selectedDietary]);

  function toggleDietary(key) {
    setSelectedDietary((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    );
  }

  function handleQuickAdd(dish) {
    if (dish.status === "sold-out") return;
    addToCart({
      id: dish.id,
      name: dish.name,
      price: dish.price,
      quantity: 1,
      sizeLabel: "Standard Portion",
      addons: [],
      notes: "",
      image: dish.image,
    });
    setToast(`${dish.name} added to cart.`);
  }

  function handleModalAdd(payload) {
    addToCart(payload);
    setToast(`${payload.name} (${payload.quantity}) added to cart.`);
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Header + Search */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[30px] font-semibold tracking-tight text-[#0F172A]">
            Seasonal Menu
          </h1>
          <p className="mt-1 text-[14px] text-[#64748B]">
            Crafted daily by DineFlow Kitchen. Filter by category, dietary
            preference, or allergen.
          </p>
        </div>

        <div className="w-full sm:w-72">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search dishes, ingredients.."
          />
        </div>
      </div>

      {/* Category Tabs + Dietary Filter Chips */}
      <div className="space-y-3 rounded-[10px] border border-[#E2E8F0] bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((tab) => {
            const active = category === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setCategory(tab)}
                className={`h-[36px] rounded-[6px] px-4 text-[13px] font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#2563EB] text-white"
                    : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:bg-[#E2E8F0]"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[12px] font-medium text-[#64748B]">
              Dietary &amp; Allergens:
            </span>
            {DIETARY_FILTERS.map((chip) => {
              const Icon = chip.icon;
              const active = selectedDietary.includes(chip.key);
              return (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => toggleDietary(chip.key)}
                  className={`inline-flex h-7 items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium transition-colors cursor-pointer ${
                    active
                      ? "border-[#2563EB] bg-[#DBEAFE] text-[#1D4ED8]"
                      : "border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F8FAFC]"
                  }`}
                >
                  <Icon className="size-3.5" />
                  <span>{chip.label}</span>
                </button>
              );
            })}
          </div>

          <span className="text-[12px] text-[#64748B]">
            Showing {filteredItems.length} dishes
          </span>
        </div>
      </div>

      {/* Dishes Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-8">
          <EmptyState
            title="No matching dishes found"
            description="Try clearing your search or dietary filters."
            actionLabel="Reset Filters"
            onAction={() => {
              setCategory("All Dishes");
              setSearch("");
              setSelectedDietary([]);
            }}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((dish) => {
            const isSoldOut = dish.status === "sold-out";
            return (
              <article
                key={dish.id}
                className="flex flex-col overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-white"
              >
                <div className="relative">
                  <img
                    src={dish.image}
                    alt={dish.name}
                    className={`h-48 w-full object-cover ${isSoldOut ? "opacity-75" : ""}`}
                  />
                  <div className="absolute top-3 left-3">
                    <StatusBadge
                      label={dish.statusLabel}
                      variant={getBadgeVariant(dish.status)}
                      showDot={false}
                    />
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between space-y-4 p-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-[16px] font-semibold text-[#0F172A]">
                        {dish.name}
                      </h2>
                      <span className="shrink-0 text-[14px] font-semibold text-[#0F172A]">
                        LKR.{dish.price.toLocaleString()}
                      </span>
                    </div>

                    <p className="text-[13px] leading-5 text-[#64748B]">
                      {dish.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {dish.dietaryTags.map((tag) => (
                        <StatusBadge
                          key={tag}
                          label={tag}
                          variant={getTagBadgeVariant(tag)}
                          showDot={false}
                        />
                      ))}
                    </div>

                    {dish.optionsMeta && (
                      <p className="inline-flex items-center gap-1.5 pt-1 text-[12px] font-medium text-[#2563EB]">
                        <Ruler className="size-3.5" />
                        <span>{dish.optionsMeta}</span>
                      </p>
                    )}
                  </div>

                  <div className="border-t border-[#F1F5F9] pt-3">
                    {isSoldOut ? (
                      <Button
                        variant="secondary"
                        disabled
                        className="w-full justify-center"
                      >
                        Unavailable
                      </Button>
                    ) : (
                      <div className="grid grid-cols-12 gap-2">
                        <Button
                          variant="primary"
                          onClick={() => handleQuickAdd(dish)}
                          className="col-span-7 justify-center px-3"
                        >
                          <ShoppingCart className="size-4" />
                          <span>Add to Cart</span>
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={() => setActiveDish(dish)}
                          className="col-span-5 justify-center px-3"
                        >
                          Customize
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Customize Modal */}
      <CustomizeDishModal
        dish={activeDish}
        onClose={() => setActiveDish(null)}
        onAddToCart={handleModalAdd}
      />

      {/* Toast Feedback */}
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
