const STORAGE_KEY = "dineflow_admin_customers_v1";

export const CUSTOMER_SEGMENTS = [
  { key: "all", label: "All Customers" },
  { key: "vip", label: "Regular / VIP" },
  { key: "new", label: "New Customers" },
];

export const INITIAL_CUSTOMERS = [
  {
    id: "cust-1",
    fullName: "Nethmi Perera",
    phone: "+94 77 412 8890",
    email: "nethmi.p@gmail.com",
    ordersCount: 34,
    lifetimeSpend: 142500,
    loyaltyTier: "VIP",
    loyaltyPoints: 4260,
    isNew: false,
    recentOrders: [
      {
        id: "#DF-8492",
        status: "Completed",
        amount: 6400,
        items: "Truffle Burger (x2), Iced Latte",
        date: "Dec 04, 2026",
        orderType: "Dine-in",
      },
      {
        id: "#DF-8418",
        status: "Completed",
        amount: 5250,
        items: "Salmon Bowl, Margherita Pizza",
        date: "Nov 27, 2026",
        orderType: "Takeaway",
      },
    ],
  },
  {
    id: "cust-2",
    fullName: "Kasun Jayawardena",
    phone: "+94 71 905 3321",
    email: "kasun.j@outlook.com",
    ordersCount: 19,
    lifetimeSpend: 68400,
    loyaltyTier: "Gold",
    loyaltyPoints: 1840,
    isNew: false,
    recentOrders: [
      {
        id: "#DF-8475",
        status: "Completed",
        amount: 4800,
        items: "Wood-Fired Pizza, Espresso Tiramisu",
        date: "Dec 02, 2026",
        orderType: "Dine-in",
      },
    ],
  },
  {
    id: "cust-3",
    fullName: "Dilani Fernando",
    phone: "+94 76 288 1045",
    email: "dilani.f@icloud.com",
    ordersCount: 12,
    lifetimeSpend: 41900,
    loyaltyTier: "Gold",
    loyaltyPoints: 1120,
    isNew: false,
    recentOrders: [
      {
        id: "#DF-8450",
        status: "Completed",
        amount: 3900,
        items: "Atlantic Salmon Bowl (x2)",
        date: "Nov 30, 2026",
        orderType: "Delivery",
      },
    ],
  },
  {
    id: "cust-4",
    fullName: "Rohan Silva",
    phone: "+94 77 834 5519",
    email: "rohan.silva@mail.com",
    ordersCount: 4,
    lifetimeSpend: 14200,
    loyaltyTier: "Silver",
    loyaltyPoints: 320,
    isNew: true,
    recentOrders: [
      {
        id: "#DF-8410",
        status: "Completed",
        amount: 2400,
        items: "Truffle Mushroom Burger",
        date: "Nov 25, 2026",
        orderType: "Takeaway",
      },
    ],
  },
];

function readLocalCustomers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_CUSTOMERS));
      return INITIAL_CUSTOMERS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_CUSTOMERS;
  } catch {
    return INITIAL_CUSTOMERS;
  }
}

function writeLocalCustomers(customers) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customers));
  } catch {
    // Ignore storage quota errors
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

export async function fetchCustomers() {
  try {
    const data = await requestJson("/api/customers");
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.customers)) return data.customers;
  } catch {
    // Fallback to local state when backend is not running yet
  }
  return readLocalCustomers();
}

export async function saveCustomer(customer) {
  const current = readLocalCustomers();
  const isUpdate = Boolean(customer.id);

  try {
    const saved = await requestJson(
      isUpdate ? `/api/customers/${customer.id}` : "/api/customers",
      {
        method: isUpdate ? "PUT" : "POST",
        body: JSON.stringify(customer),
      },
    );
    if (saved?.id) {
      const next = isUpdate
        ? current.map((row) => (row.id === saved.id ? saved : row))
        : [saved, ...current];
      writeLocalCustomers(next);
      return saved;
    }
  } catch {
    // Fallback to local persistence
  }

  const normalized = isUpdate
    ? {
        ...current.find((row) => row.id === customer.id),
        ...customer,
      }
    : {
        id: `cust-${Date.now()}`,
        fullName: customer.fullName,
        phone: customer.phone,
        email: customer.email,
        ordersCount: 0,
        lifetimeSpend: 0,
        loyaltyTier: "Silver",
        loyaltyPoints: 0,
        isNew: true,
        recentOrders: [],
      };

  const next = isUpdate
    ? current.map((row) => (row.id === normalized.id ? normalized : row))
    : [normalized, ...current];
  writeLocalCustomers(next);
  return normalized;
}

export async function deleteCustomer(customerId) {
  const current = readLocalCustomers();

  try {
    await requestJson(`/api/customers/${customerId}`, { method: "DELETE" });
  } catch {
    // Fallback to local persistence
  }

  const next = current.filter((row) => row.id !== customerId);
  writeLocalCustomers(next);
  return customerId;
}
