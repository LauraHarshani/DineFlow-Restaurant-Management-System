
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Pencil,
  SlidersHorizontal,
  Package,
  CalendarClock,
  Warehouse,
  Truck,
  History,
  AlertTriangle,
  CheckCircle2,
  X,
  FileText,
} from 'lucide-react'

import Button from '../../../components/common/Button'

import {
  readInventoryItems,
  saveInventoryItems,
  readStockMovements,
  inventoryMoney,
  getStockStatus,
  getExpiryStatus,
  getStockValue,
  formatInventoryDate,
} from '../data/inventoryStore'

const inputClass =
  'h-[42px] w-full rounded-md border border-input-border bg-white px-3 text-sm text-body-text outline-none focus:border-primary focus:ring-2 focus:ring-primary/10'

function StockBadge({ status }) {
  const styles = {
    'In Stock': 'bg-green-100 text-green-800',
    'Low Stock': 'bg-amber-100 text-amber-800',
    'Out of Stock': 'bg-red-100 text-red-800',
  }

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
        styles[status] || 'bg-slate-100 text-slate-700'
      }`}
    >
      {status}
    </span>
  )
}

function SummaryCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-xl border border-divider bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-muted">{title}</p>
        <Icon size={19} className={color} />
      </div>

      <p className={`mt-3 break-words text-xl font-semibold ${color}`}>
        {value}
      </p>
    </div>
  )
}

function SummaryRow({ label, value, valueClass = '' }) {
  return (
    <div className="flex flex-wrap justify-between gap-3 border-b border-divider pb-3 text-sm last:border-0 last:pb-0">
      <span className="text-muted">{label}</span>
      <span className={`text-right font-medium ${valueClass}`}>
        {value}
      </span>
    </div>
  )
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl"
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-divider bg-white px-5 py-4">
          <h2 className="text-section-heading font-semibold">
            {title}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-md p-2 text-muted hover:bg-slate-100"
          >
            <X size={19} />
          </button>
        </div>

        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

function formatMovementDate(value) {
  if (!value) return '-'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function InventoryItemDetailsPage() {
  const navigate = useNavigate()
  const { itemId } = useParams()

  const [items, setItems] = useState(() => readInventoryItems())
  const [movements] = useState(() => readStockMovements())

  const [showEditModal, setShowEditModal] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const item =
    items.find((inventoryItem) => inventoryItem.id === itemId) || null

  const [editForm, setEditForm] = useState(null)

  const itemMovements = movements
    .filter((movement) => movement.itemId === itemId)
    .sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    )
    .slice(0, 5)

  if (!item) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-app-background p-5">
        <div className="w-full max-w-md rounded-xl border border-divider bg-white p-8 text-center">
          <Package
            size={38}
            className="mx-auto mb-4 text-muted"
          />

          <h1 className="text-xl font-semibold">
            Inventory Item Not Found
          </h1>

          <p className="mt-2 text-sm text-muted">
            The requested inventory item does not exist or is unavailable.
          </p>

          <Button
            className="mt-5"
            onClick={() => navigate('/inventory')}
          >
            Back to Inventory
          </Button>
        </div>
      </div>
    )
  }

  const stockStatus = getStockStatus(item)
  const expiryStatus = getExpiryStatus(item)

  function openEditModal() {
    setEditForm({
      name: item.name,
      sku: item.sku,
      category: item.category,
      minimumStock: String(item.minimumStock),
      unitCost: String(item.unitCost),
      expiryDate: item.expiryDate || '',
      supplier: item.supplier,
      storageLocation: item.storageLocation || '',
    })

    setError('')
    setShowEditModal(true)
  }

  function updateEditForm(field, value) {
    setEditForm((current) => ({
      ...current,
      [field]: value,
    }))

    setError('')
  }

  function saveItemChanges(event) {
    event.preventDefault()

    const name = editForm.name.trim()
    const sku = editForm.sku.trim().toUpperCase()
    const minimumStock = Number(editForm.minimumStock)
    const unitCost = Number(editForm.unitCost)

    if (!name || !sku || !editForm.category || !editForm.supplier) {
      setError('Please complete all required fields.')
      return
    }

    if (
      items.some(
        (other) =>
          other.id !== item.id &&
          other.sku.toLowerCase() === sku.toLowerCase()
      )
    ) {
      setError('This SKU is already used by another inventory item.')
      return
    }

    if (
      !Number.isFinite(minimumStock) ||
      minimumStock < 0 ||
      !Number.isFinite(unitCost) ||
      unitCost < 0
    ) {
      setError('Enter valid minimum stock and unit cost values.')
      return
    }

    const updatedItems = items.map((inventoryItem) =>
      inventoryItem.id === item.id
        ? {
            ...inventoryItem,
            name,
            sku,
            category: editForm.category,
            minimumStock,
            unitCost,
            expiryDate: editForm.expiryDate,
            supplier: editForm.supplier,
            storageLocation: editForm.storageLocation.trim(),
          }
        : inventoryItem
    )

    setItems(updatedItems)
    saveInventoryItems(updatedItems)

    setShowEditModal(false)
    setNotice('Inventory item updated successfully.')
  }

  function openFullHistory() {
    navigate(`/inventory/history?itemId=${encodeURIComponent(item.id)}`)
  }

  return (
    <div className="min-h-screen bg-app-background">

      {/* Header */}
      <header className="border-b border-divider bg-white">
        <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-4 px-5 py-4 lg:px-7">

          <div className="flex items-center gap-3">

            <button
              type="button"
              onClick={() => navigate('/inventory')}
              aria-label="Back to inventory"
              className="rounded-md border border-divider p-2 hover:bg-slate-50"
            >
              <ArrowLeft size={20} />
            </button>

            <div>
              <h1 className="text-main-heading font-semibold">
                {item.name}
              </h1>

              <p className="text-label text-muted">
                Inventory Management /
                <span className="ml-1 font-medium text-primary">
                  {item.id}
                </span>
              </p>
            </div>

          </div>

          <div className="flex flex-wrap items-center gap-2">

            <Button
              variant="secondary"
              icon={<Pencil />}
              onClick={openEditModal}
            >
              Edit Item
            </Button>

            <Button
              icon={<SlidersHorizontal />}
              onClick={() =>
                navigate(`/inventory/adjustments?itemId=${encodeURIComponent(item.id)}`)
              }
            >
              Adjust Stock
            </Button>

            <span className="rounded-md bg-primary px-3 py-2 text-xs font-semibold tracking-wider text-white">
              DINEFLOW
            </span>

          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1480px] space-y-5 p-5 lg:p-7">

        {/* Notification */}
        {notice && (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            <span>{notice}</span>

            <button
              type="button"
              onClick={() => setNotice('')}
              aria-label="Dismiss notification"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Item identification */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-divider bg-white p-5">

          <div className="flex flex-wrap items-center gap-3">

            <span className="rounded-md bg-primary-light px-3 py-2 text-xs font-semibold text-primary">
              {item.id}
            </span>

            <div>
              <h2 className="text-lg font-semibold">
                {item.name}
              </h2>

              <p className="mt-1 text-xs text-muted">
                SKU: {item.sku} · {item.category}
              </p>
            </div>

            <StockBadge status={stockStatus} />

          </div>

          <div className="flex items-center gap-2">

            <label
              htmlFor="switch-inventory-item"
              className="text-xs font-medium text-muted"
            >
              Switch Item:
            </label>

            <select
              id="switch-inventory-item"
              value={item.id}
              onChange={(event) =>
                navigate(`/inventory/${event.target.value}`)
              }
              className="h-10 max-w-[260px] rounded-md border border-input-border bg-white px-3 text-xs outline-none focus:border-primary"
            >
              {items.map((inventoryItem) => (
                <option
                  key={inventoryItem.id}
                  value={inventoryItem.id}
                >
                  {inventoryItem.id} — {inventoryItem.name}
                </option>
              ))}
            </select>

          </div>

        </section>

        {/* Stock summary cards */}
        <section className="grid grid-cols-2 gap-4 md:grid-cols-4">

          <SummaryCard
            title="Current Stock"
            value={`${item.quantity} ${item.unit}`}
            icon={Package}
            color="text-body-text"
          />

          <SummaryCard
            title="Reorder Threshold"
            value={`${item.minimumStock} ${item.unit}`}
            icon={AlertTriangle}
            color="text-amber-600"
          />

          <SummaryCard
            title="Unit Cost"
            value={inventoryMoney(item.unitCost)}
            icon={Warehouse}
            color="text-primary"
          />

          <SummaryCard
            title="Stock Valuation"
            value={inventoryMoney(getStockValue(item))}
            icon={CheckCircle2}
            color="text-body-text"
          />

        </section>

        {/* Item specifications and replenishment */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">

          {/* Specifications */}
          <div className="rounded-xl border border-divider bg-white p-5">

            <div className="mb-5 flex items-center gap-2">
              <Package size={19} className="text-primary" />

              <h2 className="text-section-heading font-semibold">
                Item Specifications
              </h2>
            </div>

            <div className="space-y-4">

              <SummaryRow
                label="Category"
                value={item.category}
              />

              <SummaryRow
                label="SKU"
                value={item.sku}
              />

              <SummaryRow
                label="Unit of Measure"
                value={item.unit}
              />

              <SummaryRow
                label="Storage Location"
                value={item.storageLocation || '-'}
              />

              <SummaryRow
                label="Primary Supplier"
                value={item.supplier}
                valueClass="text-primary"
              />

              <SummaryRow
                label="Expiry Date"
                value={formatInventoryDate(item.expiryDate)}
              />

              <SummaryRow
                label="Expiry Status"
                value={expiryStatus}
                valueClass={
                  expiryStatus === 'Expired'
                    ? 'text-danger'
                    : expiryStatus === 'Expiring Soon'
                      ? 'text-amber-600'
                      : ''
                }
              />

            </div>
          </div>

          {/* Replenishment action */}
          <div className="rounded-xl border border-divider bg-white p-5">

            <div className="mb-5 flex items-center gap-2">
              <Truck size={19} className="text-primary" />

              <h2 className="text-section-heading font-semibold">
                Replenishment Action
              </h2>
            </div>

            {(stockStatus === 'Low Stock' ||
              stockStatus === 'Out of Stock') ? (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">

                <div className="flex items-center gap-2 text-amber-900">
                  <AlertTriangle size={19} />

                  <p className="text-sm font-semibold">
                    Stock Replenishment Required
                  </p>
                </div>

                <p className="mt-2 text-sm leading-6 text-amber-800">
                  Current stock is below the reorder threshold.
                  Review the quantity required and contact the primary
                  supplier.
                </p>

                <p className="mt-3 text-xs text-amber-800">
                  Primary supplier: {item.supplier}
                </p>

              </div>
            ) : (
              <div className="rounded-lg border border-green-200 bg-green-50 p-4">

                <div className="flex items-center gap-2 text-green-800">
                  <CheckCircle2 size={19} />

                  <p className="text-sm font-semibold">
                    Stock Level Is Sufficient
                  </p>
                </div>

                <p className="mt-2 text-sm leading-6 text-green-800">
                  Current stock is above the minimum reorder threshold.
                  Continue monitoring usage and expiry dates.
                </p>

              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-3">

              <Button
                icon={<SlidersHorizontal />}
                onClick={() =>
                  navigate(`/inventory/adjustments?itemId=${encodeURIComponent(item.id)}`)
                }
              >
                Adjust Stock
              </Button>

              <Button
                variant="secondary"
                disabled
                title="Supplier and purchase order interfaces are scheduled for Sprint 2."
              >
                Order from Supplier
              </Button>

            </div>

            <p className="mt-3 text-xs text-muted">
              Supplier ordering will be connected to Purchase Order Management
              in Sprint 2.
            </p>

          </div>

        </section>

        {/* Recent stock movements */}
        <section className="overflow-hidden rounded-xl border border-divider bg-white">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-divider px-5 py-4">

            <div className="flex items-center gap-2">
              <History size={19} className="text-primary" />

              <div>
                <h2 className="text-section-heading font-semibold">
                  Recent Stock Movements
                </h2>

                <p className="mt-1 text-xs text-muted">
                  Latest recorded stock changes for {item.name}.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={openFullHistory}
              className="text-sm font-medium text-primary hover:underline"
            >
              Full Audit History
            </button>
          </div>

          {itemMovements.length > 0 ? (
            <div className="overflow-x-auto">

              <table className="w-full min-w-[850px] text-sm">

                <thead className="bg-table-header text-left">
                  <tr>
                    <th className="px-5 py-3 font-medium">
                      Date &amp; Time
                    </th>

                    <th className="px-5 py-3 font-medium">
                      Movement Type
                    </th>

                    <th className="px-5 py-3 font-medium">
                      Reference / Reason
                    </th>

                    <th className="px-5 py-3 text-right font-medium">
                      Quantity Change
                    </th>

                    <th className="px-5 py-3 font-medium">
                      Updated Stock
                    </th>

                    <th className="px-5 py-3 font-medium">
                      Staff
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {itemMovements.map((movement) => (
                    <tr
                      key={movement.id}
                      className="border-t border-divider hover:bg-slate-50"
                    >

                      <td className="px-5 py-4 whitespace-nowrap">
                        {formatMovementDate(movement.date)}
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-medium">
                          {movement.movementType}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium">
                          {movement.reason}
                        </p>

                        <p className="mt-1 text-xs text-muted">
                          {movement.reference || '-'}
                        </p>
                      </td>

                      <td
                        className={`px-5 py-4 text-right font-semibold whitespace-nowrap ${
                          movement.quantityChange > 0
                            ? 'text-success'
                            : 'text-danger'
                        }`}
                      >
                        {movement.quantityChange > 0 ? '+' : ''}
                        {movement.quantityChange} {movement.unit}
                      </td>

                      <td className="px-5 py-4 font-medium whitespace-nowrap">
                        {movement.updatedQty} {movement.unit}
                      </td>

                      <td className="px-5 py-4">
                        {movement.recordedBy}
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>

            </div>
          ) : (
            <div className="px-5 py-12 text-center">

              <History
                size={32}
                className="mx-auto mb-3 text-muted"
              />

              <h3 className="font-semibold">
                No Stock Movements Recorded
              </h3>

              <p className="mt-1 text-sm text-muted">
                Stock adjustments and receiving records will appear here.
              </p>

            </div>
          )}

        </section>

        {/* Bottom navigation */}
        <div className="flex flex-wrap justify-between gap-3">

          <Button
            variant="secondary"
            onClick={() => navigate('/inventory')}
          >
            Back to Inventory
          </Button>

          <Button
            variant="secondary"
            icon={<FileText />}
            onClick={openFullHistory}
          >
            View Stock History
          </Button>

        </div>

      </main>

      {/* Edit inventory item modal */}
      {showEditModal && editForm && (
        <Modal
          title="Edit Inventory Item"
          onClose={() => setShowEditModal(false)}
        >
          <form
            onSubmit={saveItemChanges}
            className="space-y-4"
          >

            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs text-muted">Inventory ID</p>

              <p className="mt-1 font-semibold text-primary">
                {item.id}
              </p>

              <p className="mt-2 text-xs text-muted">
                Current stock: {item.quantity} {item.unit}
              </p>
            </div>

            <label className="block">
              <span className="mb-2 block text-label font-medium">
                Item Name
              </span>

              <input
                value={editForm.name}
                onChange={(event) =>
                  updateEditForm('name', event.target.value)
                }
                className={inputClass}
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-label font-medium">
                SKU
              </span>

              <input
                value={editForm.sku}
                onChange={(event) =>
                  updateEditForm('sku', event.target.value)
                }
                className={inputClass}
                required
              />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <label>
                <span className="mb-2 block text-label font-medium">
                  Minimum Stock
                </span>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={editForm.minimumStock}
                  onChange={(event) =>
                    updateEditForm('minimumStock', event.target.value)
                  }
                  className={inputClass}
                />
              </label>

              <label>
                <span className="mb-2 block text-label font-medium">
                  Unit Cost (LKR)
                </span>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={editForm.unitCost}
                  onChange={(event) =>
                    updateEditForm('unitCost', event.target.value)
                  }
                  className={inputClass}
                />
              </label>

            </div>

            <label className="block">
              <span className="mb-2 block text-label font-medium">
                Category
              </span>

              <select
                value={editForm.category}
                onChange={(event) =>
                  updateEditForm('category', event.target.value)
                }
                className={inputClass}
              >
                <option>Grains &amp; Dry</option>
                <option>Meat &amp; Poultry</option>
                <option>Seafood</option>
                <option>Produce</option>
                <option>Dairy</option>
                <option>Beverages</option>
                <option>Other</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-label font-medium">
                Expiry Date
              </span>

              <input
                type="date"
                value={editForm.expiryDate}
                onChange={(event) =>
                  updateEditForm('expiryDate', event.target.value)
                }
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-label font-medium">
                Primary Supplier
              </span>

              <select
                value={editForm.supplier}
                onChange={(event) =>
                  updateEditForm('supplier', event.target.value)
                }
                className={inputClass}
                required
              >
                <option value="">Select supplier</option>
                <option>Fresh Farm Suppliers</option>
                <option>Ocean Fresh Distributors</option>
                <option>City Food Wholesalers</option>
                <option>Prime Beverage Suppliers</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-label font-medium">
                Storage Location
              </span>

              <input
                value={editForm.storageLocation}
                onChange={(event) =>
                  updateEditForm('storageLocation', event.target.value)
                }
                className={inputClass}
              />
            </label>

            {error && (
              <p role="alert" className="text-sm text-danger">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 border-t border-divider pt-4">

              <Button
                type="button"
                variant="secondary"
                onClick={() => setShowEditModal(false)}
              >
                Cancel
              </Button>

              <Button type="submit" icon={<CheckCircle2 />}>
                Save Changes
              </Button>

            </div>

          </form>
        </Modal>
      )}

    </div>
  )
}
