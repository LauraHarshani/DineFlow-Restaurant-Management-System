
export const INVENTORY_STORAGE_KEY = 'dineflow-inventory-items-v1'

export const INITIAL_INVENTORY_ITEMS = [
  {
    id: 'INV-001',
    sku: 'RICE-01',
    name: 'Basmati Rice',
    category: 'Grains & Dry',
    quantity: 45,
    unit: 'kg',
    minimumStock: 15,
    unitCost: 420,
    expiryDate: '2027-06-30',
    supplier: 'City Food Wholesalers',
    storageLocation: 'Dry Store A',
  },
  {
    id: 'INV-002',
    sku: 'CHK-02',
    name: 'Chicken Breast',
    category: 'Meat & Poultry',
    quantity: 18,
    unit: 'kg',
    minimumStock: 10,
    unitCost: 1350,
    expiryDate: '2027-01-14',
    supplier: 'Fresh Farm Suppliers',
    storageLocation: 'Walk-in Chiller #1 (2°C)',
  },
  {
    id: 'INV-003',
    sku: 'FSH-03',
    name: 'Fresh Seer Fish',
    category: 'Seafood',
    quantity: 4,
    unit: 'kg',
    minimumStock: 10,
    unitCost: 2600,
    expiryDate: '2027-01-10',
    supplier: 'Ocean Fresh Distributors',
    storageLocation: 'Walk-in Chiller #2',
  },
  {
    id: 'INV-004',
    sku: 'POT-04',
    name: 'Potatoes',
    category: 'Produce',
    quantity: 28,
    unit: 'kg',
    minimumStock: 10,
    unitCost: 340,
    expiryDate: '2026-12-25',
    supplier: 'Fresh Farm Suppliers',
    storageLocation: 'Vegetable Storage',
  },
  {
    id: 'INV-005',
    sku: 'TOM-05',
    name: 'Tomatoes',
    category: 'Produce',
    quantity: 6,
    unit: 'kg',
    minimumStock: 8,
    unitCost: 480,
    expiryDate: '2027-01-11',
    supplier: 'Fresh Farm Suppliers',
    storageLocation: 'Vegetable Storage',
  },
  {
    id: 'INV-006',
    sku: 'ONI-06',
    name: 'Red Onions',
    category: 'Produce',
    quantity: 22,
    unit: 'kg',
    minimumStock: 10,
    unitCost: 390,
    expiryDate: '2027-01-15',
    supplier: 'Fresh Farm Suppliers',
    storageLocation: 'Dry Vegetable Store',
  },
  {
    id: 'INV-007',
    sku: 'FLR-07',
    name: 'Wheat Flour',
    category: 'Grains & Dry',
    quantity: 30,
    unit: 'kg',
    minimumStock: 10,
    unitCost: 260,
    expiryDate: '2027-05-01',
    supplier: 'City Food Wholesalers',
    storageLocation: 'Dry Store A',
  },
  {
    id: 'INV-008',
    sku: 'CHS-08',
    name: 'Cheddar Cheese',
    category: 'Dairy',
    quantity: 0,
    unit: 'kg',
    minimumStock: 5,
    unitCost: 3400,
    expiryDate: '2026-12-28',
    supplier: 'City Food Wholesalers',
    storageLocation: 'Dairy Chiller',
  },
  {
    id: 'INV-009',
    sku: 'MLK-09',
    name: 'Fresh Milk',
    category: 'Dairy',
    quantity: 12,
    unit: 'L',
    minimumStock: 8,
    unitCost: 520,
    expiryDate: '2026-12-20',
    supplier: 'Fresh Farm Suppliers',
    storageLocation: 'Dairy Chiller',
  },
  {
    id: 'INV-010',
    sku: 'OIL-10',
    name: 'Coconut Cooking Oil',
    category: 'Grains & Dry',
    quantity: 20,
    unit: 'L',
    minimumStock: 8,
    unitCost: 1150,
    expiryDate: '2027-08-01',
    supplier: 'City Food Wholesalers',
    storageLocation: 'Dry Store B',
  },
  {
    id: 'INV-011',
    sku: 'BEV-11',
    name: 'Ceylon Iced Tea',
    category: 'Beverages',
    quantity: 48,
    unit: 'bottles',
    minimumStock: 20,
    unitCost: 180,
    expiryDate: '2027-04-12',
    supplier: 'Prime Beverage Suppliers',
    storageLocation: 'Beverage Store',
  },
]

export function readInventoryItems() {
  try {
    const saved = localStorage.getItem(INVENTORY_STORAGE_KEY)

    if (saved !== null) {
      const parsed = JSON.parse(saved)

      if (Array.isArray(parsed)) {
        return parsed
      }
    }
  } catch (error) {
    console.error('Could not read inventory data:', error)
  }

  return INITIAL_INVENTORY_ITEMS
}

export function saveInventoryItems(items) {
  try {
    localStorage.setItem(
      INVENTORY_STORAGE_KEY,
      JSON.stringify(items)
    )
  } catch (error) {
    console.error('Could not save inventory data:', error)
  }
}

export function getStockStatus(item) {
  if (Number(item.quantity) <= 0) {
    return 'Out of Stock'
  }

  if (Number(item.quantity) <= Number(item.minimumStock)) {
    return 'Low Stock'
  }

  return 'In Stock'
}

export function getExpiryStatus(item) {
  if (!item.expiryDate) {
    return 'No Expiry Date'
  }

  const expiry = new Date(`${item.expiryDate}T00:00:00`)
  const today = new Date()

  today.setHours(0, 0, 0, 0)

  const days = Math.ceil(
    (expiry.getTime() - today.getTime()) /
      (1000 * 60 * 60 * 24)
  )

  if (days < 0) {
    return 'Expired'
  }

  if (days <= 7) {
    return 'Expiring Soon'
  }

  return 'Valid'
}

export function getStockValue(item) {
  return Number(item.quantity) * Number(item.unitCost)
}

export function inventoryMoney(value) {
  return `LKR ${Number(value || 0).toLocaleString('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export function formatInventoryDate(value) {
  if (!value) return '-'

  const date = new Date(`${value}T00:00:00`)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}



export const STOCK_MOVEMENTS_STORAGE_KEY =
  'dineflow-stock-movements-v1'

export const INITIAL_STOCK_MOVEMENTS = [
  {
    id: 'ADJ-309',
    itemId: 'INV-003',
    date: '2026-12-07T08:30:00',
    movementType: 'Decrease',
    reason: 'Wastage',
    reference: 'KIT-WST-09',
    previousQty: 5,
    quantityChange: -1,
    updatedQty: 4,
    unit: 'kg',
    recordedBy: 'Dilshan Kumara',
    notes: 'Damaged fish recorded during kitchen preparation.',
  },
  {
    id: 'ADJ-308',
    itemId: 'INV-001',
    date: '2026-12-06T16:15:00',
    movementType: 'Increase',
    reason: 'Stock Receiving',
    reference: 'PO-2026-082',
    previousQty: 20,
    quantityChange: 25,
    updatedQty: 45,
    unit: 'kg',
    recordedBy: 'Dilshan Kumara',
    notes: 'Received stock from supplier.',
  },
  {
    id: 'ADJ-307',
    itemId: 'INV-009',
    date: '2026-12-05T09:15:00',
    movementType: 'Decrease',
    reason: 'Expired Goods',
    reference: 'EXP-CHK-04',
    previousQty: 14,
    quantityChange: -2,
    updatedQty: 12,
    unit: 'L',
    recordedBy: 'Sachini Perera',
    notes: 'Expired milk removed from available stock.',
  },
]

export function readStockMovements() {
  try {
    const saved = localStorage.getItem(
      STOCK_MOVEMENTS_STORAGE_KEY
    )

    if (saved !== null) {
      const parsed = JSON.parse(saved)

      if (Array.isArray(parsed)) {
        return parsed
      }
    }
  } catch (error) {
    console.error('Could not read stock movements:', error)
  }

  return INITIAL_STOCK_MOVEMENTS
}

export function saveStockMovements(movements) {
  try {
    localStorage.setItem(
      STOCK_MOVEMENTS_STORAGE_KEY,
      JSON.stringify(movements)
    )
  } catch (error) {
    console.error('Could not save stock movements:', error)
  }
}
