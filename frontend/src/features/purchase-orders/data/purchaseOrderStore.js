
import { readSuppliers } from '../../suppliers/data/supplierStore'
import { readInventoryItems } from '../../inventory/data/inventoryStore'

export const PURCHASE_ORDER_STORAGE_KEY =
  'dineflow-purchase-orders-v1'

export const PURCHASE_ORDER_STATUSES = [
  'Draft',
  'Pending Approval',
  'Approved',
  'Rejected',
  'Sent to Supplier',
  'Partially Received',
  'Received',
  'Cancelled',
]

export function readPurchaseOrders() {
  try {
    const saved = localStorage.getItem(
      PURCHASE_ORDER_STORAGE_KEY
    )

    if (saved !== null) {
      const parsed = JSON.parse(saved)

      if (Array.isArray(parsed)) {
        return parsed
      }
    }
  } catch (error) {
    console.error('Could not read purchase orders:', error)
  }

  return []
}

export function savePurchaseOrders(orders) {
  try {
    localStorage.setItem(
      PURCHASE_ORDER_STORAGE_KEY,
      JSON.stringify(orders)
    )
  } catch (error) {
    console.error('Could not save purchase orders:', error)
  }
}

export function generatePurchaseOrderId(orders) {
  const numbers = orders
    .map((order) => Number(order.id.replace('PO-', '')))
    .filter(Number.isFinite)

  const nextNumber = Math.max(0, ...numbers) + 1

  return `PO-${String(nextNumber).padStart(3, '0')}`
}

export function getAvailableSuppliers() {
  return readSuppliers().filter(
    (supplier) => supplier.status === 'Active'
  )
}

export function getAvailableInventoryItems() {
  return readInventoryItems()
}

export function calculatePurchaseOrderTotal(items = []) {
  return items.reduce((total, item) => {
    return (
      total +
      Number(item.quantity || 0) *
        Number(item.unitPrice || 0)
    )
  }, 0)
}

// Creates a new purchase order as Draft.
export function createPurchaseOrder({
  supplierId,
  expectedDeliveryDate,
  notes = '',
  items = [],
  createdBy = 'Inventory Staff',
}) {
  const suppliers = readSuppliers()
  const inventoryItems = readInventoryItems()

  const supplier = suppliers.find(
    (item) => item.id === supplierId
  )

  if (!supplier) {
    throw new Error('Please select a valid supplier.')
  }

  if (supplier.status !== 'Active') {
    throw new Error('The selected supplier is inactive.')
  }

  if (!items.length) {
    throw new Error('Please add at least one item.')
  }

  const orderItems = items.map((item) => {
    const inventoryItem = inventoryItems.find(
      (stock) => stock.id === item.inventoryItemId
    )

    if (!inventoryItem) {
      throw new Error('An inventory item could not be found.')
    }

    const quantity = Number(item.quantity)
    const unitPrice = Number(item.unitPrice)

    if (
      !Number.isFinite(quantity) ||
      quantity <= 0 ||
      !Number.isFinite(unitPrice) ||
      unitPrice < 0
    ) {
      throw new Error(
        'Please enter valid item quantities and prices.'
      )
    }

    return {
      inventoryItemId: inventoryItem.id,
      itemName:
        inventoryItem.name ||
        inventoryItem.itemName ||
        'Inventory Item',
      sku: inventoryItem.sku || '',
      unit:
        inventoryItem.unit ||
        inventoryItem.unitOfMeasure ||
        '',
      quantity,
      receivedQuantity: 0,
      unitPrice,
      lineTotal: quantity * unitPrice,
    }
  })

  const orders = readPurchaseOrders()
  const now = new Date().toISOString()

  const newOrder = {
    id: generatePurchaseOrderId(orders),
    supplierId: supplier.id,
    supplierName: supplier.companyName,
    supplierContact: supplier.contactPerson,
    supplierPhone: supplier.phone,
    supplierEmail: supplier.email,
    orderDate: now,
    expectedDeliveryDate,
    items: orderItems,
    totalAmount: calculatePurchaseOrderTotal(orderItems),
    status: 'Draft',
    notes,
    createdBy,

    submittedBy: '',
    submittedAt: null,

    approvedBy: '',
    approvedAt: null,

    rejectedBy: '',
    rejectedAt: null,
    rejectionReason: '',

    sentBy: '',
    sentAt: null,

    createdAt: now,
    updatedAt: now,
  }

  savePurchaseOrders([...orders, newOrder])

  return newOrder
}

// Shared helper for updating a purchase order.
function updatePurchaseOrder(orderId, changes) {
  const orders = readPurchaseOrders()

  const existingOrder = orders.find(
    (order) => order.id === orderId
  )

  if (!existingOrder) {
    throw new Error('Purchase order not found.')
  }

  const updatedOrder = {
    ...existingOrder,
    ...changes,
    updatedAt: new Date().toISOString(),
  }

  const updatedOrders = orders.map((order) =>
    order.id === orderId ? updatedOrder : order
  )

  savePurchaseOrders(updatedOrders)

  return updatedOrder
}

// Staff submits a Draft or Rejected order for approval.
export function submitPurchaseOrder(
  orderId,
  submittedBy = 'Inventory Staff'
) {
  const order = readPurchaseOrders().find(
    (item) => item.id === orderId
  )

  if (!order) {
    throw new Error('Purchase order not found.')
  }

  if (!['Draft', 'Rejected'].includes(order.status)) {
    throw new Error(
      'Only Draft or Rejected orders can be submitted.'
    )
  }

  return updatePurchaseOrder(orderId, {
    status: 'Pending Approval',
    submittedBy,
    submittedAt: new Date().toISOString(),
    rejectedBy: '',
    rejectedAt: null,
    rejectionReason: '',
  })
}

// Manager approves a submitted order.
export function approvePurchaseOrder(
  orderId,
  approvedBy = 'Restaurant Manager'
) {
  const order = readPurchaseOrders().find(
    (item) => item.id === orderId
  )

  if (!order) {
    throw new Error('Purchase order not found.')
  }

  if (order.status !== 'Pending Approval') {
    throw new Error(
      'Only orders pending approval can be approved.'
    )
  }

  return updatePurchaseOrder(orderId, {
    status: 'Approved',
    approvedBy,
    approvedAt: new Date().toISOString(),
  })
}

// Manager rejects a submitted order.
export function rejectPurchaseOrder(
  orderId,
  rejectedBy = 'Restaurant Manager',
  rejectionReason = ''
) {
  const order = readPurchaseOrders().find(
    (item) => item.id === orderId
  )

  if (!order) {
    throw new Error('Purchase order not found.')
  }

  if (order.status !== 'Pending Approval') {
    throw new Error(
      'Only orders pending approval can be rejected.'
    )
  }

  return updatePurchaseOrder(orderId, {
    status: 'Rejected',
    rejectedBy,
    rejectedAt: new Date().toISOString(),
    rejectionReason,
  })
}

// Staff marks an approved order as sent to the supplier.
export function markPurchaseOrderSent(
  orderId,
  sentBy = 'Inventory Staff'
) {
  const order = readPurchaseOrders().find(
    (item) => item.id === orderId
  )

  if (!order) {
    throw new Error('Purchase order not found.')
  }

  if (order.status !== 'Approved') {
    throw new Error(
      'Only approved orders can be sent to the supplier.'
    )
  }

  return updatePurchaseOrder(orderId, {
    status: 'Sent to Supplier',
    sentBy,
    sentAt: new Date().toISOString(),
  })
}

// Backward-compatible function for existing page components.
export function updatePurchaseOrderStatus(
  orderId,
  status,
  updatedBy = ''
) {
  if (status === 'Approved') {
    return approvePurchaseOrder(orderId, updatedBy)
  }

  if (status === 'Rejected') {
    return rejectPurchaseOrder(orderId, updatedBy)
  }

  throw new Error(
    'Use the appropriate purchase order workflow function.'
  )
}

export function purchaseOrderMoney(value) {
  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    minimumFractionDigits: 2,
  }).format(Number(value) || 0)
}
