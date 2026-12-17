
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  CalendarClock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Search,
  Pencil,
  X,
  Package,
} from 'lucide-react'

import {
  readInventoryItems,
  saveInventoryItems,
  formatInventoryDate,
} from '../data/inventoryStore'

function getDaysRemaining(expiryDate) {
  if (!expiryDate) return null

  const expiry = new Date(`${expiryDate}T00:00:00`)
  const today = new Date()

  today.setHours(0, 0, 0, 0)

  if (Number.isNaN(expiry.getTime())) return null

  return Math.ceil(
    (expiry.getTime() - today.getTime()) /
      (1000 * 60 * 60 * 24)
  )
}

function getExpiryDetails(item) {
  if (!item.expiryDate) {
    return {
      status: 'No Expiry Date',
      days: null,
    }
  }

  const days = getDaysRemaining(item.expiryDate)

  if (days === null) {
    return {
      status: 'No Expiry Date',
      days: null,
    }
  }

  if (days < 0) {
    return {
      status: 'Expired',
      days,
    }
  }

  if (days <= 7) {
    return {
      status: 'Expiring Soon',
      days,
    }
  }

  return {
    status: 'Valid',
    days,
  }
}

function StatusBadge({ status }) {
  const styles = {
    Expired: 'bg-red-100 text-red-700',
    'Expiring Soon': 'bg-amber-100 text-amber-700',
    Valid: 'bg-green-100 text-green-700',
    'No Expiry Date': 'bg-slate-100 text-slate-600',
  }

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || styles['No Expiry Date']
      }`}
    >
      {status}
    </span>
  )
}

export default function ExpiryManagementPage() {
  const navigate = useNavigate()

  const [items, setItems] = useState(() =>
    readInventoryItems()
  )

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedItem, setSelectedItem] = useState(null)
  const [newExpiryDate, setNewExpiryDate] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const expiryCounts = useMemo(() => {
    const counts = {
      total: items.length,
      expired: 0,
      expiringSoon: 0,
      valid: 0,
      noDate: 0,
    }

    items.forEach((item) => {
      const { status } = getExpiryDetails(item)

      if (status === 'Expired') counts.expired += 1
      else if (status === 'Expiring Soon') counts.expiringSoon += 1
      else if (status === 'Valid') counts.valid += 1
      else counts.noDate += 1
    })

    return counts
  }, [items])

  const filteredItems = useMemo(() => {
    return items
      .filter((item) => {
        const searchText = search.toLowerCase()

        const matchesSearch =
          item.name.toLowerCase().includes(searchText) ||
          item.sku.toLowerCase().includes(searchText) ||
          item.category.toLowerCase().includes(searchText)

        const { status } = getExpiryDetails(item)

        const matchesStatus =
          statusFilter === 'All' || status === statusFilter

        return matchesSearch && matchesStatus
      })
      .sort((a, b) => {
        if (!a.expiryDate) return 1
        if (!b.expiryDate) return -1

        return a.expiryDate.localeCompare(b.expiryDate)
      })
  }, [items, search, statusFilter])

  function openEditModal(item) {
    setSelectedItem(item)
    setNewExpiryDate(item.expiryDate || '')
    setError('')
    setSuccess('')
  }

  function closeEditModal() {
    setSelectedItem(null)
    setNewExpiryDate('')
    setError('')
  }

  function handleUpdateExpiry(event) {
    event.preventDefault()

    if (!newExpiryDate) {
      setError('Please select an expiry date.')
      return
    }

    const updatedItems = items.map((item) =>
      item.id === selectedItem.id
        ? { ...item, expiryDate: newExpiryDate }
        : item
    )

    saveInventoryItems(updatedItems)
    setItems(updatedItems)

    setSuccess(
      `${selectedItem.name} expiry date updated successfully.`
    )

    closeEditModal()
  }

  const filters = [
    'All',
    'Expired',
    'Expiring Soon',
    'Valid',
    'No Expiry Date',
  ]

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button
              onClick={() => navigate('/inventory')}
              className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"
            >
              <ArrowLeft size={17} />
              Back to Inventory
            </button>

            <h1 className="text-2xl font-bold text-slate-800">
              Inventory Expiry Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Monitor ingredient expiry dates and manage
              expiring inventory.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
            <CalendarDays size={18} className="text-blue-600" />
            Expiry Monitoring
          </div>
        </div>

        {/* Success message */}
        {success && (
          <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            <CheckCircle2 size={18} />
            {success}
            <button
              onClick={() => setSuccess('')}
              className="ml-auto"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Total Items
              </p>
              <Package className="text-blue-600" size={21} />
            </div>
            <h2 className="mt-3 text-2xl font-bold text-slate-800">
              {expiryCounts.total}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Inventory items monitored
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Expired Items
              </p>
              <XCircle className="text-red-600" size={21} />
            </div>
            <h2 className="mt-3 text-2xl font-bold text-red-600">
              {expiryCounts.expired}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Require immediate review
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Expiring Soon
              </p>
              <AlertTriangle className="text-amber-500" size={21} />
            </div>
            <h2 className="mt-3 text-2xl font-bold text-amber-600">
              {expiryCounts.expiringSoon}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Expiring within 7 days
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Valid Items
              </p>
              <CheckCircle2 className="text-green-600" size={21} />
            </div>
            <h2 className="mt-3 text-2xl font-bold text-green-600">
              {expiryCounts.valid}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Within expiry date
            </p>
          </div>
        </div>

        {/* Expiry Alert */}
        {(expiryCounts.expired > 0 ||
          expiryCounts.expiringSoon > 0) && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle
                size={21}
                className="mt-0.5 text-amber-600"
              />
              <div>
                <h3 className="font-semibold text-slate-800">
                  Expiry Attention Required
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {expiryCounts.expired} expired item(s) and{' '}
                  {expiryCounts.expiringSoon} item(s) expiring
                  within 7 days. Review these records and
                  follow your stock handling procedures.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Inventory Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <h2 className="text-lg font-semibold text-slate-800">
              Expiry Records
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              View and update the expiry dates of inventory items.
            </p>

            <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-sm">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search item, SKU or category..."
                  className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {filters.map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setStatusFilter(filter)}
                    className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                      statusFilter === filter
                        ? 'bg-blue-600 text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-100 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Item Details</th>
                  <th className="px-5 py-4">SKU</th>
                  <th className="px-5 py-4">Available Stock</th>
                  <th className="px-5 py-4">Expiry Date</th>
                  <th className="px-5 py-4">Days Remaining</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => {
                  const { status, days } =
                    getExpiryDetails(item)

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {item.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.category}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {item.sku}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-700">
                        {item.quantity} {item.unit}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-700">
                        {formatInventoryDate(item.expiryDate)}
                      </td>

                      <td className="px-5 py-4 text-sm">
                        {days === null ? (
                          <span className="text-slate-400">-</span>
                        ) : days < 0 ? (
                          <span className="font-semibold text-red-600">
                            {Math.abs(days)} days overdue
                          </span>
                        ) : days === 0 ? (
                          <span className="font-semibold text-amber-600">
                            Expires today
                          </span>
                        ) : (
                          <span
                            className={`font-medium ${
                              days <= 7
                                ? 'text-amber-600'
                                : 'text-slate-600'
                            }`}
                          >
                            {days} days
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={status} />
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => openEditModal(item)}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                        >
                          <Pencil size={14} />
                          Update Date
                        </button>
                      </td>
                    </tr>
                  )
                })}

                {filteredItems.length === 0 && (
                  <tr>
                    <td
                      colSpan="7"
                      className="px-5 py-12 text-center"
                    >
                      <CalendarClock
                        size={30}
                        className="mx-auto mb-3 text-slate-300"
                      />
                      <p className="font-medium text-slate-600">
                        No expiry records found
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        Try changing your search or filter.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-200 px-5 py-3 text-xs text-slate-500">
            Showing {filteredItems.length} of {items.length} inventory items
          </div>
        </div>
      </div>

      {/* Update Expiry Date Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-800">
                  Update Expiry Date
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedItem.name} ({selectedItem.sku})
                </p>
              </div>

              <button
                onClick={closeEditModal}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdateExpiry}>
              <div className="space-y-4 p-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Current Expiry Date
                  </label>
                  <div className="rounded-lg bg-slate-100 px-3 py-2.5 text-sm text-slate-600">
                    {formatInventoryDate(selectedItem.expiryDate)}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    New Expiry Date
                  </label>
                  <input
                    type="date"
                    value={newExpiryDate}
                    onChange={(event) =>
                      setNewExpiryDate(event.target.value)
                    }
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {error && (
                  <p className="text-sm text-red-600">
                    {error}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-200 p-5">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
