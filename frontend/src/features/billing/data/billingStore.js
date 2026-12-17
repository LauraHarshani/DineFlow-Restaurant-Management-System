
export const STORAGE_KEY = 'dineflow-billing-orders-v1'

export const INITIAL_ORDERS = [
  {
    id: 'ORD-2048',
    customer: 'Kasun Perera',
    contact: '+94 77 458 9120',
    date: '07 Dec 2026, 12:40',
    type: 'Dine-In',
    table: 'Table 04',
    invoiceNo: 'INV-2026-0143',
    discountRate: 5,
    serviceRate: 10,
    taxRate: 8,
    paidAmount: 0,
    payments: [],
    items: [
      { id: 1, name: 'Sri Lankan Chicken Kottu (Large)', unitPrice: 1850, qty: 2 },
      { id: 2, name: 'Grilled Seer Fish Fillet', unitPrice: 2450, qty: 1 },
      { id: 3, name: 'Fresh Lime Soda', unitPrice: 450, qty: 2 },
    ],
  },
  {
    id: 'ORD-2046',
    customer: 'Chamari Silva',
    contact: '+94 71 321 4567',
    date: '07 Dec 2026, 12:15',
    type: 'Dine-In',
    table: 'Table 07',
    invoiceNo: 'INV-2026-0141',
    discountRate: 0,
    serviceRate: 0,
    taxRate: 0,
    paidAmount: 7500,
    payments: [
      {
        id: 'TXN-8841',
        amount: 7500,
        method: 'Card (Simulated)',
        date: '07 Dec 2026',
        reference: 'TXN-8841',
      },
    ],
    items: [
      { id: 4, name: 'Seafood Nasi Goreng', unitPrice: 1450, qty: 3 },
      { id: 5, name: 'Devilled Prawns Platter', unitPrice: 7500, qty: 1 },
    ],
  },
  {
    id: 'ORD-2047',
    customer: 'Nadeesha Fernando',
    contact: '+94 77 891 4402',
    date: '07 Dec 2026, 11:50',
    type: 'Takeaway',
    table: '-',
    invoiceNo: 'INV-2026-0142',
    discountRate: 0,
    serviceRate: 0,
    taxRate: 0,
    paidAmount: 12450,
    payments: [
      {
        id: 'TXN-8839',
        amount: 12450,
        method: 'Cash',
        date: '07 Dec 2026',
        reference: 'TXN-8839',
        cashReceived: 13000,
        change: 550,
      },
    ],
    items: [
      { id: 6, name: 'Mutton Biryani Family Pack', unitPrice: 6800, qty: 1 },
      { id: 7, name: 'Crispy Calamari Rings', unitPrice: 2100, qty: 2 },
      { id: 8, name: 'Fresh Fruit Juice', unitPrice: 1450, qty: 1 },
    ],
  },
  {
    id: 'ORD-2045',
    customer: 'Tharindu Jayasinghe',
    contact: '+94 76 555 1234',
    date: '07 Dec 2026, 11:10',
    type: 'Delivery',
    table: '-',
    invoiceNo: 'INV-2026-0140',
    discountRate: 0,
    serviceRate: 0,
    taxRate: 0,
    paidAmount: 4920,
    payments: [
      {
        id: 'TXN-8838',
        amount: 4920,
        method: 'Digital Payment',
        date: '07 Dec 2026',
        reference: 'TXN-8838',
      },
    ],
    items: [
      { id: 9, name: 'Chicken Fried Rice', unitPrice: 1350, qty: 2 },
      { id: 10, name: 'Hot Butter Cuttlefish', unitPrice: 2220, qty: 1 },
    ],
  },
]

export function readBillingOrders() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (saved !== null) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed)) return parsed
    }
  } catch (error) {
    console.error('Could not read billing data:', error)
  }

  return INITIAL_ORDERS
}

export function saveBillingOrders(orders) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders))
  } catch (error) {
    console.error('Could not save billing data:', error)
  }
}

export function money(value) {
  return `LKR ${Number(value || 0).toLocaleString('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export function calculateBill(order) {
  const subtotal = order.items.reduce(
    (sum, item) => sum + item.unitPrice * item.qty,
    0,
  )

  const discount = subtotal * (order.discountRate / 100)
  const discountedSubtotal = subtotal - discount
  const serviceCharge = discountedSubtotal * (order.serviceRate / 100)
  const tax = discountedSubtotal * (order.taxRate / 100)
  const total = discountedSubtotal + serviceCharge + tax
  const paid = Number(order.paidAmount || 0)
  const remaining = Math.max(total - paid, 0)

  return {
    subtotal,
    discount,
    serviceCharge,
    tax,
    total,
    paid,
    remaining,
  }
}

export function getStatus(order) {
  const bill = calculateBill(order)

  if (bill.remaining <= 0.005) return 'paid'
  if (bill.paid > 0) return 'partial'
  return 'unpaid'
}
