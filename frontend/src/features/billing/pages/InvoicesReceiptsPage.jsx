
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  FileText,
  Receipt,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
} from 'lucide-react'

import Button from '../../../components/common/Button'
import StatusBadge from '../../../components/common/StatusBadge'

import {
  readBillingOrders,
  calculateBill,
  getStatus,
  money,
} from '../data/billingStore'

// Number of records displayed on one page.
const PAGE_SIZE = 6

// Format dates consistently for the invoice table.
function formatDate(value) {
  if (!value) return '-'

  // Existing demo records may contain a date and time.
  if (value.includes(',')) {
    return value.split(',')[0]
  }

  // New payment records use YYYY-MM-DD.
  const datePart = value.slice(0, 10)

  if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
    const [year, month, day] = datePart.split('-').map(Number)

    return new Date(year, month - 1, day).toLocaleDateString(
      'en-GB',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }
    )
  }

  return value
}

function formatReceiptNumber(transactionId) {
  return `RCP-${String(transactionId).replace('TXN-', '')}`
}

function EmptyRecords({ title, description }) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
      <div className="mb-3 flex size-14 items-center justify-center rounded-full bg-slate-100 text-muted">
        <FileText size={26} />
      </div>

      <h3 className="text-base font-semibold text-body-text">
        {title}
      </h3>

      <p className="mt-1 max-w-md text-sm text-muted">
        {description}
      </p>
    </div>
  )
}

export default function InvoicesReceiptsPage() {
  const navigate = useNavigate()

  // Read all shared billing records.
  const [orders] = useState(() => readBillingOrders())

  // Page controls.
  const [activeTab, setActiveTab] = useState('invoices')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)

  // Convert every saved payment into a receipt record.
  const receipts = useMemo(() => {
    return orders.flatMap((order) =>
      (order.payments || []).map((payment) => ({
        ...payment,
        orderId: order.id,
        invoiceNo: order.invoiceNo,
        customer: order.customer,
        receiptNo: formatReceiptNumber(payment.id),
      }))
    )
  }, [orders])

  // Filter invoice records.
  const filteredInvoices = useMemo(() => {
    const query = search.trim().toLowerCase()

    return orders.filter((order) => {
      const matchesSearch =
        order.invoiceNo.toLowerCase().includes(query) ||
        order.id.toLowerCase().includes(query) ||
        order.customer.toLowerCase().includes(query)

      const status = getStatus(order)

      const matchesStatus =
        statusFilter === 'all' || status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [orders, search, statusFilter])

  // Filter receipt records.
  const filteredReceipts = useMemo(() => {
    const query = search.trim().toLowerCase()

    return receipts.filter((receipt) => {
      return (
        receipt.receiptNo.toLowerCase().includes(query) ||
        receipt.id.toLowerCase().includes(query) ||
        receipt.invoiceNo.toLowerCase().includes(query) ||
        receipt.orderId.toLowerCase().includes(query) ||
        receipt.customer.toLowerCase().includes(query) ||
        receipt.method.toLowerCase().includes(query)
      )
    })
  }, [receipts, search])

  const isInvoiceTab = activeTab === 'invoices'

  const activeRecords = isInvoiceTab
    ? filteredInvoices
    : filteredReceipts

  const totalRecords = activeRecords.length

  const totalPages = Math.max(
    1,
    Math.ceil(totalRecords / PAGE_SIZE)
  )

  const safePage = Math.min(currentPage, totalPages)

  const startIndex = (safePage - 1) * PAGE_SIZE
  const endIndex = Math.min(
    startIndex + PAGE_SIZE,
    totalRecords
  )

  const visibleRecords = activeRecords.slice(
    startIndex,
    endIndex
  )

  // Change tabs and reset pagination.
  function changeTab(tab) {
    setActiveTab(tab)
    setSearch('')
    setStatusFilter('all')
    setCurrentPage(1)
  }

  function updateSearch(value) {
    setSearch(value)
    setCurrentPage(1)
  }

  function updateStatus(value) {
    setStatusFilter(value)
    setCurrentPage(1)
  }

  function previousPage() {
    setCurrentPage((page) => Math.max(page - 1, 1))
  }

  function nextPage() {
    setCurrentPage((page) => Math.min(page + 1, totalPages))
  }

  // Open a selected invoice.
  function openInvoice(orderId) {
  navigate(`/billing/invoices/${orderId}`)
}

  // Open a receipt belonging to a particular payment.
  function openReceipt(receipt) {
  navigate(
    `/billing/invoices/${receipt.orderId}?receipt=${encodeURIComponent(
      receipt.id
    )}`
  )
}

  return (
    <div className="min-h-screen bg-app-background">

      {/* Page header */}
      <header className="border-b border-divider bg-white">
        <div className="mx-auto flex max-w-[1480px] items-center justify-between gap-4 px-5 py-4 lg:px-7">

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/billing')}
              aria-label="Back to billing"
              className="rounded-md border border-divider p-2 text-body-text hover:bg-slate-50"
            >
              <ArrowLeft size={19} />
            </button>

            <div>
              <h1 className="text-main-heading font-semibold text-body-text">
                Invoices &amp; Receipts
              </h1>

              <p className="mt-1 text-label text-muted">
                Home / Sales &amp; Billing /
                <span className="ml-1 font-medium text-primary">
                  Invoices &amp; Receipts
                </span>
              </p>
            </div>
          </div>

          <span className="rounded-md bg-primary px-3 py-2 text-xs font-semibold tracking-wider text-white">
            DINEFLOW
          </span>

        </div>
      </header>

      <main className="mx-auto max-w-[1480px] p-5 lg:p-7">

        {/* Tabs, search and filters */}
        <section className="mb-5 flex flex-col gap-4 border-b border-divider pb-4 lg:flex-row lg:items-center lg:justify-between">

          {/* Tabs */}
          <div className="flex flex-wrap gap-2">

            <button
              type="button"
              onClick={() => changeTab('invoices')}
              aria-pressed={isInvoiceTab}
              className={`flex h-10 items-center gap-2 rounded-md border px-4 text-sm font-medium transition-colors ${
                isInvoiceTab
                  ? 'border-primary bg-primary text-white'
                  : 'border-input-border bg-white text-body-text hover:bg-slate-50'
              }`}
            >
              <FileText size={17} />
              Invoices ({orders.length})
            </button>

            <button
              type="button"
              onClick={() => changeTab('receipts')}
              aria-pressed={!isInvoiceTab}
              className={`flex h-10 items-center gap-2 rounded-md border px-4 text-sm font-medium transition-colors ${
                !isInvoiceTab
                  ? 'border-primary bg-primary text-white'
                  : 'border-input-border bg-white text-body-text hover:bg-slate-50'
              }`}
            >
              <Receipt size={17} />
              Receipts ({receipts.length})
            </button>

          </div>

          {/* Search and status filter */}
          <div className="flex flex-col gap-3 sm:flex-row">

            <div className="relative min-w-0 sm:w-[280px]">
              <Search
                size={17}
                className="absolute left-3 top-3 text-muted"
              />

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  updateSearch(event.target.value)
                }
                placeholder={
                  isInvoiceTab
                    ? 'Search invoice #, order, customer...'
                    : 'Search receipt, order, customer...'
                }
                className="h-[42px] w-full rounded-md border border-input-border bg-white pl-10 pr-3 text-sm outline-none placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/10"
              />
            </div>

            {isInvoiceTab && (
              <select
                value={statusFilter}
                onChange={(event) =>
                  updateStatus(event.target.value)
                }
                aria-label="Filter invoices by payment status"
                className="h-[42px] min-w-[150px] rounded-md border border-input-border bg-white px-3 text-sm text-body-text outline-none focus:border-primary"
              >
                <option value="all">All Statuses</option>
                <option value="paid">Paid</option>
                <option value="partial">Partial</option>
                <option value="unpaid">Unpaid</option>
              </select>
            )}

          </div>
        </section>

        {/* Records table */}
        <section className="overflow-hidden rounded-xl border border-divider bg-white">

          {isInvoiceTab ? (
            /* INVOICE TABLE */
            <div className="overflow-x-auto">

              {visibleRecords.length > 0 ? (
                <table className="w-full min-w-[1150px] border-collapse text-sm">

                  <thead className="bg-table-header text-left">
                    <tr>
                      <th className="px-4 py-4 font-medium">
                        Invoice #
                      </th>

                      <th className="px-4 py-4 font-medium">
                        Order #
                      </th>

                      <th className="px-4 py-4 font-medium">
                        Customer
                      </th>

                      <th className="px-4 py-4 font-medium">
                        Date
                      </th>

                      <th className="px-4 py-4 text-right font-medium">
                        Subtotal
                      </th>

                      <th className="px-4 py-4 text-right font-medium">
                        Discount / Tax / Srv
                      </th>

                      <th className="px-4 py-4 text-right font-medium">
                        Grand Total
                      </th>

                      <th className="px-4 py-4 text-right font-medium">
                        Paid / Due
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
                    {visibleRecords.map((order) => {
                      const bill = calculateBill(order)
                      const status = getStatus(order)

                      return (
                        <tr
                          key={order.id}
                          className="border-t border-divider transition-colors hover:bg-slate-50"
                        >
                          {/* Invoice number */}
                          <td className="px-4 py-4">
                            <span className="font-medium text-primary">
                              {order.invoiceNo}
                            </span>
                          </td>

                          {/* Order number */}
                          <td className="px-4 py-4 font-medium">
                            {order.id}
                          </td>

                          {/* Customer */}
                          <td className="px-4 py-4">
                            <span className="font-medium text-body-text">
                              {order.customer}
                            </span>
                          </td>

                          {/* Date */}
                          <td className="px-4 py-4 whitespace-nowrap text-muted">
                            {formatDate(order.date)}
                          </td>

                          {/* Subtotal */}
                          <td className="px-4 py-4 text-right whitespace-nowrap">
                            {money(bill.subtotal)}
                          </td>

                          {/* Discount / Tax / Service */}
                          <td className="px-4 py-4 text-right">
                            <div className="space-y-1 text-xs whitespace-nowrap">

                              <p className="text-danger">
                                - {money(bill.discount)}
                              </p>

                              <p className="text-muted">
                                + {money(bill.tax)}
                              </p>

                              <p className="text-muted">
                                + {money(bill.serviceCharge)}
                              </p>

                            </div>
                          </td>

                          {/* Grand total */}
                          <td className="px-4 py-4 text-right whitespace-nowrap">
                            <span className="font-semibold">
                              {money(bill.total)}
                            </span>
                          </td>

                          {/* Paid / Due */}
                          <td className="px-4 py-4 text-right whitespace-nowrap">
                            <div className="space-y-1">

                              <p className="font-medium text-success">
                                {money(bill.paid)}
                              </p>

                              <p
                                className={`text-xs font-medium ${
                                  bill.remaining > 0
                                    ? 'text-danger'
                                    : 'text-muted'
                                }`}
                              >
                                {money(bill.remaining)}
                              </p>

                            </div>
                          </td>

                          {/* Payment status */}
                          <td className="px-4 py-4">
                            <StatusBadge status={status} />
                          </td>

                          {/* Action */}
                          <td className="px-4 py-4 text-center">
                            <button
                              type="button"
                              onClick={() => openInvoice(order.id)}
                              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                            >
                              View Invoice
                              <ArrowRight size={14} />
                            </button>
                          </td>

                        </tr>
                      )
                    })}
                  </tbody>

                </table>
              ) : (
                <EmptyRecords
                  title="No Invoices Found"
                  description="No invoices match your search or selected payment status. Try changing your filters."
                />
              )}

            </div>
          ) : (
            /* RECEIPT TABLE */
            <div className="overflow-x-auto">

              {visibleRecords.length > 0 ? (
                <table className="w-full min-w-[950px] border-collapse text-sm">

                  <thead className="bg-table-header text-left">
                    <tr>
                      <th className="px-4 py-4 font-medium">
                        Receipt #
                      </th>

                      <th className="px-4 py-4 font-medium">
                        Invoice #
                      </th>

                      <th className="px-4 py-4 font-medium">
                        Order #
                      </th>

                      <th className="px-4 py-4 font-medium">
                        Customer
                      </th>

                      <th className="px-4 py-4 font-medium">
                        Date
                      </th>

                      <th className="px-4 py-4 font-medium">
                        Payment Method
                      </th>

                      <th className="px-4 py-4 text-right font-medium">
                        Amount
                      </th>

                      <th className="px-4 py-4 text-center font-medium">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {visibleRecords.map((receipt) => (
                      <tr
                        key={receipt.id}
                        className="border-t border-divider transition-colors hover:bg-slate-50"
                      >
                        <td className="px-4 py-4 font-medium text-primary">
                          {receipt.receiptNo}
                        </td>

                        <td className="px-4 py-4">
                          {receipt.invoiceNo}
                        </td>

                        <td className="px-4 py-4">
                          {receipt.orderId}
                        </td>

                        <td className="px-4 py-4 font-medium">
                          {receipt.customer}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap text-muted">
                          {formatDate(receipt.date)}
                        </td>

                        <td className="px-4 py-4">
                          {receipt.method}
                        </td>

                        <td className="px-4 py-4 text-right font-semibold text-success whitespace-nowrap">
                          {money(receipt.amount)}
                        </td>

                        <td className="px-4 py-4 text-center">
                          <button
                            type="button"
                            onClick={() => openReceipt(receipt)}
                            className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                          >
                            View Receipt
                            <ArrowRight size={14} />
                          </button>
                        </td>

                      </tr>
                    ))}
                  </tbody>

                </table>
              ) : (
                <EmptyRecords
                  title="No Receipts Found"
                  description="No payment receipts match your search. Receipts are created when payments are recorded."
                />
              )}

            </div>
          )}

          {/* Pagination */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-divider px-4 py-4">

            <p className="text-sm text-muted">
              Showing{' '}
              {totalRecords === 0 ? 0 : startIndex + 1}
              {'–'}
              {endIndex}
              {' '}of {totalRecords}{' '}
              {isInvoiceTab ? 'invoices' : 'receipts'}
            </p>

            <div className="flex items-center gap-2">

              <button
                type="button"
                onClick={previousPage}
                disabled={safePage <= 1}
                className="inline-flex h-9 items-center gap-1 rounded-md border border-divider bg-white px-3 text-sm text-body-text hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <span className="px-2 text-xs text-muted">
                Page {safePage} of {totalPages}
              </span>

              <button
                type="button"
                onClick={nextPage}
                disabled={safePage >= totalPages}
                className="inline-flex h-9 items-center gap-1 rounded-md border border-divider bg-white px-3 text-sm text-body-text hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={16} />
              </button>

            </div>
          </div>

        </section>

        {/* Footer navigation */}
        <div className="mt-5 flex justify-end">
          <Button
            variant="secondary"
            onClick={() => navigate('/billing')}
          >
            Back to Billing
          </Button>
        </div>

      </main>
    </div>
  )
}
