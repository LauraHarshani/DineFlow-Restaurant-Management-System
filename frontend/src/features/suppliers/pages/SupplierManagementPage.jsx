
import { useMemo, useState } from 'react'
import {
  Search,
  Plus,
  Pencil,
  Eye,
  X,
  Users,
  Building2,
  CheckCircle2,
  Ban,
  Phone,
  Mail,
  MapPin,
  Save,
} from 'lucide-react'

import {
  readSuppliers,
  saveSuppliers,
  generateSupplierId,
} from '../data/supplierStore'

const EMPTY_FORM = {
  companyName: '',
  contactPerson: '',
  phone: '',
  email: '',
  address: '',
  categories: [],
  paymentTerms: 'Cash on Delivery',
  status: 'Active',
  notes: '',
}

const CATEGORY_OPTIONS = [
  'Grains & Dry',
  'Meat & Poultry',
  'Seafood',
  'Produce',
  'Dairy',
  'Beverages',
  'Other',
]

function StatusBadge({ status }) {
  const active = status === 'Active'

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        active
          ? 'bg-green-100 text-green-700'
          : 'bg-slate-100 text-slate-600'
      }`}
    >
      {status}
    </span>
  )
}

function SummaryCard({ title, value, description, icon: Icon, color }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{title}</p>
        <div className={`rounded-lg p-2 ${color}`}>
          <Icon size={21} />
        </div>
      </div>

      <h2 className="mt-3 text-2xl font-bold text-slate-800">
        {value}
      </h2>

      <p className="mt-1 text-xs text-slate-500">
        {description}
      </p>
    </div>
  )
}

export default function SupplierManagementPage() {
  const [suppliers, setSuppliers] = useState(() =>
    readSuppliers()
  )

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState(null)
  const [viewingSupplier, setViewingSupplier] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const activeCount = suppliers.filter(
    (supplier) => supplier.status === 'Active'
  ).length

  const inactiveCount = suppliers.filter(
    (supplier) => supplier.status === 'Inactive'
  ).length

  const filteredSuppliers = useMemo(() => {
    const searchText = search.toLowerCase().trim()

    return suppliers.filter((supplier) => {
      const matchesSearch = [
        supplier.companyName,
        supplier.contactPerson,
        supplier.phone,
        supplier.email,
        supplier.id,
      ].some((value) =>
        String(value || '').toLowerCase().includes(searchText)
      )

      const matchesStatus =
        statusFilter === 'All' ||
        supplier.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [suppliers, search, statusFilter])

  function openAddForm() {
    setEditingSupplier(null)
    setForm(EMPTY_FORM)
    setError('')
    setShowForm(true)
  }

  function openEditForm(supplier) {
    setEditingSupplier(supplier)
    setForm({
      ...EMPTY_FORM,
      ...supplier,
      categories: supplier.categories || [],
    })
    setError('')
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditingSupplier(null)
    setForm(EMPTY_FORM)
    setError('')
  }

  function updateField(event) {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  function toggleCategory(category) {
    setForm((current) => ({
      ...current,
      categories: current.categories.includes(category)
        ? current.categories.filter((item) => item !== category)
        : [...current.categories, category],
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (
      !form.companyName.trim() ||
      !form.contactPerson.trim() ||
      !form.phone.trim() ||
      !form.email.trim() ||
      !form.address.trim()
    ) {
      setError('Please complete all required fields.')
      return
    }

    if (!/^[0-9+\-\s]{7,15}$/.test(form.phone.trim())) {
      setError('Please enter a valid contact number.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    if (form.categories.length === 0) {
      setError('Please select at least one supplied category.')
      return
    }

    let updatedSuppliers

    if (editingSupplier) {
      updatedSuppliers = suppliers.map((supplier) =>
        supplier.id === editingSupplier.id
          ? {
              ...supplier,
              ...form,
              companyName: form.companyName.trim(),
              contactPerson: form.contactPerson.trim(),
              phone: form.phone.trim(),
              email: form.email.trim(),
              address: form.address.trim(),
            }
          : supplier
      )

      setSuccess('Supplier updated successfully.')
    } else {
      const newSupplier = {
        id: generateSupplierId(suppliers),
        ...form,
        companyName: form.companyName.trim(),
        contactPerson: form.contactPerson.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
      }

      updatedSuppliers = [...suppliers, newSupplier]
      setSuccess('New supplier added successfully.')
    }

    saveSuppliers(updatedSuppliers)
    setSuppliers(updatedSuppliers)
    closeForm()
  }

  function closeProfile() {
    setViewingSupplier(null)
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-2 text-sm text-slate-500">
              Inventory / Suppliers
            </p>

            <h1 className="text-2xl font-bold text-slate-800">
              Supplier Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage supplier information and supplier relationships.
            </p>
          </div>

          <button
            onClick={openAddForm}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Supplier
          </button>
        </div>

        {/* Success Message */}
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
          <SummaryCard
            title="Total Suppliers"
            value={suppliers.length}
            description="All registered suppliers"
            icon={Users}
            color="bg-blue-100 text-blue-600"
          />

          <SummaryCard
            title="Active Suppliers"
            value={activeCount}
            description="Currently available suppliers"
            icon={CheckCircle2}
            color="bg-green-100 text-green-600"
          />

          <SummaryCard
            title="Inactive Suppliers"
            value={inactiveCount}
            description="Currently inactive suppliers"
            icon={Ban}
            color="bg-slate-100 text-slate-600"
          />

          <SummaryCard
            title="Supplier Categories"
            value={
              new Set(
                suppliers.flatMap(
                  (supplier) => supplier.categories || []
                )
              ).size
            }
            description="Different supplied categories"
            icon={Building2}
            color="bg-purple-100 text-purple-600"
          />
        </div>

        {/* Supplier List */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                Supplier Directory
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                View, search and manage registered suppliers.
              </p>
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-sm">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search suppliers..."
                  className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {['All', 'Active', 'Inactive'].map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setStatusFilter(filter)}
                    className={`rounded-lg px-4 py-2 text-xs font-medium transition ${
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
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-slate-100 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Supplier</th>
                  <th className="px-5 py-4">Contact Person</th>
                  <th className="px-5 py-4">Contact Details</th>
                  <th className="px-5 py-4">Categories</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredSuppliers.map((supplier) => (
                  <tr
                    key={supplier.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {supplier.companyName}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {supplier.id}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-700">
                      {supplier.contactPerson}
                    </td>

                    <td className="px-5 py-4">
                      <p className="flex items-center gap-2 text-sm text-slate-700">
                        <Phone size={14} className="text-slate-400" />
                        {supplier.phone}
                      </p>
                      <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                        <Mail size={14} className="text-slate-400" />
                        {supplier.email}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex max-w-[220px] flex-wrap gap-1">
                        {(supplier.categories || []).map((category) => (
                          <span
                            key={category}
                            className="rounded-md bg-blue-50 px-2 py-1 text-xs text-blue-700"
                          >
                            {category}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={supplier.status} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setViewingSupplier(supplier)}
                          title="View supplier"
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          onClick={() => openEditForm(supplier)}
                          title="Edit supplier"
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Pencil size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredSuppliers.length === 0 && (
                  <tr>
                    <td colSpan="6" className="px-5 py-12 text-center">
                      <Users
                        size={30}
                        className="mx-auto mb-3 text-slate-300"
                      />
                      <p className="font-medium text-slate-600">
                        No suppliers found
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        Try another search or filter.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-200 px-5 py-3 text-xs text-slate-500">
            Showing {filteredSuppliers.length} of {suppliers.length} suppliers
          </div>
        </div>
      </div>

      {/* Add / Edit Supplier Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="my-6 w-full max-w-2xl rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-800">
                  {editingSupplier ? 'Edit Supplier' : 'Add New Supplier'}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the supplier's information below.
                </p>
              </div>

              <button
                onClick={closeForm}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Company Name *
                  </label>
                  <input
                    name="companyName"
                    value={form.companyName}
                    onChange={updateField}
                    placeholder="Enter company name"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Contact Person *
                  </label>
                  <input
                    name="contactPerson"
                    value={form.contactPerson}
                    onChange={updateField}
                    placeholder="Enter contact person's name"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Phone Number *
                  </label>
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={updateField}
                    placeholder="Enter phone number"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={updateField}
                    placeholder="Enter email address"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Business Address *
                  </label>
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={updateField}
                    rows="2"
                    placeholder="Enter supplier address"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Supplied Categories *
                  </label>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {CATEGORY_OPTIONS.map((category) => (
                      <label
                        key={category}
                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 p-2.5 text-xs text-slate-600 hover:bg-slate-50"
                      >
                        <input
                          type="checkbox"
                          checked={form.categories.includes(category)}
                          onChange={() => toggleCategory(category)}
                          className="accent-blue-600"
                        />
                        {category}
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Payment Terms
                  </label>
                  <select
                    name="paymentTerms"
                    value={form.paymentTerms}
                    onChange={updateField}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  >
                    <option>Cash on Delivery</option>
                    <option>Net 15 Days</option>
                    <option>Net 30 Days</option>
                    <option>Net 60 Days</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Supplier Status
                  </label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={updateField}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  >
                    <option>Active</option>
                    <option>Inactive</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Additional Notes
                  </label>
                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={updateField}
                    rows="2"
                    placeholder="Optional supplier notes"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                {error && (
                  <p className="sm:col-span-2 text-sm text-red-600">
                    {error}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-200 p-5">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <Save size={16} />
                  {editingSupplier ? 'Save Changes' : 'Add Supplier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Supplier Profile Modal */}
      {viewingSupplier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="my-6 w-full max-w-xl rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <div>
                <p className="text-xs font-medium text-blue-600">
                  {viewingSupplier.id}
                </p>
                <h2 className="mt-1 text-lg font-semibold text-slate-800">
                  Supplier Profile
                </h2>
              </div>

              <button
                onClick={closeProfile}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-blue-100 p-4 text-blue-600">
                  <Building2 size={28} />
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    {viewingSupplier.companyName}
                  </h3>
                  <div className="mt-1">
                    <StatusBadge status={viewingSupplier.status} />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-slate-500">Contact Person</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {viewingSupplier.contactPerson}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Phone Number</p>
                  <p className="mt-1 flex items-center gap-2 text-sm font-medium text-slate-800">
                    <Phone size={14} />
                    {viewingSupplier.phone}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Email Address</p>
                  <p className="mt-1 flex items-center gap-2 break-all text-sm font-medium text-slate-800">
                    <Mail size={14} />
                    {viewingSupplier.email}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Payment Terms</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {viewingSupplier.paymentTerms}
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <p className="text-xs text-slate-500">Business Address</p>
                  <p className="mt-1 flex items-start gap-2 text-sm text-slate-800">
                    <MapPin size={15} className="mt-0.5 shrink-0" />
                    {viewingSupplier.address}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs text-slate-500">
                  Supplied Categories
                </p>
                <div className="flex flex-wrap gap-2">
                  {(viewingSupplier.categories || []).map((category) => (
                    <span
                      key={category}
                      className="rounded-md bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700"
                    >
                      {category}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Additional Notes
                </p>
                <p className="mt-1 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                  {viewingSupplier.notes || 'No additional notes.'}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-200 p-5">
              <button
                onClick={closeProfile}
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>

              <button
                onClick={() => {
                  const supplier = viewingSupplier
                  closeProfile()
                  openEditForm(supplier)
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Pencil size={15} />
                Edit Supplier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
