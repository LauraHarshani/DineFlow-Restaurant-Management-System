import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CART_STORAGE_KEY = "dineflow_customer_cart_v1";

const PROMO_CODES = {
  DINE15: {
    code: "DINE15",
    type: "percentage",
    value: 15,
    label: "15% off subtotal",
  },
  WEEKEND20: {
    code: "WEEKEND20",
    type: "percentage",
    value: 20,
    label: "20% off subtotal",
  },
  LUNCH500: {
    code: "LUNCH500",
    type: "fixed",
    value: 500,
    label: "LKR 500 off subtotal",
  },
};

const INITIAL_ITEMS = [
  {
    lineId: "seed-1",
    id: "menu-1",
    name: "Truffle Mushroom Risotto",
    price: 2200,
    quantity: 1,
    sizeLabel: "Regular (320g)",
    addons: [{ id: "truffle", name: "Extra Shaved Black Truffle", price: 350 }],
    notes: "Light on butter",
    image:
      "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=400&q=80",
  },
  {
    lineId: "seed-2",
    id: "menu-2",
    name: "Pan-Seared Atlantic Salmon",
    price: 2850,
    quantity: 1,
    sizeLabel: "Standard Portion",
    addons: [],
    notes: "",
    image:
      "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=400&q=80",
  },
  {
    lineId: "seed-3",
    id: "menu-6",
    name: "Sparkling Yuzu Matcha Tonic",
    price: 1400,
    quantity: 1,
    sizeLabel: "Chilled Tall Glass",
    addons: [],
    notes: "Less Ice",
    image:
      "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=400&q=80",
  },
];

const CartContext = createContext(null);

function readInitialCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return INITIAL_ITEMS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_ITEMS;
  } catch {
    return INITIAL_ITEMS;
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readInitialCart);
  const [orderType, setOrderType] = useState("Dine-in"); // 'Dine-in' | 'Takeaway' | 'Delivery'
  const [appliedPromo, setAppliedPromo] = useState(PROMO_CODES.DINE15);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  function addToCart(payload) {
    const unitPrice =
      Number(payload.price || 0) +
      Number(payload.sizePrice || 0) +
      (payload.addons || []).reduce((sum, a) => sum + Number(a.price || 0), 0);

    const qty = Math.max(1, Number(payload.quantity || 1));
    const addonsKey = (payload.addons || [])
      .map((a) => a.id || a.name)
      .sort()
      .join(",");
    const notes = (payload.notes || "").trim();
    const sizeLabel = payload.sizeLabel || "Standard Portion";
    const matchKey = `${payload.id}__${sizeLabel}__${addonsKey}__${notes}`;

    setItems((prev) => {
      const existingIndex = prev.findIndex((row) => row.matchKey === matchKey);
      if (existingIndex !== -1) {
        return prev.map((row, idx) =>
          idx === existingIndex
            ? { ...row, quantity: row.quantity + qty }
            : row,
        );
      }
      return [
        ...prev,
        {
          lineId: `line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          matchKey,
          id: payload.id,
          name: payload.name,
          price: unitPrice,
          quantity: qty,
          sizeLabel,
          addons: payload.addons || [],
          notes,
          image: payload.image,
        },
      ];
    });
  }

  function updateQuantity(lineId, delta) {
    setItems((prev) =>
      prev
        .map((row) =>
          row.lineId === lineId
            ? { ...row, quantity: row.quantity + delta }
            : row,
        )
        .filter((row) => row.quantity > 0),
    );
  }

  function removeItem(lineId) {
    setItems((prev) => prev.filter((row) => row.lineId !== lineId));
  }

  function clearCart() {
    setItems([]);
    setAppliedPromo(null);
  }

  function applyPromoCode(codeInput) {
    const normalized = String(codeInput || "")
      .trim()
      .toUpperCase();
    if (!normalized) {
      return { ok: false, message: "Enter a promo code." };
    }
    const promo = PROMO_CODES[normalized];
    if (!promo) {
      return {
        ok: false,
        message:
          "Invalid or expired promo code. Try DINE15, WEEKEND20, or LUNCH500.",
      };
    }
    setAppliedPromo(promo);
    return {
      ok: true,
      message: `Code ${promo.code} applied (${promo.label}).`,
    };
  }

  const summary = useMemo(() => {
    const itemCount = items.reduce((sum, row) => sum + row.quantity, 0);
    const subtotal = items.reduce(
      (sum, row) => sum + Number(row.price || 0) * row.quantity,
      0,
    );

    let discount = 0;
    if (appliedPromo && subtotal > 0) {
      discount =
        appliedPromo.type === "percentage"
          ? Number(((subtotal * appliedPromo.value) / 100).toFixed(2))
          : Math.min(subtotal, appliedPromo.value);
    }

    const discountedSubtotal = Math.max(0, subtotal - discount);
    const taxAndService = Number((discountedSubtotal * 0.1).toFixed(2));
    const totalPayable = Number(
      (discountedSubtotal + taxAndService).toFixed(2),
    );
    const loyaltyPointsEarned = Math.round(totalPayable * 0.1);

    return {
      itemCount,
      subtotal,
      discount,
      taxAndService,
      totalPayable,
      loyaltyPointsEarned,
    };
  }, [items, appliedPromo]);

  const value = useMemo(
    () => ({
      items,
      orderType,
      setOrderType,
      appliedPromo,
      applyPromoCode,
      addToCart,
      updateQuantity,
      removeItem,
      clearCart,
      ...summary,
    }),
    [items, orderType, appliedPromo, summary],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
