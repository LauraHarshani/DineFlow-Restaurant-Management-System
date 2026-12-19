const STORAGE_KEY = "dineflow_admin_promotions_v1";

export const PROMOTION_FILTERS = [
  { key: "all", label: "All Promotions" },
  { key: "active", label: "Active" },
  { key: "scheduled", label: "Scheduled" },
  { key: "expired", label: "Expired" },
];

export const INITIAL_PROMOTIONS = [
  {
    id: "promo-1",
    name: "Weekend Dine-In Special",
    code: "WEEKEND20",
    discountType: "percentage", // 'percentage' | 'fixed'
    discountValue: 20,
    startDate: "2026-12-01",
    endDate: "2026-12-31",
    usedCount: 412,
    usageLimit: 500,
    status: "active", // 'active' | 'scheduled' | 'expired'
    isActive: true,
  },
  {
    id: "promo-2",
    name: "Weekday Express Lunch",
    code: "LUNCH500",
    discountType: "fixed",
    discountValue: 500,
    startDate: "2026-11-15",
    endDate: "2026-12-20",
    usedCount: 289,
    usageLimit: 400,
    status: "active",
    isActive: true,
  },
  {
    id: "promo-3",
    name: "VIP Loyalty Reward",
    code: "VIPPLAT15",
    discountType: "percentage",
    discountValue: 15,
    startDate: "2026-12-01",
    endDate: "2027-01-15",
    usedCount: 164,
    usageLimit: 200,
    status: "active",
    isActive: true,
  },
  {
    id: "promo-4",
    name: "Autumn Harvest Feast",
    code: "HARVEST10",
    discountType: "fixed",
    discountValue: 1000,
    startDate: "2026-10-01",
    endDate: "2026-11-30",
    usedCount: 419,
    usageLimit: 500,
    status: "expired",
    isActive: false,
  },
];

function computeStatus(promo) {
  if (!promo.isActive) return "expired";
  const today = new Date().toISOString().slice(0, 10);
  if (promo.endDate && promo.endDate < today) return "expired";
  if (promo.startDate && promo.startDate > today) return "scheduled";
  return "active";
}

function readLocalPromotions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_PROMOTIONS));
      return INITIAL_PROMOTIONS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_PROMOTIONS;
  } catch {
    return INITIAL_PROMOTIONS;
  }
}

function writeLocalPromotions(promotions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(promotions));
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

export async function fetchPromotions() {
  try {
    const data = await requestJson("/api/promotions");
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.promotions)) return data.promotions;
  } catch {
    // Fallback to local state when backend is not running yet
  }
  return readLocalPromotions();
}

export async function savePromotion(promo) {
  const current = readLocalPromotions();
  const isUpdate = Boolean(promo.id);

  try {
    const saved = await requestJson(
      isUpdate ? `/api/promotions/${promo.id}` : "/api/promotions",
      {
        method: isUpdate ? "PUT" : "POST",
        body: JSON.stringify(promo),
      },
    );
    if (saved?.id) {
      const next = isUpdate
        ? current.map((row) => (row.id === saved.id ? saved : row))
        : [saved, ...current];
      writeLocalPromotions(next);
      return saved;
    }
  } catch {
    // Fallback to local persistence
  }

  const existing = isUpdate ? current.find((row) => row.id === promo.id) : null;
  const normalized = {
    id: promo.id ?? `promo-${Date.now()}`,
    name: promo.name,
    code: promo.code.toUpperCase(),
    discountType: promo.discountType,
    discountValue: Number(promo.discountValue),
    startDate: promo.startDate,
    endDate: promo.endDate,
    usedCount: existing?.usedCount ?? 0,
    usageLimit: existing?.usageLimit ?? 500,
    isActive: Boolean(promo.isActive),
  };
  normalized.status = computeStatus(normalized);

  const next = isUpdate
    ? current.map((row) => (row.id === normalized.id ? normalized : row))
    : [normalized, ...current];
  writeLocalPromotions(next);
  return normalized;
}

export async function deletePromotion(promoId) {
  const current = readLocalPromotions();

  try {
    await requestJson(`/api/promotions/${promoId}`, { method: "DELETE" });
  } catch {
    // Fallback to local persistence
  }

  const next = current.filter((row) => row.id !== promoId);
  writeLocalPromotions(next);
  return promoId;
}
