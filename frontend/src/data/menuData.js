// Menu items matching the DineFlow Seasonal Menu design
export const menuItems = [
  {
    id: 1,
    name: "Truffle Mushroom Risotto",
    category: "Mains",
    price: 2200,
    status: "Available",
    description:
      "Creamy Arborio rice simmered with wild porcini, shaved black truffle, and 24-month Parmigiano.",
    image:
      "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=800&q=80",
    dietary: ["Vegetarian", "Gluten-Free"],
    allergens: ["Contains Dairy"],
    customizationHint: "2 sizes • 3 add-ons available",
    portions: [
      { id: "regular", label: "Regular (320g)", priceDelta: 0 },
      { id: "sharing", label: "Chef's Sharing (500g)", priceDelta: 300 },
    ],
    addOns: [
      { id: "truffle", label: "Extra Shaved Black Truffle", price: 350 },
      {
        id: "prawns",
        label: "Grilled Garlic Tiger Prawns (3 pcs)",
        price: 460,
      },
      { id: "parmigiano", label: "24-Month Aged Parmigiano Crisp", price: 200 },
    ],
  },
  {
    id: 2,
    name: "Pan-Seared Atlantic Salmon",
    category: "Mains",
    price: 2850,
    status: "Available",
    description:
      "Crispy-skin salmon fillet served with charred green asparagus and citrus herb reduction.",
    image:
      "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80",
    dietary: ["Gluten-Free", "Dairy-Free"],
    allergens: [],
    portions: [
      { id: "standard", label: "Standard Portion", priceDelta: 0 },
      { id: "large", label: "Large Fillet", priceDelta: 650 },
    ],
    addOns: [
      { id: "asparagus", label: "Extra Charred Asparagus", price: 300 },
      { id: "citrus-sauce", label: "Extra Citrus Herb Reduction", price: 150 },
    ],
  },
  {
    id: 3,
    name: "Wagyu Brioche Burger",
    category: "Mains",
    price: 2400,
    status: "Low Stock",
    description:
      "Seared Wagyu beef patty, aged sharp cheddar, caramelized shallots, and rosemary fries.",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
    dietary: [],
    allergens: ["Contains Dairy"],
    portions: [
      { id: "single", label: "Single Patty", priceDelta: 0 },
      { id: "double", label: "Double Wagyu Patty", priceDelta: 900 },
    ],
    addOns: [
      { id: "cheddar", label: "Extra Aged Cheddar", price: 250 },
      { id: "egg", label: "Free-Range Fried Egg", price: 200 },
    ],
  },
  {
    id: 4,
    name: "Heirloom Burrata Salad",
    category: "Starters",
    price: 1950,
    status: "Available",
    description:
      "Creamy Pugliese burrata with vine-ripened heirloom tomatoes, sweet basil oil, and toasted pine nuts.",
    image:
      "https://images.unsplash.com/photo-1592417817098-8fd3d9eb14a5?auto=format&fit=crop&w=800&q=80",
    dietary: ["Vegetarian"],
    allergens: ["Nut Allergen"],
    portions: [{ id: "standard", label: "Standard Bowl", priceDelta: 0 }],
    addOns: [
      { id: "sourdough", label: "Grilled Sourdough Slices", price: 250 },
      { id: "balsamic", label: "Aged Balsamic Glaze", price: 150 },
    ],
  },
  {
    id: 5,
    name: "Dark Chocolate Lava Cake",
    category: "Desserts",
    price: 1100,
    status: "Sold Out",
    description:
      "Warm 70% Valrhona chocolate fondant paired with Madagascar vanilla bean gelato.",
    image:
      "https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=800&q=80",
    dietary: ["Vegetarian"],
    allergens: ["Contains Dairy"],
    portions: [{ id: "standard", label: "Single Serving", priceDelta: 0 }],
    addOns: [],
  },
  {
    id: 6,
    name: "Sparkling Yuzu Matcha Tonic",
    category: "Drinks",
    price: 1400,
    status: "Available",
    description:
      "Ceremonial Uji matcha layered over cold-pressed Japanese yuzu citrus and sparkling tonic.",
    image:
      "https://images.unsplash.com/photo-1515823662972-da6a2e4d3002?auto=format&fit=crop&w=800&q=80",
    dietary: ["Vegetarian", "Dairy-Free"],
    allergens: [],
    portions: [
      { id: "tall", label: "Chilled Tall Glass", priceDelta: 0 },
      { id: "pitcher", label: "Sharing Carafe", priceDelta: 1200 },
    ],
    addOns: [
      { id: "less-ice", label: "Less Ice", price: 0 },
      { id: "extra-yuzu", label: "Extra Yuzu Shot", price: 200 },
    ],
  },
];

export const categories = [
  "All Dishes",
  "Starters",
  "Mains",
  "Desserts",
  "Drinks",
];

export const dietaryFilters = [
  { id: "Vegetarian", label: "Vegetarian" },
  { id: "Gluten-Free", label: "Gluten-Free" },
  { id: "Dairy-Free", label: "Dairy-Free" },
  { id: "Nut Allergen", label: "Nut Allergen Info" },
];
