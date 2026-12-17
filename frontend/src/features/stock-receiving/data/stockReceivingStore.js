import {
  readInventoryItems,
  saveInventoryItems,
  readStockMovements,
  saveStockMovements,
} from '../../inventory/data/inventoryStore'

import {
  readPurchaseOrders,
  savePurchaseOrders,
} from '../../purchase-orders/data/purchaseOrderStore'

export const STOCK_RECEIVING_STORAGE_KEY =
  'dineflow-stock-receiving-v1'

export function readStockReceivings() {
  try {
    const saved = localStorage.getItem(
      STOCK_RECEIVING_STORAGE_KEY
    )

    if (saved !== null) {
      const parsed = JSON.parse(saved)

      if (Array.isArray(parsed)) {
        return parsed
      }
    }
  } catch (error) {
    console.error('Could not read stock receiving records:', error)
  }

  return []
}

function saveStockReceivings(records) {
  try {
    localStorage.setItem(
      STOCK_RECEIVING_STORAGE_KEY,
      JSON.stringify(records)
    )
  } catch (error) {
    console.error('Could not save stock receiving records:', error)
    throw new Error('Could not save the receiving record.')
  }
}

function generateReceivingId() {
  return `GRN-${Date.now()}`
}

function generateMovementId(index) {
  return `REC-${Date.now()}-${index + 1}`
}

export function getReceivablePurchaseOrders() {
  return readPurchaseOrders().filter(
    (order) =>
      ['Sent to Supplier', 'Partially Received'].includes(
        order.status
      )
  )
}

export function getPurchaseOrderRemainingQuantity(item) {
  return Math.max(
    0,
    Number(item.quantity || 0) -
      Number(item.receivedQuantity || 0)
  )
}

export function receivePurchaseOrder(
  orderId,
  receivedItems,
  receivedBy = 'Inventory Staff',
  notes = ''
) {
  const orders = readPurchaseOrders()

  const order = orders.find(
    (item) => item.id === orderId
  )

  if (!order) {
    throw new Error('Purchase order not found.')
  }

  if (
    !['Sent to Supplier', 'Partially Received'].includes(
      order.status
    )
  ) {
    throw new Error(
      'This purchase order is not available for receiving.'
    )
  }

  if (!Array.isArray(receivedItems) || !receivedItems.length) {
    throw new Error('Please enter received quantities.')
  }

  const inventory = readInventoryItems()
  const movements = readStockMovements()

  // Validate all quantities before changing any data.
  const validatedItems = receivedItems
    .map((received) => {
      const orderItem = order.items.find(
        (item) =>
          item.inventoryItemId === received.inventoryItemId
      )

      if (!orderItem) {
        throw new Error(
          'An item does not belong to this purchase order.'
        )
      }

      const receivedQuantity = Number(received.quantity)

      const remainingQuantity =
        getPurchaseOrderRemainingQuantity(orderItem)

      if (
        !Number.isFinite(receivedQuantity) ||
        receivedQuantity < 0
      ) {
        throw new Error('Enter valid received quantities.')
      }

      if (receivedQuantity > remainingQuantity) {
        throw new Error(
          `Received quantity cannot exceed the remaining quantity for ${orderItem.itemName}.`
        )
      }

      if (receivedQuantity > 0) {
        const inventoryItem = inventory.find(
          (item) => item.id === orderItem.inventoryItemId
        )

        if (!inventoryItem) {
          throw new Error(
            `Inventory item not found: ${orderItem.itemName}.`
          )
        }

        return {
          orderItem,
          inventoryItem,
          receivedQuantity,
        }
      }

      return null
    })
    .filter(Boolean)

  if (!validatedItems.length) {
    throw new Error(
      'Enter at least one quantity greater than zero.'
    )
  }

  // Prevent duplicate item entries in a single receipt.
  const itemIds = validatedItems.map(
    (item) => item.orderItem.inventoryItemId
  )

  if (new Set(itemIds).size !== itemIds.length) {
    throw new Error(
      'Each purchase order item can only appear once per receipt.'
    )
  }

  const now = new Date().toISOString()
  const receivingId = generateReceivingId()

  const updatedInventory = [...inventory]
  const newMovements = []

  const receiptItems = validatedItems.map(
    ({ orderItem, inventoryItem, receivedQuantity }, index) => {
      const previousQty = Number(inventoryItem.quantity || 0)
      const updatedQty = previousQty + receivedQuantity

      const inventoryIndex = updatedInventory.findIndex(
        (item) => item.id === inventoryItem.id
      )

      updatedInventory[inventoryIndex] = {
        ...inventoryItem,
        quantity: updatedQty,
        unitCost: Number(orderItem.unitPrice),
        supplier: order.supplierName,
      }

      newMovements.push({
        id: generateMovementId(index),
        itemId: inventoryItem.id,
        date: now,
        movementType: 'Increase',
        reason: 'Stock Receiving',
        reference: order.id,
        receivingId,
        previousQty,
        quantityChange: receivedQuantity,
        updatedQty,
        unit: inventoryItem.unit,
        recordedBy: receivedBy,
        notes: notes.trim() || `Received against ${order.id}.`,
      })

      return {
        inventoryItemId: inventoryItem.id,
        itemName: orderItem.itemName,
        quantity: receivedQuantity,
        unit: orderItem.unit,
        unitPrice: Number(orderItem.unitPrice),
        lineTotal:
          receivedQuantity * Number(orderItem.unitPrice),
      }
    }
  )

  const updatedOrderItems = order.items.map((item) => {
    const received = receiptItems.find(
      (receipt) =>
        receipt.inventoryItemId === item.inventoryItemId
    )

    return {
      ...item,
      receivedQuantity:
        Number(item.receivedQuantity || 0) +
        Number(received?.quantity || 0),
    }
  })

  const allItemsReceived = updatedOrderItems.every(
    (item) =>
      Number(item.receivedQuantity || 0) >=
      Number(item.quantity || 0)
  )

  const updatedOrder = {
    ...order,
    items: updatedOrderItems,
    status: allItemsReceived ? 'Received' : 'Partially Received',
    receipts: [
      ...(order.receipts || []),
      {
        id: receivingId,
        receivedAt: now,
        receivedBy,
        notes: notes.trim(),
        items: receiptItems,
      },
    ],
    updatedAt: now,
  }

  const updatedOrders = orders.map((item) =>
    item.id === orderId ? updatedOrder : item
  )

  // Save the updated receiving information.
  saveInventoryItems(updatedInventory)
  saveStockMovements([...movements, ...newMovements])
  savePurchaseOrders(updatedOrders)

  const records = readStockReceivings()

  const receivingRecord = {
    id: receivingId,
    purchaseOrderId: order.id,
    supplierId: order.supplierId,
    supplierName: order.supplierName,
    receivedAt: now,
    receivedBy,
    notes: notes.trim(),
    items: receiptItems,
    totalAmount: receiptItems.reduce(
      (total, item) => total + item.lineTotal,
      0
    ),
  }

  saveStockReceivings([...records, receivingRecord])

  return {
    receivingRecord,
    updatedOrder,
    updatedInventory,
  }
}
