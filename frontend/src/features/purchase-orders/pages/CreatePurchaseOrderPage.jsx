import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Plus,
  Trash2,
  ShoppingCart,
  Save,
  AlertCircle,
} from 'lucide-react'

import {
  getAvailableSuppliers,
  getAvailableInventoryItems,
  createPurchaseOrder,
  purchaseOrderMoney,
} from '../data/purchaseOrderStore'

function getToday() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getItemName(item) {
  return item.name || item.itemName || 'Inventory Item'
}

function getItemUnit(item) {
  return item.unit || item.unitOfMeasure || 'Unit'
}

function getItemPrice(item) {
  return Number(
    item.unitCost ??
    item.costPerUnit ??
    item.unitPrice ??
    0
  )
}

function CreatePurchaseOrderPage() {
  const navigate = useNavigate()

  const suppliers = useMemo(() => getAvailableSuppliers(), [])
  const inventoryItems = useMemo(() => getAvailableInventoryItems(), [])

  const [supplierId, setSupplierId] = useState('')
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState('')
  const [notes, setNotes] = useState('')
  const [items, setItems] = useState([
    { inventoryItemId: '', quantity: '1', unitPrice: '0' },
  ])
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const selectedSupplier = suppliers.find(
    (supplier) => supplier.id === supplierId
  )

  const totalAmount = items.reduce((total, item) => {
    return total +
      Number(item.quantity || 0) * Number(item.unitPrice || 0)
  }, 0)

  function updateItem(index, field, value) {
    setItems((previousItems) =>
      previousItems.map((item, itemIndex) => {
        if (itemIndex !== index) return item

        const updatedItem = { ...item, [field]: value }

        if (field === 'inventoryItemId') {
          const selectedItem = inventoryItems.find(
            (inventoryItem) => inventoryItem.id === value
          )

          updatedItem.unitPrice = selectedItem
            ? String(getItemPrice(selectedItem))
            : '0'
        }

        return updatedItem
      })
    )
  }

  function addItem() {
    setItems((previousItems) => [
      ...previousItems,
      { inventoryItemId: '', quantity: '1', unitPrice: '0' },
    ])
  }

  function removeItem(index) {
    setItems((previousItems) =>
      previousItems.filter((_, itemIndex) => itemIndex !== index)
    )
  }

  function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!supplierId) {
      setError('Please select a supplier.')
      return
    }

    if (!expectedDeliveryDate) {
      setError('Please select an expected delivery date.')
      return
    }

    if (expectedDeliveryDate < getToday()) {
      setError('Expected delivery date cannot be in the past.')
      return
    }

    if (items.length === 0) {
      setError('Please add at least one inventory item.')
      return
    }

    const selectedIds = items.map((item) => item.inventoryItemId)

    if (selectedIds.some((id) => !id)) {
      setError('Please select an inventory item for every row.')
      return
    }

    if (new Set(selectedIds).size !== selectedIds.length) {
      setError('Please remove duplicate inventory items.')
      return
    }

    const invalidItem = items.some(
      (item) =>
        !Number.isFinite(Number(item.quantity)) ||
        Number(item.quantity) <= 0 ||
        !Number.isFinite(Number(item.unitPrice)) ||
        Number(item.unitPrice) < 0
    )

    if (invalidItem) {
      setError('Enter a valid quantity and unit price for every item.')
      return
    }

    try {
      setIsSaving(true)

      const newOrder = createPurchaseOrder({
        supplierId,
        expectedDeliveryDate,
        notes: notes.trim(),
        items: items.map((item) => ({
          inventoryItemId: item.inventoryItemId,
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice),
        })),
        createdBy: 'Inventory Staff',
      })

      navigate(`/inventory/purchase-orders/${newOrder.id}`)
    } catch (err) {
      setError(err.message || 'Unable to create the purchase order.')
      setIsSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => navigate('/inventory/purchase-orders')}
              className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"
            >
              <ArrowLeft size={17} />
              Back to Purchase Orders
            </button>

            <h1 className="text-2xl font-bold text-slate-800">
              Create Purchase Order
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Select a supplier and add the inventory items you need to order.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700">
            <ShoppingCart size={18} />
            New Purchase Order
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Supplier Details */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-base font-semibold text-slate-800">
              Supplier Information
            </h2>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Select Supplier <span className="text-red-500">*</span>
                </label>

                <select
                  value={supplierId}
                  onChange={(event) => setSupplierId(event.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                >
                  <option value="">Choose an active supplier</option>

                  {suppliers.map((supplier) => (
                    <option key={supplier.id} value={supplier.id}>
                      {supplier.companyName} ({supplier.id})
                    </option>
                  ))}
                </select>

                {suppliers.length === 0 && (
                  <p className="mt-2 text-xs text-amber-600">
                    No active suppliers found. Add an active supplier first.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Expected Delivery Date <span className="text-red-500">*</span>
                </label>

                <input
                  type="date"
                  min={getToday()}
                  value={expectedDeliveryDate}
                  onChange={(event) =>
                    setExpectedDeliveryDate(event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>
            </div>

            {selectedSupplier && (
              <div className="mt-5 rounded-lg border border-blue-100 bg-blue-50 p-4">
                <p className="mb-3 text-sm font-semibold text-blue-800">
                  Selected Supplier Details
                </p>

                <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <p className="text-xs text-slate-500">Contact Person</p>
                    <p className="mt-1 font-medium text-slate-800">
                      {selectedSupplier.contactPerson || 'Not provided'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Phone</p>
                    <p className="mt-1 font-medium text-slate-800">
                      {selectedSupplier.phone || 'Not provided'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Email</p>
                    <p className="mt-1 font-medium text-slate-800">
                      {selectedSupplier.email || 'Not provided'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Order Items */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-800">
                  Order Items
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Add the ingredients or stock items you want to purchase.
                </p>
              </div>

              <button
                type="button"
                onClick={addItem}
                disabled={inventoryItems.length === 0}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={17} />
                Add Item
              </button>
            </div>

            {inventoryItems.length === 0 && (
              <div className="mb-4 rounded-lg bg-amber-50 p-4 text-sm text-amber-700">
                No inventory items are available. Add inventory items before
                creating a purchase order.
              </div>
            )}

            <div className="space-y-4">
              {items.map((item, index) => {
                const selectedItem = inventoryItems.find(
                  (inventoryItem) =>
                    inventoryItem.id === item.inventoryItemId
                )

                const lineTotal =
                  Number(item.quantity || 0) *
                  Number(item.unitPrice || 0)

                return (
                  <div
                    key={index}
                    className="rounded-lg border border-slate-200 p-4"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-700">
                        Item {index + 1}
                      </p>

                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        disabled={items.length === 1}
                        className="flex items-center gap-1 text-sm text-red-500 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <Trash2 size={16} />
                        Remove
                      </button>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                      <div className="lg:col-span-2">
                        <label className="mb-2 block text-xs font-medium text-slate-600">
                          Inventory Item
                        </label>

                        <select
                          value={item.inventoryItemId}
                          onChange={(event) =>
                            updateItem(
                              index,
                              'inventoryItemId',
                              event.target.value
                            )
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
                          required
                        >
                          <option value="">Select inventory item</option>

                          {inventoryItems.map((inventoryItem) => {
                            const alreadySelected = items.some(
                              (otherItem, otherIndex) =>
                                otherIndex !== index &&
                                otherItem.inventoryItemId === inventoryItem.id
                            )

                            return (
                              <option
                                key={inventoryItem.id}
                                value={inventoryItem.id}
                                disabled={alreadySelected}
                              >
                                {getItemName(inventoryItem)} ({inventoryItem.id})
                              </option>
                            )
                          })}
                        </select>

                        {selectedItem && (
                          <p className="mt-2 text-xs text-slate-500">
                            Unit: {getItemUnit(selectedItem)}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-medium text-slate-600">
                          Order Quantity
                        </label>

                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={item.quantity}
                          onChange={(event) =>
                            updateItem(index, 'quantity', event.target.value)
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-medium text-slate-600">
                          Unit Price (LKR)
                        </label>

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.unitPrice}
                          onChange={(event) =>
                            updateItem(index, 'unitPrice', event.target.value)
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-500"
                          required
                        />
                      </div>
                    </div>

                    <div className="mt-4 flex justify-end border-t border-slate-100 pt-3">
                      <p className="text-sm text-slate-600">
                        Line Total:{' '}
                        <span className="font-semibold text-slate-800">
                          {purchaseOrderMoney(lineTotal)}
                        </span>
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Total */}
            <div className="mt-6 flex justify-end">
              <div className="w-full rounded-lg bg-slate-50 p-5 sm:w-80">
                <p className="text-sm text-slate-500">
                  Total Purchase Order Amount
                </p>
                <p className="mt-2 text-2xl font-bold text-blue-700">
                  {purchaseOrderMoney(totalAmount)}
                </p>
              </div>
            </div>
          </section>

          {/* Additional Notes */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-slate-800">
              Additional Notes
            </h2>

            <textarea
              rows="4"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Add delivery instructions or other information..."
              className="w-full resize-y rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </section>

          {/* Error Message */}
          {error && (
            <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/inventory/purchase-orders')}
              className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving || suppliers.length === 0 || inventoryItems.length === 0}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={17} />
              {isSaving ? 'Creating...' : 'Create Purchase Order'}
            </button>
          </div>

          <p className="text-center text-xs text-slate-400">
            The purchase order will be created with Pending Approval status.
          </p>
        </form>
      </div>
    </div>
  )
}

export default CreatePurchaseOrderPage
