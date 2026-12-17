import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Plus,
  Search,
  Eye,
  ClipboardList,
  Clock,
  CheckCircle2,
  Truck,
  FileText,
  CalendarDays,
  FileEdit,
} from 'lucide-react'

import {
  readPurchaseOrders,
  purchaseOrderMoney,
} from '../data/purchaseOrderStore'

const statusStyles = {
  Draft: 'bg-slate-100 text-slate-700',
  'Pending Approval': 'bg-amber-100 text-amber-700',
  Approved: 'bg-blue-100 text-blue-700',
  'Sent to Supplier': 'bg-indigo-100 text-indigo-700',
  'Partially Received': 'bg-purple-100 text-purple-700',
  Received: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
  Cancelled: 'bg-slate-200 text-slate-600',
}

function formatDate(date) {
  if (!date) return 'Not specified'

  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function SummaryCard({ title, value, icon: Icon, iconStyle }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-800">
            {value}
          </h2>
        </div>

        <div className={`rounded-lg p-3 ${iconStyle}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  )
}

export default function PurchaseOrdersPage() {
  const navigate = useNavigate()

  const [orders, setOrders] = useState(() => readPurchaseOrders())
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const summary = useMemo(() => ({
    total: orders.length,

    draft: orders.filter(
      (order) => order.status === 'Draft'
    ).length,

    pending: orders.filter(
      (order) => order.status === 'Pending Approval'
    ).length,

    approved: orders.filter(
      (order) => order.status === 'Approved'
    ).length,

    sent: orders.filter(
      (order) => order.status === 'Sent to Supplier'
    ).length,

    received: orders.filter(
      (order) => order.status === 'Received'
    ).length,
  }), [orders])

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchText = search.toLowerCase()

      const matchesSearch =
        order.id?.toLowerCase().includes(searchText) ||
        order.supplierName?.toLowerCase().includes(searchText)

      const matchesStatus =
        statusFilter === 'All' ||
        order.status === statusFilter

      return matchesSearch && matchesStatus
    }).sort(
      (a, b) =>
        new Date(b.createdAt || b.orderDate) -
        new Date(a.createdAt || a.orderDate)
    )
  }, [orders, search, statusFilter])

  function refreshOrders() {
    setOrders(readPurchaseOrders())
  }

  const filterOptions = [
    'All',
    'Draft',
    'Pending Approval',
    'Approved',
    'Sent to Supplier',
    'Partially Received',
    'Received',
    'Rejected',
    'Cancelled',
  ]

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
              <span>Inventory</span>
              <span>/</span>
              <span className="text-blue-600">Purchase Orders</span>
            </div>

            <h1 className="text-2xl font-semibold text-slate-800">
              Purchase Orders
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Create and manage supplier purchase orders.
            </p>
          </div>

          <button
            onClick={() => navigate('/inventory/purchase-orders/new')}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Create Purchase Order
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SummaryCard
            title="Total Orders"
            value={summary.total}
            icon={ClipboardList}
            iconStyle="bg-blue-50 text-blue-600"
          />

          <SummaryCard
            title="Draft Orders"
            value={summary.draft}
            icon={FileEdit}
            iconStyle="bg-slate-100 text-slate-600"
          />

          <SummaryCard
            title="Pending Approval"
            value={summary.pending}
            icon={Clock}
            iconStyle="bg-amber-50 text-amber-600"
          />

          <SummaryCard
            title="Approved Orders"
            value={summary.approved}
            icon={CheckCircle2}
            iconStyle="bg-green-50 text-green-600"
          />

          <SummaryCard
            title="Sent to Supplier"
            value={summary.sent}
            icon={Truck}
            iconStyle="bg-indigo-50 text-indigo-600"
          />

          <SummaryCard
            title="Received Orders"
            value={summary.received}
            icon={CheckCircle2}
            iconStyle="bg-purple-50 text-purple-600"
          />
        </div>

        {/* Search and Filters */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

            <div className="relative w-full lg:max-w-md">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by PO number or supplier..."
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500"
              >
                {filterOptions.map((status) => (
                  <option key={status} value={status}>
                    {status === 'All' ? 'All Statuses' : status}
                  </option>
                ))}
              </select>

              <button
                onClick={refreshOrders}
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Refresh
              </button>
            </div>
          </div>
        </div>

        {/* Purchase Orders Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="font-semibold text-slate-800">
                Purchase Order List
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {filteredOrders.length} order(s) found
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-4">PO Number</th>
                  <th className="px-5 py-4">Supplier</th>
                  <th className="px-5 py-4">Order Date</th>
                  <th className="px-5 py-4">Expected Delivery</th>
                  <th className="px-5 py-4">Items</th>
                  <th className="px-5 py-4">Total Amount</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-center">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredOrders.length > 0 ? (
                  filteredOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="text-sm transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-semibold text-blue-600">
                        {order.id}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800">
                          {order.supplierName}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {order.supplierId}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(order.orderDate)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(order.expectedDeliveryDate)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {order.items?.length || 0} item(s)
                      </td>

                      <td className="px-5 py-4 font-medium text-slate-800">
                        {purchaseOrderMoney(order.totalAmount)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                            statusStyles[order.status] ||
                            'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-center">
                        <button
                          onClick={() =>
                            navigate(`/inventory/purchase-orders/${order.id}`)
                          }
                          title="View purchase order"
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Eye size={15} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="px-5 py-16 text-center">
                      <div className="mx-auto flex max-w-sm flex-col items-center">
                        <div className="rounded-full bg-slate-100 p-4">
                          <FileText
                            size={28}
                            className="text-slate-400"
                          />
                        </div>

                        <h3 className="mt-4 font-semibold text-slate-700">
                          No purchase orders found
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          Create a purchase order to start managing
                          supplier orders.
                        </p>

                        <button
                          onClick={() =>
                              navigate('/inventory/purchase-orders/new')
                            }
                          className="mt-4 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                        >
                          <Plus size={17} />
                          Create Purchase Order
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <CalendarDays size={15} />
          Purchase order information is stored locally for this frontend demo.
        </div>
      </div>
    </div>
  )
}
