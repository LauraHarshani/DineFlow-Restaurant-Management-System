const STORAGE_KEY = "dineflow_customer_loyalty_v1";

export const COMPLETED_ORDERS = [
  {
    id: "#DF-8492",
    label: "Order #DF-8492 — Table #04 • Dec 04, 2026 (LKR 2,000)",
  },
  {
    id: "#DF-8310",
    label: "Order #DF-8310 — Online Pickup • Nov 28, 2026 (LKR 4,200)",
  },
  {
    id: "#DF-8245",
    label: "Order #DF-8245 — Table #02 • Nov 18, 2026 (LKR 3,650)",
  },
];

export const REWARD_OFFERS = [
  {
    id: "rew-1",
    title: "Free Artisanal Beverage",
    subtitle: "500 pts · Valid for dine-in QR",
    cost: 500,
  },
  {
    id: "rew-2",
    title: "LKR 450 Off Next Order",
    subtitle: "1,000 pts · Min. spend LKR 4,000",
    cost: 1000,
  },
];

const INITIAL_STATE = {
  points: 1450,
  targetPoints: 2000,
  tier: "Gold Tier",
  transactions: [
    {
      id: "tx-1",
      date: "Dec 04, 2026",
      activity: "Dine-in Order #DF-8492 (Table #04)",
      points: 685,
      status: "Earned",
    },
    {
      id: "tx-2",
      date: "Nov 28, 2026",
      activity: "Redeemed: Free Artisanal Beverage",
      points: -500,
      status: "Redeemed",
    },
    {
      id: "tx-3",
      date: "Nov 28, 2026",
      activity: "Online Pickup Order #DF-8310",
      points: 420,
      status: "Earned",
    },
    {
      id: "tx-4",
      date: "Nov 15, 2026",
      activity: "Gold Tier Welcome Bonus",
      points: 250,
      status: "Bonus",
    },
  ],
  feedbacks: [],
};

function formatToday() {
  return new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function readState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_STATE));
      return INITIAL_STATE;
    }
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : INITIAL_STATE;
  } catch {
    return INITIAL_STATE;
  }
}

function writeState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchLoyaltyData() {
  return readState();
}

export async function submitOrderFeedback({ orderId, rating, comment }) {
  const current = readState();
  const bonusPoints = 50;
  const newTx = {
    id: `tx-${Date.now()}`,
    date: formatToday(),
    activity: `Verified Feedback Bonus (${orderId})`,
    points: bonusPoints,
    status: "Bonus",
  };
  const nextPoints = current.points + bonusPoints;
  const nextState = {
    ...current,
    points: nextPoints,
    tier: nextPoints >= current.targetPoints ? "Platinum Tier" : "Gold Tier",
    transactions: [newTx, ...current.transactions],
    feedbacks: [
      {
        id: `fb-${Date.now()}`,
        orderId,
        rating,
        comment,
        date: formatToday(),
      },
      ...(current.feedbacks ?? []),
    ],
  };
  writeState(nextState);
  return nextState;
}

export async function redeemReward(reward) {
  const current = readState();
  if (current.points < reward.cost) {
    throw new Error("Insufficient loyalty points to redeem this reward.");
  }
  const newTx = {
    id: `tx-${Date.now()}`,
    date: formatToday(),
    activity: `Redeemed: ${reward.title}`,
    points: -reward.cost,
    status: "Redeemed",
  };
  const nextPoints = current.points - reward.cost;
  const nextState = {
    ...current,
    points: nextPoints,
    tier: nextPoints >= current.targetPoints ? "Platinum Tier" : "Gold Tier",
    transactions: [newTx, ...current.transactions],
  };
  writeState(nextState);
  return nextState;
}
