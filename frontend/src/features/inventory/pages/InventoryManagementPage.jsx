
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  Plus,
  Pencil,
  Eye,
  Package,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  CalendarClock,
  X,
} from 'lucide-react'

import {
  readInventoryItems,
  saveInventoryItems,
  getStockStatus,
  getExpiryStatus,
  getStockValue,
  inventoryMoney,
  formatInventoryDate,
} from '../data/inventoryStore'

const CATEGORIES = [
  'Grains & Dry',
  'Meat & Poultry',
  'Seafood',
  'Produce',
  'Dairy',
  'Beverages',
  'Other',
]

const UNITS = [
  'kg',
  'g',
  'L',
  'ml',
  'bottles',
  'pieces',
  'packets',
  'units',
]

const SUPPLIERS = [
  'Fresh Farm Suppliers',
  'Ocean Fresh Distributors',
  'City Food Wholesalers',
  'Prime Beverage Suppliers',
]

const emptyForm = {
  name: '',
  sku: '',
  category: 'Grains & Dry',
  quantity: '0',
  unit: 'kg',
  minimumStock: '5',
  unitCost: '',
  expiryDate: '',
  supplier: '',
  storageLocation: '',
}

const inputClass =
  'h-[42px] w-full rounded-md border border-input-border bg-white px-3 text-sm text-body-text outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/10'

function StockBadge({ status }) {
  const styles = {
    'In Stock': 'bg-green-100 text-green-800',
    'Low Stock': 'bg-amber-100 text-amber-800',
    'Out of Stock': 'bg-red-100 text-red-800',
  }

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${
        styles[status] || 'bg-slate-100 text-slate-700'
      }`}
    >
      {status}
    </span>
  )
}

function ExpiryBadge({ status }) {
  if (status === 'Valid' || status === 'No Expiry Date') {
    return <span className="text-xs text-muted">-</span>
  }

  const styles =
    status === 'Expired'
      ? 'bg-red-100 text-red-800'
      : 'bg-amber-100 text-amber-800'

  return (
    <span className={`rounded-full px-2 py-1 text-xs font-medium ${styles}`}>
      {status}
    </span>
  )
}

function MetricCard({ title, value, icon: Icon, color, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-xl border border-divider bg-white p-4 text-left transition-shadow hover:shadow-sm"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted">
          {title}
        </span>

        <Icon size={19} className={color} />
      </div>

      <p className={`mt-3 text-2xl font-semibold ${color}`}>
        {value}
      </p>
    </button>
  )
}

function Modal({ title, onClose, children, wide = false }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`max-h-[90vh] w-full overflow-y-auto rounded-xl bg-white shadow-xl ${
          wide ? 'max-w-2xl' : 'max-w-lg'
        }`}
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

function FormField({ label, children, required = false }) {
  return (
    <label className="block min-w-0">
      <span className="mb-2 block text-label font-medium">
        {label}
        {required && <span className="ml-1 text-danger">*</span>}
      </span>

      {children}
    </label>
  )
}

export default function InventoryManagementPage() {
  const navigate = useNavigate()

  const [items, setItems] = useState(() => readInventoryItems())

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const [modal, setModal] = useState(null)
  const [selectedItemId, setSelectedItemId] = useState(null)
  const [editingItemId, setEditingItemId] = useState(null)

  const [form, setForm] = useState(emptyForm)
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')

  // Save inventory changes.
  useEffect(() => {
    saveInventoryItems(items)
  }, [items])

  const selectedItem =
    items.find((item) => item.id === selectedItemId) || null

  const editingItem =
    items.find((item) => item.id === editingItemId) || null

  // Calculate dashboard statistics.
  const metrics = useMemo(() => {
    const inStock = items.filter(
      (item) => getStockStatus(item) === 'In Stock'
    ).length

    const lowStock = items.filter(
      (item) => getStockStatus(item) === 'Low Stock'
    ).length

    const outOfStock = items.filter(
      (item) => getStockStatus(item) === 'Out of Stock'
    ).length

    const expiringSoon = items.filter(
      (item) => getExpiryStatus(item) === 'Expiring Soon'
    ).length

    const totalValue = items.reduce(
      (sum, item) => sum + getStockValue(item),
      0
    )

    return {
      total: items.length,
      inStock,
      lowStock,
      outOfStock,
      expiringSoon,
      totalValue,
    }
  }, [items])

  // Search and filter inventory.
  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase()

    return items.filter((item) => {
      const matchesSearch =
        item.id.toLowerCase().includes(query) ||
        item.name.toLowerCase().includes(query) ||
        item.sku.toLowerCase().includes(query) ||
        item.supplier.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)

      const stockStatus = getStockStatus(item)
      const expiryStatus = getExpiryStatus(item)

      let matchesFilter = true

      switch (statusFilter) {
        case 'in-stock':
          matchesFilter = stockStatus === 'In Stock'
          break

        case 'low-stock':
          matchesFilter = stockStatus === 'Low Stock'
          break

        case 'out-of-stock':
          matchesFilter = stockStatus === 'Out of Stock'
          break

        case 'expiring':
          matchesFilter =
            expiryStatus === 'Expiring Soon' ||
            expiryStatus === 'Expired'
          break

        case 'attention':
          matchesFilter =
            stockStatus === 'Low Stock' ||
            stockStatus === 'Out of Stock'
          break

        default:
          matchesFilter = true
      }

      return matchesSearch && matchesFilter
    })
  }, [items, search, statusFilter])

  // Update one form field.
  function updateForm(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))

    setFormError('')
  }

  // Open the add item modal.
  function openAddModal() {
    setEditingItemId(null)
    setForm(emptyForm)
    setFormError('')
    setModal('form')
  }

  // Open the edit item modal.
  function openEditModal(item) {
    setEditingItemId(item.id)

    setForm({
      name: item.name,
      sku: item.sku,
      category: item.category,
      quantity: String(item.quantity),
      unit: item.unit,
      minimumStock: String(item.minimumStock),
      unitCost: String(item.unitCost),
      expiryDate: item.expiryDate || '',
      supplier: item.supplier,
      storageLocation: item.storageLocation || '',
    })

    setFormError('')
    setModal('form')
  }

  // Open the item details modal.
    function openDetails(item) {
    navigate(`/inventory/${item.id}`)
    }

  // Calculate the next inventory ID.
  function getNextInventoryId() {
    const highestId = items.reduce((maximum, item) => {
      const number = Number(item.id.replace('INV-', ''))
      return Math.max(maximum, number || 0)
    }, 0)

    return `INV-${String(highestId + 1).padStart(3, '0')}`
  }

  // Validate and save inventory item.
  function saveItem(event) {
    event.preventDefault()

    const name = form.name.trim()
    const sku = form.sku.trim().toUpperCase()
    const unitCost = Number(form.unitCost)
    const minimumStock = Number(form.minimumStock)
    const quantity = Number(form.quantity)

    if (!name || !sku || !form.category || !form.unit || !form.supplier) {
      setFormError('Please complete all required fields.')
      return
    }

    if (sku.length < 2) {
      setFormError('Enter a valid SKU.')
      return
    }

    if (items.some(
      (item) =>
        item.sku.toLowerCase() === sku.toLowerCase() &&
        item.id !== editingItemId
    )) {
      setFormError('This SKU is already being used by another inventory item.')
      return
    }

    if (
      !Number.isFinite(unitCost) ||
      unitCost < 0 ||
      !Number.isFinite(minimumStock) ||
      minimumStock < 0
    ) {
      setFormError('Enter valid cost and minimum stock values.')
      return
    }

    if (!editingItemId && (
      !Number.isFinite(quantity) || quantity < 0
    )) {
      setFormError('Enter a valid initial stock quantity.')
      return
    }

    if (editingItemId) {
      // Editing descriptive information does not change stock quantities.
      setItems((current) =>
        current.map((item) =>
          item.id === editingItemId
            ? {
                ...item,
                name,
                sku,
                category: form.category,
                minimumStock,
                unitCost,
                expiryDate: form.expiryDate,
                supplier: form.supplier,
                storageLocation: form.storageLocation.trim(),
              }
            : item
        )
      )

      setNotice(`${name} was updated successfully.`)
    } else {
      const newItem = {
        id: getNextInventoryId(),
        name,
        sku,
        category: form.category,
        quantity,
        unit: form.unit,
        minimumStock,
        unitCost,
        expiryDate: form.expiryDate,
        supplier: form.supplier,
        storageLocation: form.storageLocation.trim(),
      }

      setItems((current) => [...current, newItem])
      setNotice(`${name} was added to inventory successfully.`)
    }

    setModal(null)
    setEditingItemId(null)
    setForm(emptyForm)
    setFormError('')
  }

  // Open stock alert review.
  function showStockAlerts() {
    setStatusFilter('attention')
    setSearch('')
    setNotice('Showing low-stock and out-of-stock items.')
  }

  const isEditing = Boolean(editingItemId)

  return (
    <div className="min-h-screen bg-app-background">

      {/* Header */}
      <header className="border-b border-divider bg-white">
        <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-4 px-5 py-4 lg:px-7">

          <div>
            <h1 className="text-main-heading font-semibold text-body-text">
              Inventory Management
            </h1>

            <p className="mt-1 text-label text-muted">
              Home / Inventory &amp; Procurement /
              <span className="ml-1 font-medium text-primary">
                Inventory
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-dark"
            >
              <Plus size={17} />
              Add Inventory Item
            </button>

            <span className="rounded-md bg-primary px-3 py-2 text-xs font-semibold tracking-wider text-white">
              DINEFLOW
            </span>

          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1480px] space-y-5 p-5 lg:p-7">

        {/* Notification */}
        {notice && (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-primary/20 bg-primary-light px-4 py-3 text-sm text-primary-dark">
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

        {/* Inventory summary cards */}
        <section className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">

          <MetricCard
            title="Total Items"
            value={metrics.total}
            icon={Package}
            color="text-body-text"
            onClick={() => setStatusFilter('all')}
          />

          <MetricCard
            title="In Stock"
            value={metrics.inStock}
            icon={CheckCircle2}
            color="text-success"
            onClick={() => setStatusFilter('in-stock')}
          />

          <MetricCard
            title="Low Stock"
            value={metrics.lowStock}
            icon={AlertTriangle}
            color="text-amber-600"
            onClick={() => setStatusFilter('low-stock')}
          />

          <MetricCard
            title="Out of Stock"
            value={metrics.outOfStock}
            icon={XCircle}
            color="text-danger"
            onClick={() => setStatusFilter('out-of-stock')}
          />

          <MetricCard
            title="Expiring Soon"
            value={metrics.expiringSoon}
            icon={CalendarClock}
            color="text-amber-600"
            onClick={() => setStatusFilter('expiring')}
          />

        </section>

        {/* Total inventory value */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-divider bg-white px-5 py-4">

          <div>
            <p className="text-xs text-muted">
              Total Inventory Value
            </p>

            <p className="mt-1 text-xl font-semibold text-body-text">
              {inventoryMoney(metrics.totalValue)}
            </p>
          </div>

          <p className="text-xs text-muted">
            Calculated using current stock quantities × unit costs.
          </p>

        </section>

        {/* Stock alert */}
        {(metrics.lowStock > 0 || metrics.outOfStock > 0) && (
          <section className="flex flex-col justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center">

            <div className="flex items-start gap-3">
              <AlertTriangle
                size={21}
                className="mt-0.5 shrink-0 text-amber-700"
              />

              <div>
                <p className="text-sm font-semibold text-amber-900">
                  Inventory Stock Alert
                </p>

                <p className="mt-1 text-sm text-amber-800">
                  {[
                    ...items
                      .filter((item) =>
                        getStockStatus(item) === 'Out of Stock'
                      )
                      .map(
                        (item) =>
                          `${item.name} is out of stock (${item.quantity} ${item.unit})`
                      ),

                    ...items
                      .filter((item) =>
                        getStockStatus(item) === 'Low Stock'
                      )
                      .map(
                        (item) =>
                          `${item.name} is low (${item.quantity} ${item.unit})`
                      ),
                  ].join(' and ')}.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={showStockAlerts}
              className="h-10 shrink-0 rounded-md bg-primary px-4 text-sm font-medium text-white hover:bg-primary-dark"
            >
              Review Stock Alerts
            </button>

          </section>
        )}

        {/* Inventory Actions */}
        <section className="rounded-xl border border-divider bg-white p-5">
          <div className="mb-4">
            <h2 className="text-section-heading font-semibold text-body-text">
              Inventory Actions
            </h2>
            <p className="mt-1 text-xs text-muted">
              Access common stock management activities.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => navigate('/inventory/adjustments')}
              className="flex min-h-[88px] items-center gap-3 rounded-lg border border-divider bg-white p-4 text-left transition-colors hover:border-primary/50 hover:bg-primary-light/40 focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                <Package size={21} />
              </span>
              <span>
                <span className="block text-sm font-semibold text-body-text">
                  Stock Adjustment
                </span>
                <span className="mt-1 block text-xs text-muted">
                  Increase or decrease stock quantities.
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/inventory/damaged-wasted')}
              className="flex min-h-[88px] items-center gap-3 rounded-lg border border-divider bg-white p-4 text-left transition-colors hover:border-amber-300 hover:bg-amber-50 focus:outline-none focus:ring-2 focus:ring-amber-200"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                <AlertTriangle size={21} />
              </span>
              <span>
                <span className="block text-sm font-semibold text-body-text">
                  Damaged &amp; Wasted Stock
                </span>
                <span className="mt-1 block text-xs text-muted">
                  Record damaged, expired, or wasted items.
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/inventory/history')}
              className="flex min-h-[88px] items-center gap-3 rounded-lg border border-divider bg-white p-4 text-left transition-colors hover:border-primary/50 hover:bg-primary-light/40 focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                <CalendarClock size={21} />
              </span>
              <span>
                <span className="block text-sm font-semibold text-body-text">
                  Stock History
                </span>
                <span className="mt-1 block text-xs text-muted">
                  Review previous inventory movements.
                </span>
              </span>
            </button>

            <button
                onClick={() => navigate('/inventory/expiry')}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-blue-300 hover:bg-blue-50"
                >
                <div className="rounded-lg bg-blue-100 p-3">
                    <CalendarClock size={22} className="text-blue-600" />
                </div>

                <div>
                    <h3 className="font-semibold text-slate-800">
                    Expiry Management
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                    Monitor expired and expiring stock
                    </p>
                </div>
                </button>
          </div>
        </section>

        {/* Inventory search and filter */}
        <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

          <div className="relative w-full sm:max-w-[350px]">
            <Search
              size={17}
              className="absolute left-3 top-3 text-muted"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search item, SKU, supplier..."
              className="h-[42px] w-full rounded-md border border-input-border bg-white pl-10 pr-3 text-sm outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              aria-label="Filter inventory items"
              className="h-[42px] min-w-[180px] rounded-md border border-input-border bg-white px-3 text-sm outline-none focus:border-primary"
            >
              <option value="all">All Statuses</option>
              <option value="in-stock">In Stock</option>
              <option value="low-stock">Low Stock</option>
              <option value="out-of-stock">Out of Stock</option>
              <option value="expiring">Expiring Soon / Expired</option>
              <option value="attention">Low / Out of Stock</option>
            </select>

            {(search || statusFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setStatusFilter('all')
                }}
                className="h-[42px] rounded-md border border-divider bg-white px-3 text-sm text-muted hover:bg-slate-50"
              >
                Clear Filters
              </button>
            )}

          </div>
        </section>

        {/* Inventory table */}
        <section className="overflow-hidden rounded-xl border border-divider bg-white">

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-divider px-5 py-4">
            <div>
              <h2 className="text-section-heading font-semibold">
                Inventory Items
              </h2>

              <p className="mt-1 text-xs text-muted">
                Search, view and manage restaurant inventory records.
              </p>
            </div>

            <span className="text-xs text-muted">
              {filteredItems.length} items found
            </span>
          </div>

          <div className="overflow-x-auto">

            <table className="w-full min-w-[1200px] border-collapse text-sm">

              <thead className="bg-table-header text-left">
                <tr>
                  <th className="px-4 py-4 font-medium">
                    Item ID / SKU
                  </th>

                  <th className="px-4 py-4 font-medium">
                    Name &amp; Category
                  </th>

                  <th className="px-4 py-4 text-right font-medium">
                    Qty / Min
                  </th>

                  <th className="px-4 py-4 text-right font-medium">
                    Unit Cost
                  </th>

                  <th className="px-4 py-4 text-right font-medium">
                    Total Value
                  </th>

                  <th className="px-4 py-4 font-medium">
                    Expiry
                  </th>

                  <th className="px-4 py-4 font-medium">
                    Supplier
                  </th>

                  <th className="px-4 py-4 font-medium">
                    Status
                  </th>

                  <th className="px-4 py-4 text-center font-medium">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>

                {filteredItems.map((item) => {
                  const stockStatus = getStockStatus(item)
                  const expiryStatus = getExpiryStatus(item)

                  return (
                    <tr
                      key={item.id}
                      className="border-t border-divider transition-colors hover:bg-slate-50"
                    >

                      {/* Item ID and SKU */}
                      <td className="px-4 py-4">
                        <p className="font-medium text-primary">
                          {item.id}
                        </p>

                        <p className="mt-1 text-xs text-muted">
                          {item.sku}
                        </p>
                      </td>

                      {/* Name and category */}
                      <td className="px-4 py-4">
                        <p className="font-medium text-body-text">
                          {item.name}
                        </p>

                        <p className="mt-1 text-xs text-muted">
                          {item.category}
                        </p>
                      </td>

                      {/* Quantity and minimum stock */}
                      <td className="px-4 py-4 text-right">
                        <p className="font-semibold">
                          {item.quantity} {item.unit}
                        </p>

                        <p className="mt-1 text-xs text-muted">
                          Min {item.minimumStock}
                        </p>
                      </td>

                      {/* Unit cost */}
                      <td className="px-4 py-4 text-right whitespace-nowrap">
                        {inventoryMoney(item.unitCost)}
                      </td>

                      {/* Total value */}
                      <td className="px-4 py-4 text-right font-medium whitespace-nowrap">
                        {inventoryMoney(getStockValue(item))}
                      </td>

                      {/* Expiry */}
                      <td className="px-4 py-4">
                        <p className="mb-1 whitespace-nowrap text-xs text-body-text">
                          {formatInventoryDate(item.expiryDate)}
                        </p>

                        <ExpiryBadge status={expiryStatus} />
                      </td>

                      {/* Supplier */}
                      <td className="px-4 py-4">
                        <p className="max-w-[160px] text-xs leading-5">
                          {item.supplier}
                        </p>
                      </td>

                      {/* Stock status */}
                      <td className="px-4 py-4">
                        <StockBadge status={stockStatus} />
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-center gap-3">

                          <button
                            type="button"
                            onClick={() => openDetails(item)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                          >
                            <Eye size={14} />
                            Details
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-body-text hover:text-primary"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                        </div>
                      </td>

                    </tr>
                  )
                })}

              </tbody>

            </table>

            {filteredItems.length === 0 && (
              <div className="px-5 py-12 text-center">

                <Package
                  size={35}
                  className="mx-auto mb-3 text-muted"
                />

                <h3 className="font-semibold">
                  No Inventory Items Found
                </h3>

                <p className="mt-1 text-sm text-muted">
                  Try changing your search or filter.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSearch('')
                    setStatusFilter('all')
                  }}
                  className="mt-3 text-sm font-medium text-primary hover:underline"
                >
                  Clear Filters
                </button>

              </div>
            )}

          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-divider px-5 py-4 text-xs text-muted">
            <span>
              Showing {filteredItems.length} of {items.length} inventory items
            </span>

            <span>
              Total value: {inventoryMoney(metrics.totalValue)}
            </span>
          </div>

        </section>

      </main>

      {/* Add and Edit Inventory Item Modal */}
      {modal === 'form' && (
        <Modal
          title={isEditing ? 'Edit Inventory Item' : 'Add Inventory Item'}
          onClose={() => setModal(null)}
          wide
        >
          <form onSubmit={saveItem} className="space-y-5">

            {isEditing && editingItem && (
              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-xs text-muted">
                  Inventory Item
                </p>

                <p className="mt-1 font-semibold text-primary">
                  {editingItem.id}
                </p>

                <p className="mt-1 text-xs text-muted">
                  Current stock: {editingItem.quantity} {editingItem.unit}
                </p>

                <p className="mt-2 text-xs text-muted">
                  To change stock quantities, use the Stock Adjustment
                  workflow. Editing an item's details will not directly
                  modify its current stock.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

              <FormField label="Item Name" required>
                <input
                  value={form.name}
                  onChange={(event) =>
                    updateForm('name', event.target.value)
                  }
                  className={inputClass}
                  placeholder="Example: Basmati Rice"
                  required
                />
              </FormField>

              <FormField label="SKU" required>
                <input
                  value={form.sku}
                  onChange={(event) =>
                    updateForm('sku', event.target.value)
                  }
                  className={inputClass}
                  placeholder="Example: RICE-01"
                  required
                />
              </FormField>

              <FormField label="Category" required>
                <select
                  value={form.category}
                  onChange={(event) =>
                    updateForm('category', event.target.value)
                  }
                  className={inputClass}
                  required
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Unit of Measure" required>
                <select
                  value={form.unit}
                  onChange={(event) =>
                    updateForm('unit', event.target.value)
                  }
                  className={inputClass}
                  disabled={isEditing}
                  required
                >
                  {UNITS.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </FormField>

              {!isEditing && (
                <FormField label="Initial Stock Quantity" required>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.quantity}
                    onChange={(event) =>
                      updateForm('quantity', event.target.value)
                    }
                    className={inputClass}
                    required
                  />
                </FormField>
              )}

              <FormField label="Minimum / Reorder Stock" required>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.minimumStock}
                  onChange={(event) =>
                    updateForm('minimumStock', event.target.value)
                  }
                  className={inputClass}
                  required
                />
              </FormField>

              <FormField label="Unit Cost (LKR)" required>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.unitCost}
                  onChange={(event) =>
                    updateForm('unitCost', event.target.value)
                  }
                  className={inputClass}
                  placeholder="Enter unit cost"
                  required
                />
              </FormField>

              <FormField label="Expiry Date">
                <input
                  type="date"
                  value={form.expiryDate}
                  onChange={(event) =>
                    updateForm('expiryDate', event.target.value)
                  }
                  className={inputClass}
                />
              </FormField>

              <FormField label="Primary Supplier" required>
                <select
                  value={form.supplier}
                  onChange={(event) =>
                    updateForm('supplier', event.target.value)
                  }
                  className={inputClass}
                  required
                >
                  <option value="">Select supplier</option>

                  {SUPPLIERS.map((supplier) => (
                    <option key={supplier} value={supplier}>
                      {supplier}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Storage Location">
                <input
                  value={form.storageLocation}
                  onChange={(event) =>
                    updateForm('storageLocation', event.target.value)
                  }
                  className={inputClass}
                  placeholder="Example: Walk-in Chiller #1"
                />
              </FormField>

            </div>

            {formError && (
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-danger"
              >
                {formError}
              </div>
            )}

            <div className="flex justify-end gap-2 border-t border-divider pt-4">

              <button
                type="button"
                onClick={() => setModal(null)}
                className="h-10 rounded-md border border-input-border bg-white px-4 text-sm font-medium hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="h-10 rounded-md bg-primary px-5 text-sm font-medium text-white hover:bg-primary-dark"
              >
                {isEditing ? 'Save Changes' : 'Add Inventory Item'}
              </button>

            </div>

          </form>
        </Modal>
      )}

      {/* Inventory Item Details Modal */}
      {modal === 'details' && selectedItem && (
        <Modal
          title="Inventory Item Details"
          onClose={() => setModal(null)}
          wide
        >
          <div className="space-y-5">

            {/* Item heading */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 p-4">

              <div>
                <p className="text-xs font-medium text-primary">
                  {selectedItem.id} · {selectedItem.sku}
                </p>

                <h3 className="mt-1 text-lg font-semibold">
                  {selectedItem.name}
                </h3>

                <p className="mt-1 text-xs text-muted">
                  {selectedItem.category}
                </p>
              </div>

              <StockBadge
                status={getStockStatus(selectedItem)}
              />

            </div>

            {/* Stock summary */}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">

              {[
                {
                  label: 'Current Stock',
                  value: `${selectedItem.quantity} ${selectedItem.unit}`,
                },
                {
                  label: 'Reorder Threshold',
                  value: `${selectedItem.minimumStock} ${selectedItem.unit}`,
                },
                {
                  label: 'Unit Cost',
                  value: inventoryMoney(selectedItem.unitCost),
                },
                {
                  label: 'Stock Valuation',
                  value: inventoryMoney(getStockValue(selectedItem)),
                },
              ].map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-lg border border-divider p-3"
                >
                  <p className="text-xs text-muted">
                    {metric.label}
                  </p>

                  <p className="mt-2 break-words text-sm font-semibold">
                    {metric.value}
                  </p>
                </div>
              ))}

            </div>

            {/* Specifications */}
            <div className="rounded-lg border border-divider p-4">

              <h3 className="mb-4 text-sm font-semibold">
                Item Specifications
              </h3>

              <div className="space-y-3">

                {[
                  ['Category', selectedItem.category],
                  ['Unit of Measure', selectedItem.unit],
                  ['Storage Location', selectedItem.storageLocation || '-'],
                  ['Primary Supplier', selectedItem.supplier],
                  [
                    'Expiry Date',
                    formatInventoryDate(selectedItem.expiryDate),
                  ],
                  ['Expiry Status', getExpiryStatus(selectedItem)],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex flex-wrap justify-between gap-2 border-b border-divider pb-2 text-sm last:border-0"
                  >
                    <span className="text-muted">{label}</span>
                    <span className="text-right font-medium">
                      {value}
                    </span>
                  </div>
                ))}

              </div>
            </div>

            {/* Replenishment information */}
            {(getStockStatus(selectedItem) === 'Low Stock' ||
              getStockStatus(selectedItem) === 'Out of Stock') && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">

                <div className="flex items-center gap-2 text-amber-900">
                  <AlertTriangle size={18} />

                  <p className="text-sm font-semibold">
                    Replenishment Required
                  </p>
                </div>

                <p className="mt-2 text-sm text-amber-800">
                  Current stock is below the reorder threshold.
                  Review the item before arranging a purchase.
                </p>

                <p className="mt-2 text-xs text-amber-800">
                  Primary supplier: {selectedItem.supplier}
                </p>

              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap justify-end gap-2 border-t border-divider pt-4">

              <button
                type="button"
                onClick={() => setModal(null)}
                className="h-10 rounded-md border border-input-border px-4 text-sm font-medium hover:bg-slate-50"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => openEditModal(selectedItem)}
                className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-white hover:bg-primary-dark"
              >
                <Pencil size={16} />
                Edit Item
              </button>

            </div>

          </div>
        </Modal>
      )}

    </div>
  )
}
