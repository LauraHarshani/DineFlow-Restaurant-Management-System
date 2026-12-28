const STORAGE_KEY = "dineflow_admin_menu_items_v1";

export const MENU_CATEGORIES = [
  "All Items",
  "Burgers & Mains",
  "Wood-Fired Pizza",
  "Bowls & Salads",
  "Desserts",
];

export const DIETARY_TAG_OPTIONS = [
  "Contains Dairy",
  "Contains Gluten",
  "Vegetarian",
  "Vegan",
  "Nut Allergen",
];

export const INITIAL_MENU_ITEMS = [
  {
    id: "menu-1",
    name: "Truffle Mushroom Burger",
    category: "Burgers & Mains",
    basePrice: 2400,
    status: "available", // 'available' | 'low-stock' | 'sold-out'
    description:
      "Seared patty, wild mushrooms, aged cheese, and truffle aioli.",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80",
    sizes: [
      { id: "s1", name: "Single Patty (6 oz)", priceDelta: 0 },
      { id: "s2", name: "Double Patty (12 oz)", priceDelta: 500 },
    ],
    addOns: [
      { id: "a1", name: "Truffle Aioli", price: 300, selected: true },
      { id: "a2", name: "Gluten-Free Bun", price: 450, selected: true },
    ],
    dietaryTags: ["Contains Dairy", "Contains Gluten"],
  },
  {
    id: "menu-2",
    name: "Atlantic Salmon Bowl",
    category: "Bowls & Salads",
    basePrice: 1900,
    status: "available",
    description:
      "Grilled salmon, quinoa, avocado, greens, and citrus dressing.",
    image:
      "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=400&q=80",
    sizes: [
      { id: "s3", name: "Regular Bowl", priceDelta: 0 },
      { id: "s4", name: "Large Bowl", priceDelta: 400 },
    ],
    addOns: [{ id: "a3", name: "Extra Avocado", price: 250, selected: false }],
    dietaryTags: ["Vegetarian"],
  },
  {
    id: "menu-3",
    name: "Neapolitan Margherita Pizza",
    category: "Wood-Fired Pizza",
    basePrice: 2600,
    status: "available",
    description: "San Marzano tomato, fresh mozzarella, basil, and olive oil.",
    image:
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=400&q=80",
    sizes: [
      { id: "s5", name: '10" Classic', priceDelta: 0 },
      { id: "s6", name: '14" Sharing', priceDelta: 850 },
    ],
    addOns: [
      { id: "a4", name: "Chili Honey Drizzle", price: 200, selected: false },
    ],
    dietaryTags: ["Vegetarian", "Contains Dairy", "Contains Gluten"],
  },
  {
    id: "menu-4",
    name: "Classic Espresso Tiramisu",
    category: "Desserts",
    basePrice: 1300,
    status: "sold-out",
    description: "Mascarpone cream, espresso-soaked ladyfingers, and cocoa.",
    image:
      "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=400&q=80",
    sizes: [{ id: "s7", name: "Single Serving", priceDelta: 0 }],
    addOns: [],
    dietaryTags: ["Contains Dairy"],
  },
];

function readLocalItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_MENU_ITEMS));
      return INITIAL_MENU_ITEMS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_MENU_ITEMS;
  } catch {
    return INITIAL_MENU_ITEMS;
  }
}

function writeLocalItems(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
}

async function requestJson(path, options) {
  const baseUrl = import.meta.env?.VITE_API_BASE_URL;
  if (!baseUrl) return null;

  const token = localStorage.getItem("token");
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    },
  });

  if (!response.ok) {
    throw new Error(`API request failed (${response.status})`);
  }
  return response.json();
}

export async function fetchMenuItems() {
  try {
    const data = await requestJson("/api/menu-items");
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.items)) return data.items;
  } catch {
    // Fallback to local state when backend is not running yet
  }
  return readLocalItems();
}

export async function saveMenuItem(item) {
  const current = readLocalItems();
  const isUpdate = Boolean(item.id);

  try {
    const saved = await requestJson(
      isUpdate ? `/api/menu-items/${item.id}` : "/api/menu-items",
      {
        method: isUpdate ? "PUT" : "POST",
        body: JSON.stringify(item),
      },
    );
    if (saved?.id) {
      const next = isUpdate
        ? current.map((row) => (row.id === saved.id ? saved : row))
        : [saved, ...current];
      writeLocalItems(next);
      return saved;
    }
  } catch {
    // Fallback to local persistence
  }

  const normalized = {
    ...item,
    id: item.id ?? `menu-${Date.now()}`,
  };
  const next = isUpdate
    ? current.map((row) => (row.id === normalized.id ? normalized : row))
    : [normalized, ...current];
  writeLocalItems(next);
  return normalized;
}

export async function toggleMenuAvailability(itemId, isAvailable) {
  const current = readLocalItems();
  const nextStatus = isAvailable ? "available" : "sold-out";

  try {
    await requestJson(`/api/menu-items/${itemId}/availability`, {
      method: "PATCH",
      body: JSON.stringify({ isAvailable, status: nextStatus }),
    });
  } catch {
    // Fallback to local persistence
  }

  const next = current.map((row) =>
    row.id === itemId ? { ...row, status: nextStatus } : row,
  );
  writeLocalItems(next);
  return next.find((row) => row.id === itemId);
}

export async function deleteMenuItem(itemId) {
  const current = readLocalItems();

  try {
    await requestJson(`/api/menu-items/${itemId}`, { method: "DELETE" });
  } catch {
    // Fallback to local persistence
  }

  const next = current.filter((row) => row.id !== itemId);
  writeLocalItems(next);
  return itemId;
}
