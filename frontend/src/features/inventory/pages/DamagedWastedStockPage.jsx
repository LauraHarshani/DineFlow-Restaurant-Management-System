import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  ClipboardList,
  Search,
  Trash2,
  Package,
  CheckCircle2,
} from 'lucide-react'

import Button from '../../../components/common/Button'

import {
  readInventoryItems,
  saveInventoryItems,
  readStockMovements,
  saveStockMovements,
} from '../data/inventoryStore'

const REASONS = [
  'Damaged Goods',
  'Expired Goods',
  'Spoiled Food',
  'Contaminated Stock',
  'Other',
]

function DamagedWastedStockPage() {
  const navigate = useNavigate()

  const [items, setItems] = useState(() => readInventoryItems())
  const [movements, setMovements] = useState(() => readStockMovements())

  const [itemId, setItemId] = useState('')
  const [quantity, setQuantity] = useState('')
  const [reason, setReason] = useState('Damaged Goods')
  const [reportedBy, setReportedBy] = useState('Dilshan Kumara')
  const [reference, setReference] = useState('')
  const [notes, setNotes] = useState('')
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')

  const selectedItem = items.find((item) => item.id === itemId)

  const enteredQuantity = Number(quantity)

  const newStock = selectedItem
    ? Number(selectedItem.quantity) - enteredQuantity
    : 0

  const isValid =
    selectedItem &&
    quantity.trim() !== '' &&
    Number.isFinite(enteredQuantity) &&
    enteredQuantity > 0 &&
    enteredQuantity <= Number(selectedItem.quantity) &&
    reportedBy.trim() !== ''

  const records = useMemo(() => {
    return movements
      .filter((movement) =>
        ['Damaged Goods', 'Wastage', 'Expired Goods', 'Spoiled Food',
          'Contaminated Stock', 'Other'].includes(movement.reason)
      )
      .filter((movement) => {
        const item = items.find((entry) => entry.id === movement.itemId)

        const searchableText = [
          movement.id,
          item?.name,
          movement.reason,
          movement.recordedBy,
          movement.reference,
        ]
          .join(' ')
          .toLowerCase()

        return searchableText.includes(search.toLowerCase())
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date))
  }, [movements, items, search])

  function handleSubmit(event) {
    event.preventDefault()
    setMessage('')

    if (!selectedItem) {
      setMessage('Please select an inventory item.')
      return
    }

    if (!quantity.trim() || !Number.isFinite(enteredQuantity) || enteredQuantity <= 0) {
      setMessage('Please enter a valid quantity greater than zero.')
      return
    }

    if (enteredQuantity > Number(selectedItem.quantity)) {
      setMessage('The recorded quantity cannot exceed the available stock.')
      return
    }

    if (!reportedBy.trim()) {
      setMessage('Please enter the reporter name.')
      return
    }

    const confirmed = window.confirm(
      `Record ${enteredQuantity} ${selectedItem.unit} of ${selectedItem.name} as ${reason}? This will reduce the available stock.`
    )

    if (!confirmed) return

    const updatedItems = items.map((item) =>
      item.id === selectedItem.id
        ? {
            ...item,
            quantity: Number(item.quantity) - enteredQuantity,
          }
        : item
    )

    const existingNumbers = movements
      .map((movement) => Number(String(movement.id).replace('ADJ-', '')))
      .filter(Number.isFinite)

    const nextNumber = Math.max(0, ...existingNumbers) + 1

    const newMovement = {
      id: `ADJ-${String(nextNumber).padStart(3, '0')}`,
      itemId: selectedItem.id,
      date: new Date().toISOString(),
      movementType: 'decrease',
      reason,
      previousQty: Number(selectedItem.quantity),
      quantityChange: -enteredQuantity,
      updatedQty: Number(selectedItem.quantity) - enteredQuantity,
      unit: selectedItem.unit,
      recordedBy: reportedBy.trim(),
      reference: reference.trim() || 'N/A',
      notes: notes.trim(),
    }

    const updatedMovements = [newMovement, ...movements]

    saveInventoryItems(updatedItems)
    saveStockMovements(updatedMovements)

    setItems(updatedItems)
    setMovements(updatedMovements)

    setQuantity('')
    setReference('')
    setNotes('')
    setMessage('Stock loss record saved successfully.')

    setItemId('')
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Page header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button
              type="button"
              onClick={() => navigate('/inventory')}
              className="mb-3 flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600"
            >
              <ArrowLeft size={16} />
              Back to Inventory
            </button>

            <h1 className="text-2xl font-bold text-slate-800">
              Damaged & Wasted Stock
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Record damaged, expired, and wasted inventory items.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
            <AlertTriangle size={18} />
            Stock loss tracking
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Total Records</p>
              <ClipboardList className="text-blue-600" size={21} />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-800">
              {records.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Damaged Records</p>
              <AlertTriangle className="text-amber-500" size={21} />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-800">
              {records.filter((record) => record.reason === 'Damaged Goods').length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Wasted / Expired Records</p>
              <Trash2 className="text-red-500" size={21} />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-800">
              {records.filter((record) =>
                ['Wastage', 'Expired Goods', 'Spoiled Food',
                  'Contaminated Stock'].includes(record.reason)
              ).length}
            </p>
          </div>
        </div>

        {/* Record form */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
              <Package size={21} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-800">
                Record Damaged or Wasted Stock
              </h2>
              <p className="text-sm text-slate-500">
                Enter the details of the stock loss.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Inventory Item *
                </label>
                <select
                  value={itemId}
                  onChange={(event) => setItemId(event.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Select an item</option>
                  {items.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} — Available: {item.quantity} {item.unit}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Loss Reason *
                </label>
                <select
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  {REASONS.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Quantity *
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="any"
                  value={quantity}
                  onChange={(event) => setQuantity(event.target.value)}
                  required
                  placeholder="Enter quantity"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Reported By *
                </label>
                <input
                  type="text"
                  value={reportedBy}
                  onChange={(event) => setReportedBy(event.target.value)}
                  required
                  placeholder="Enter employee name"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Reference Number
                </label>
                <input
                  type="text"
                  value={reference}
                  onChange={(event) => setReference(event.target.value)}
                  placeholder="e.g. WST-2026-001"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Additional details"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Stock preview */}
            {selectedItem && (
              <div className="grid grid-cols-1 gap-3 rounded-lg bg-slate-50 p-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-slate-500">Current Stock</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {selectedItem.quantity} {selectedItem.unit}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Loss Quantity</p>
                  <p className="mt-1 font-semibold text-red-600">
                    {quantity || 0} {selectedItem.unit}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Remaining Stock</p>
                  <p className={`mt-1 font-semibold ${
                    newStock < 0 ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {newStock} {selectedItem.unit}
                  </p>
                </div>
              </div>
            )}

            {message && (
              <div className="flex items-center gap-2 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                <CheckCircle2 size={17} />
                {message}
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/inventory')}
              >
                Cancel
              </Button>

              <Button type="submit" disabled={!isValid}>
                <Trash2 size={16} className="mr-2" />
                Record Stock Loss
              </Button>
            </div>
          </form>
        </div>

        {/* History table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-slate-800">
                Damaged & Wasted Stock History
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Previous stock loss records.
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search records..."
                className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-100 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Record ID</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Item</th>
                  <th className="px-5 py-3">Quantity Lost</th>
                  <th className="px-5 py-3">Reason</th>
                  <th className="px-5 py-3">Reported By</th>
                  <th className="px-5 py-3">Reference</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {records.map((record) => {
                  const item = items.find((entry) => entry.id === record.itemId)

                  return (
                    <tr key={record.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4 font-medium text-blue-600">
                        {record.id}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {new Date(record.date).toLocaleString()}
                      </td>
                      <td className="px-5 py-4 font-medium text-slate-800">
                        {item?.name || record.itemId}
                      </td>
                      <td className="px-5 py-4 font-medium text-red-600">
                        {Math.abs(Number(record.quantityChange))} {record.unit}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {record.reason}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {record.recordedBy}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {record.reference || '—'}
                      </td>
                    </tr>
                  )
                })}

                {records.length === 0 && (
                  <tr>
                    <td colSpan="7" className="px-5 py-10 text-center text-slate-500">
                      No damaged or wasted stock records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  )
}

export default DamagedWastedStockPage
