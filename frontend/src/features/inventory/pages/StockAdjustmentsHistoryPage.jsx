
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  Search,
  Plus,
  TrendingUp,
  TrendingDown,
  History,
  CheckCircle2,
  AlertTriangle,
  X,
  ClipboardList,
  Package,
} from 'lucide-react'

import Button from '../../../components/common/Button'

import {
  readInventoryItems,
  saveInventoryItems,
  readStockMovements,
  saveStockMovements,
} from '../data/inventoryStore'

const REASONS = [
  'Stock Receiving',
  'Damaged Goods',
  'Wastage',
  'Expired Goods',
  'Kitchen Usage',
  'Stock Correction',
  'Return to Supplier',
]

const REASON_TYPES = [
  'All Reasons',
  ...REASONS,
]

const inputClass =
  'h-[42px] w-full rounded-md border border-input-border bg-white px-3 text-sm text-body-text outline-none focus:border-primary focus:ring-2 focus:ring-primary/10'

function formatDate(value) {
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

function nextAdjustmentId(movements) {
  const highest = movements.reduce((maximum, movement) => {
    const value = Number(
      String(movement.id).replace('ADJ-', '')
    )

    return Math.max(maximum, Number.isFinite(value) ? value : 0)
  }, 0)

  return `ADJ-${String(highest + 1).padStart(3, '0')}`
}

function SummaryRow({ label, value, valueClass = '', strong = false }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className={strong ? 'font-semibold' : 'text-muted'}>
        {label}
      </span>

      <span className={`${strong ? 'font-semibold' : 'font-medium'} ${valueClass}`}>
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
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-xl"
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

export default function StockAdjustmentsHistoryPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()

  const isHistoryPage = location.pathname === '/inventory/history'

  // Shared inventory records.
  const [items, setItems] = useState(() => readInventoryItems())

  const [movements, setMovements] = useState(() =>
    readStockMovements()
  )

  // Read an optional item ID from the URL.
  const requestedItemId = searchParams.get('itemId')

  const [selectedItemId, setSelectedItemId] = useState(
    () =>
      requestedItemId ||
      readInventoryItems()[0]?.id ||
      ''
  )

  // Adjustment form state.
  const [adjustmentType, setAdjustmentType] = useState('Decrease')
  const [quantity, setQuantity] = useState('')
  const [reason, setReason] = useState('Damaged Goods')
  const [recordedBy, setRecordedBy] = useState('Dilshan Kumara')
  const [reference, setReference] = useState('')
  const [notes, setNotes] = useState('')

  // History filters.
  const [search, setSearch] = useState('')
  const [reasonFilter, setReasonFilter] = useState('All Reasons')
  const [typeFilter, setTypeFilter] = useState('all')
  const [selectedMovement, setSelectedMovement] = useState(null)

  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  // Persist inventory and audit history.
  useEffect(() => {
    saveInventoryItems(items)
  }, [items])

  useEffect(() => {
    saveStockMovements(movements)
  }, [movements])

  // Keep the selected item in sync with the URL query.
  useEffect(() => {
    if (
      requestedItemId &&
      items.some((item) => item.id === requestedItemId)
    ) {
      setSelectedItemId(requestedItemId)
    }
  }, [requestedItemId, items])

  const selectedItem =
    items.find((item) => item.id === selectedItemId) || null

  // Calculate the adjustment preview.
  const numericQuantity = Number(quantity)

  const validQuantity =
    Number.isFinite(numericQuantity) &&
    numericQuantity > 0

  const quantityChange = validQuantity
    ? adjustmentType === 'Increase'
      ? numericQuantity
      : -numericQuantity
    : 0

  const calculatedNewStock = selectedItem
    ? Math.round(
        (Number(selectedItem.quantity) + quantityChange) * 100
      ) / 100
    : 0

  const adjustmentIsValid =
    selectedItem &&
    validQuantity &&
    calculatedNewStock >= 0

  // Update inventory items when saving an adjustment.
  function changeSelectedItem(itemId) {
    setSelectedItemId(itemId)

    const params = new URLSearchParams(searchParams)
    params.set('itemId', itemId)

    setSearchParams(params, { replace: true })
    setError('')
    setNotice('')
  }

  function resetForm() {
    setQuantity('')
    setReason('Damaged Goods')
    setReference('')
    setNotes('')
    setError('')
  }

  // Confirm and save a stock adjustment.
  function confirmAdjustment(event) {
    event.preventDefault()

    if (!selectedItem) {
      setError('Please select an inventory item.')
      return
    }

    const adjustmentQuantity = Number(quantity)

    if (
      !Number.isFinite(adjustmentQuantity) ||
      adjustmentQuantity <= 0
    ) {
      setError('Enter a valid adjustment quantity greater than zero.')
      return
    }

    if (!reason || !recordedBy.trim()) {
      setError('Please provide an adjustment reason and employee name.')
      return
    }

    const previousQuantity = Number(selectedItem.quantity)

    const change =
      adjustmentType === 'Increase'
        ? adjustmentQuantity
        : -adjustmentQuantity

    const updatedQuantity = Math.round(
      (previousQuantity + change) * 100
    ) / 100

    if (updatedQuantity < 0) {
      setError(
        `Insufficient stock. Available quantity: ${previousQuantity} ${selectedItem.unit}.`
      )
      return
    }

    const confirmed = window.confirm(
      `Confirm ${adjustmentType.toLowerCase()} of ${adjustmentQuantity} ${selectedItem.unit} for ${selectedItem.name}?\n\nPrevious stock: ${previousQuantity} ${selectedItem.unit}\nNew stock: ${updatedQuantity} ${selectedItem.unit}`
    )

    if (!confirmed) return

    const adjustmentId = nextAdjustmentId(movements)
    const adjustmentDate = new Date().toISOString()

    // Create an audit record. Existing records are never edited here.
    const newMovement = {
      id: adjustmentId,
      itemId: selectedItem.id,
      date: adjustmentDate,
      movementType: adjustmentType,
      reason,
      reference: reference.trim() || adjustmentId,
      previousQty: previousQuantity,
      quantityChange: change,
      updatedQty: updatedQuantity,
      unit: selectedItem.unit,
      recordedBy: recordedBy.trim(),
      notes: notes.trim(),
    }

    const updatedItems = items.map((item) =>
      item.id === selectedItem.id
        ? {
            ...item,
            quantity: updatedQuantity,
          }
        : item
    )

    const updatedMovements = [
      newMovement,
      ...movements,
    ]

    // Save both updated inventory and the audit record.
    saveInventoryItems(updatedItems)
    saveStockMovements(updatedMovements)

    setItems(updatedItems)
    setMovements(updatedMovements)

    setNotice(
      `Adjustment ${adjustmentId} saved successfully. New stock: ${updatedQuantity} ${selectedItem.unit}.`
    )

    resetForm()
  }

  // Search and filter movement records.
  const filteredMovements = useMemo(() => {
    const query = search.trim().toLowerCase()

    return movements.filter((movement) => {
      const item = items.find(
        (inventoryItem) => inventoryItem.id === movement.itemId
      )

      const itemName = item?.name || ''

      const matchesSearch =
        movement.id.toLowerCase().includes(query) ||
        itemName.toLowerCase().includes(query) ||
        movement.reason.toLowerCase().includes(query) ||
        movement.recordedBy.toLowerCase().includes(query) ||
        String(movement.reference || '').toLowerCase().includes(query)

      const matchesReason =
        reasonFilter === 'All Reasons' ||
        movement.reason === reasonFilter

      const matchesType =
        typeFilter === 'all' ||
        movement.movementType.toLowerCase() === typeFilter

      const matchesItem =
        !requestedItemId ||
        movement.itemId === requestedItemId

      return (
        matchesSearch &&
        matchesReason &&
        matchesType &&
        matchesItem
      )
    })
  }, [
    movements,
    items,
    search,
    reasonFilter,
    typeFilter,
    requestedItemId,
  ])

  const displayedMovements = isHistoryPage
    ? filteredMovements
    : filteredMovements.slice(0, 5)

  const selectedMovementItem = selectedMovement
    ? items.find(
        (item) => item.id === selectedMovement.itemId
      )
    : null

  return (
    <div className="min-h-screen bg-app-background">

      {/* Page header */}
      <header className="border-b border-divider bg-white">
        <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-4 px-5 py-4 lg:px-7">

          <div className="flex items-center gap-3">

            <button
              type="button"
              onClick={() =>
                navigate(
                  isHistoryPage ? '/inventory' : '/inventory'
                )
              }
              aria-label="Back to inventory"
              className="rounded-md border border-divider p-2 hover:bg-slate-50"
            >
              <ArrowLeft size={20} />
            </button>

            <div>
              <h1 className="text-main-heading font-semibold">
                {isHistoryPage
                  ? 'Stock History'
                  : 'Stock Adjustment & History'}
              </h1>

              <p className="mt-1 text-label text-muted">
                Home / Inventory /
                <span className="ml-1 font-medium text-primary">
                  {isHistoryPage ? 'Stock History' : 'Adjustments & History'}
                </span>
              </p>
            </div>

          </div>

          <span className="rounded-md bg-primary px-3 py-2 text-xs font-semibold tracking-wider text-white">
            DINEFLOW
          </span>

        </div>
      </header>

      <main className="mx-auto max-w-[1480px] space-y-5 p-5 lg:p-7">

        {/* Notification */}
        {notice && (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={18} />
              <span>{notice}</span>
            </div>

            <button
              type="button"
              onClick={() => setNotice('')}
              aria-label="Dismiss notification"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Adjustment form */}
        {!isHistoryPage && (
          <section className="rounded-xl border border-divider bg-white p-5 md:p-6">

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

              <div>
                <div className="flex items-center gap-2">
                  <SlidersHorizontalIcon />

                  <h2 className="text-section-heading font-semibold">
                    Create Stock Adjustment
                  </h2>
                </div>

                <p className="mt-1 text-xs text-muted">
                  Every confirmed adjustment creates a separate audit record.
                </p>
              </div>

              <span className="rounded-md bg-primary-light px-3 py-2 text-xs font-medium text-primary">
                Inventory Staff
              </span>

            </div>

            <form onSubmit={confirmAdjustment} className="space-y-5">

              {/* First form row */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">

                <label className="block">
                  <span className="mb-2 block text-label font-medium">
                    Select Inventory Item
                  </span>

                  <select
                    value={selectedItemId}
                    onChange={(event) =>
                      changeSelectedItem(event.target.value)
                    }
                    className={inputClass}
                    required
                  >
                    {items.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({item.quantity} {item.unit})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-2 block text-label font-medium">
                    Adjustment Type
                  </span>

                  <select
                    value={adjustmentType}
                    onChange={(event) => {
                      setAdjustmentType(event.target.value)
                      setError('')
                    }}
                    className={inputClass}
                  >
                    <option value="Increase">Increase (+)</option>
                    <option value="Decrease">Decrease (-)</option>
                  </select>
                </label>

                <label className="block">
                  <span className="mb-2 block text-label font-medium">
                    Adjustment Quantity
                  </span>

                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={quantity}
                    onChange={(event) => {
                      setQuantity(event.target.value)
                      setError('')
                    }}
                    placeholder="Enter quantity"
                    className={inputClass}
                    required
                  />
                </label>

                <div className="rounded-lg border border-divider bg-slate-50 p-3">
                  <p className="text-xs text-muted">
                    Calculated New Stock
                  </p>

                  <p
                    className={`mt-2 text-xl font-semibold ${
                      adjustmentIsValid
                        ? 'text-primary'
                        : 'text-muted'
                    }`}
                  >
                    {selectedItem
                      ? `${Math.max(calculatedNewStock, 0)} ${selectedItem.unit}`
                      : '-'}
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    Current: {selectedItem
                      ? `${selectedItem.quantity} ${selectedItem.unit}`
                      : '-'}
                  </p>
                </div>

              </div>

              {/* Second form row */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                <label className="block">
                  <span className="mb-2 block text-label font-medium">
                    Reason
                  </span>

                  <select
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    className={inputClass}
                    required
                  >
                    {REASONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-2 block text-label font-medium">
                    Recorded By
                  </span>

                  <input
                    value={recordedBy}
                    onChange={(event) =>
                      setRecordedBy(event.target.value)
                    }
                    className={inputClass}
                    placeholder="Employee name"
                    required
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-label font-medium">
                    Reference
                  </span>

                  <input
                    value={reference}
                    onChange={(event) =>
                      setReference(event.target.value)
                    }
                    className={inputClass}
                    placeholder="Optional reference number"
                  />
                </label>

              </div>

              {/* Notes */}
              <label className="block">
                <span className="mb-2 block text-label font-medium">
                  Notes
                </span>

                <textarea
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  rows={2}
                  placeholder="Optional adjustment note..."
                  className="w-full resize-y rounded-md border border-input-border bg-white px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                />
              </label>

              {/* Adjustment preview */}
              {selectedItem && validQuantity && (
                <div
                  className={`rounded-lg border p-4 ${
                    calculatedNewStock < 0
                      ? 'border-red-200 bg-red-50'
                      : 'border-blue-200 bg-blue-50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">

                    <div>
                      <p className="text-xs text-muted">
                        Adjustment Preview
                      </p>

                      <p className="mt-1 text-sm font-medium">
                        {selectedItem.name}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 text-sm">

                      <span>{selectedItem.quantity} {selectedItem.unit}</span>

                      {adjustmentType === 'Increase' ? (
                        <TrendingUp size={19} className="text-success" />
                      ) : (
                        <TrendingDown size={19} className="text-danger" />
                      )}

                      <span className="font-semibold">
                        {quantityChange > 0 ? '+' : ''}
                        {quantityChange} {selectedItem.unit}
                      </span>

                      <span>→</span>

                      <span className="font-semibold text-primary">
                        {calculatedNewStock} {selectedItem.unit}
                      </span>

                    </div>
                  </div>
                </div>
              )}

              {/* Validation */}
              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-danger"
                >
                  <AlertTriangle size={17} />
                  {error}
                </div>
              )}

              {/* Form actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-divider pt-4">

                <button
                  type="button"
                  onClick={resetForm}
                  className="h-10 rounded-md border border-input-border bg-white px-4 text-sm font-medium hover:bg-slate-50"
                >
                  Clear Form
                </button>

                <Button
                  type="submit"
                  icon={<CheckCircle2 />}
                  disabled={!adjustmentIsValid}
                >
                  Confirm Adjustment
                </Button>

              </div>

            </form>

          </section>
        )}

        {/* Movement history */}
        <section className="overflow-hidden rounded-xl border border-divider bg-white">

          <div className="flex flex-col justify-between gap-4 border-b border-divider px-5 py-4 lg:flex-row lg:items-center">

            <div>
              <div className="flex items-center gap-2">
                <History size={19} className="text-primary" />

                <h2 className="text-section-heading font-semibold">
                  {isHistoryPage
                    ? 'Complete Stock Movement History'
                    : 'Traceable Stock Movement History'}
                </h2>
              </div>

              <p className="mt-1 text-xs text-muted">
                Every movement is associated with its item, reason and recorded employee.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">

              {isHistoryPage && (
                <Button
                  variant="secondary"
                  onClick={() => navigate('/inventory/adjustments')}
                >
                  Create Adjustment
                </Button>
              )}

              <span className="flex items-center rounded-md bg-slate-50 px-3 text-xs text-muted">
                {filteredMovements.length} records
              </span>

            </div>

          </div>

          {/* History filters */}
          <div className="flex flex-col gap-3 border-b border-divider p-4 lg:flex-row">

            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3 top-3 text-muted"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search item, reason, employee, reference..."
                className={`${inputClass} pl-10`}
              />
            </div>

            <select
              value={reasonFilter}
              onChange={(event) => setReasonFilter(event.target.value)}
              className="h-[42px] min-w-[170px] rounded-md border border-input-border bg-white px-3 text-sm outline-none focus:border-primary"
            >
              {REASON_TYPES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              className="h-[42px] min-w-[150px] rounded-md border border-input-border bg-white px-3 text-sm outline-none focus:border-primary"
            >
              <option value="all">All Types</option>
              <option value="increase">Increase</option>
              <option value="decrease">Decrease</option>
            </select>

            {(search ||
              reasonFilter !== 'All Reasons' ||
              typeFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setReasonFilter('All Reasons')
                  setTypeFilter('all')
                }}
                className="h-[42px] rounded-md border border-divider px-3 text-sm text-muted hover:bg-slate-50"
              >
                Clear
              </button>
            )}

          </div>

          {/* History table */}
          <div className="overflow-x-auto">

            {displayedMovements.length > 0 ? (
              <table className="w-full min-w-[1100px] border-collapse text-sm">

                <thead className="bg-table-header text-left">
                  <tr>
                    <th className="px-4 py-4 font-medium">
                      Adj. ID
                    </th>

                    <th className="px-4 py-4 font-medium">
                      Date
                    </th>

                    <th className="px-4 py-4 font-medium">
                      Item
                    </th>

                    <th className="px-4 py-4 text-right font-medium">
                      Previous Qty
                    </th>

                    <th className="px-4 py-4 text-right font-medium">
                      Changed
                    </th>

                    <th className="px-4 py-4 text-right font-medium">
                      Updated Qty
                    </th>

                    <th className="px-4 py-4 font-medium">
                      Type / Reason
                    </th>

                    <th className="px-4 py-4 font-medium">
                      Recorded By
                    </th>

                    <th className="px-4 py-4 font-medium">
                      Reference
                    </th>

                    <th className="px-4 py-4 text-center font-medium">
                      Details
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {displayedMovements.map((movement) => {
                    const item = items.find(
                      (entry) => entry.id === movement.itemId
                    )

                    const isIncrease =
                      Number(movement.quantityChange) > 0

                    return (
                      <tr
                        key={movement.id}
                        className="border-t border-divider hover:bg-slate-50"
                      >

                        <td className="px-4 py-4 font-medium text-primary">
                          {movement.id}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap text-muted">
                          {formatDate(movement.date)}
                        </td>

                        <td className="px-4 py-4">
                          <p className="font-medium">
                            {item?.name || 'Unknown item'}
                          </p>

                          <p className="mt-1 text-xs text-muted">
                            {movement.itemId}
                          </p>
                        </td>

                        <td className="px-4 py-4 text-right">
                          {movement.previousQty} {movement.unit}
                        </td>

                        <td
                          className={`px-4 py-4 text-right font-semibold whitespace-nowrap ${
                            isIncrease
                              ? 'text-success'
                              : 'text-danger'
                          }`}
                        >
                          {isIncrease ? '+' : ''}
                          {movement.quantityChange} {movement.unit}
                        </td>

                        <td className="px-4 py-4 text-right font-semibold">
                          {movement.updatedQty} {movement.unit}
                        </td>

                        <td className="px-4 py-4">
                          <p className="text-xs font-medium">
                            {movement.movementType}
                          </p>

                          <p className="mt-1 text-xs text-muted">
                            {movement.reason}
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          {movement.recordedBy}
                        </td>

                        <td className="px-4 py-4 text-xs text-muted">
                          {movement.reference || '-'}
                        </td>

                        <td className="px-4 py-4 text-center">
                          <button
                            type="button"
                            onClick={() => setSelectedMovement(movement)}
                            className="font-medium text-primary hover:underline"
                          >
                            View
                          </button>
                        </td>

                      </tr>
                    )
                  })}
                </tbody>

              </table>
            ) : (
              <div className="px-5 py-14 text-center">

                <History
                  size={36}
                  className="mx-auto mb-3 text-muted"
                />

                <h3 className="font-semibold">
                  No Stock Movements Found
                </h3>

                <p className="mt-1 text-sm text-muted">
                  Try changing your search or filters.
                </p>

              </div>
            )}

          </div>

          {!isHistoryPage && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-divider px-5 py-4">

              <p className="text-xs text-muted">
                Showing the five most recent matching movements.
              </p>

              <button
                type="button"
                onClick={() =>
                  navigate(
                    requestedItemId
                      ? `/inventory/history?itemId=${encodeURIComponent(requestedItemId)}`
                      : '/inventory/history'
                  )
                }
                className="text-sm font-medium text-primary hover:underline"
              >
                View Full Stock History →
              </button>

            </div>
          )}

        </section>

      </main>

      {/* Movement details modal */}
      {selectedMovement && (
        <Modal
          title="Stock Movement Details"
          onClose={() => setSelectedMovement(null)}
        >
          <div className="space-y-4">

            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-xs text-muted">Adjustment ID</p>

              <p className="mt-1 font-semibold text-primary">
                {selectedMovement.id}
              </p>

              <p className="mt-2 text-xs text-muted">
                {formatDate(selectedMovement.date)}
              </p>
            </div>

            <SummaryRow
              label="Inventory Item"
              value={selectedMovementItem?.name || selectedMovement.itemId}
            />

            <SummaryRow
              label="Movement Type"
              value={selectedMovement.movementType}
            />

            <SummaryRow
              label="Reason"
              value={selectedMovement.reason}
            />

            <SummaryRow
              label="Previous Quantity"
              value={`${selectedMovement.previousQty} ${selectedMovement.unit}`}
            />

            <SummaryRow
              label="Quantity Changed"
              value={`${selectedMovement.quantityChange > 0 ? '+' : ''}${selectedMovement.quantityChange} ${selectedMovement.unit}`}
              valueClass={
                selectedMovement.quantityChange > 0
                  ? 'text-success'
                  : 'text-danger'
              }
            />

            <SummaryRow
              label="Updated Quantity"
              value={`${selectedMovement.updatedQty} ${selectedMovement.unit}`}
              strong
            />

            <SummaryRow
              label="Recorded By"
              value={selectedMovement.recordedBy}
            />

            <SummaryRow
              label="Reference"
              value={selectedMovement.reference || '-'}
            />

            <div className="rounded-lg border border-divider p-3">
              <p className="text-xs text-muted">Notes</p>

              <p className="mt-2 text-sm">
                {selectedMovement.notes || 'No additional notes.'}
              </p>
            </div>

            <div className="flex justify-end border-t border-divider pt-4">
              <Button
                variant="secondary"
                onClick={() => setSelectedMovement(null)}
              >
                Close
              </Button>
            </div>

          </div>
        </Modal>
      )}

    </div>
  )
}

function SlidersHorizontalIcon() {
  return <ClipboardList size={19} className="text-primary" />
}
