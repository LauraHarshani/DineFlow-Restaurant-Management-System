
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Banknote,
  FileText,
  History,
  Printer,
  Search,
  Plus,
  Minus,
  X,
  Users,
} from 'lucide-react'

import Button from '../../../components/common/Button'
import StatusBadge from '../../../components/common/StatusBadge'

import {
  calculateBill,
  getStatus,
  money,
  readBillingOrders,
  saveBillingOrders,
} from '../data/billingStore'

function Modal({ title, onClose, children, wide = false }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`max-h-[90vh] w-full overflow-y-auto rounded-xl bg-white shadow-xl ${
          wide ? 'max-w-3xl' : 'max-w-xl'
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

function SummaryRow({
  label,
  value,
  valueClass = '',
  strong = false,
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className={strong ? 'font-semibold' : 'text-muted'}>
        {label}
      </span>

      <span
        className={`${strong ? 'font-semibold' : 'font-medium'} ${valueClass}`}
      >
        {value}
      </span>
    </div>
  )
}

export default function BillingPaymentsPage() {
  const navigate = useNavigate()

  // Load orders from the shared billing store.
  const [orders, setOrders] = useState(() => readBillingOrders())

  const [selectedId, setSelectedId] = useState('ORD-2048')
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [notice, setNotice] = useState('')

  // Save changes whenever the order data changes.
  useEffect(() => {
    saveBillingOrders(orders)
  }, [orders])

  // Find the currently selected order.
  const selectedOrder =
    orders.find((order) => order.id === selectedId) ??
    orders[0] ??
    null

  // Calculate the current bill and payment status.
  const bill = selectedOrder
    ? calculateBill(selectedOrder)
    : null

  const status = selectedOrder
    ? getStatus(selectedOrder)
    : 'unpaid'

  // Search orders by order number, customer or table.
  const filteredOrders = orders.filter((order) => {
    const query = search.toLowerCase()

    return (
      order.id.toLowerCase().includes(query) ||
      order.customer.toLowerCase().includes(query) ||
      String(order.table ?? '').toLowerCase().includes(query)
    )
  })

  // Update the currently selected order.
  function updateSelectedOrder(changes) {
    if (!selectedOrder) return

    setOrders((current) =>
      current.map((order) =>
        order.id === selectedOrder.id
          ? { ...order, ...changes }
          : order
      )
    )
  }

  // Increase or decrease an item's quantity.
  function updateQuantity(itemId, change) {
    if (!selectedOrder || status === 'paid') return

    const updatedItems = selectedOrder.items.map((item) =>
      item.id === itemId
        ? {
            ...item,
            qty: Math.max(1, item.qty + change),
          }
        : item
    )

    const proposedOrder = {
      ...selectedOrder,
      items: updatedItems,
    }

    const proposedBill = calculateBill(proposedOrder)

    // Do not allow the bill to become lower than the amount already paid.
    if (
      proposedBill.total <
      Number(selectedOrder.paidAmount || 0) - 0.005
    ) {
      setNotice(
        'The new bill cannot be lower than the amount already paid.'
      )
      return
    }

    updateSelectedOrder({
      items: updatedItems,
    })

    setNotice('')
  }

  // Update discount, service charge or tax.
  function updateRate(field, value) {
    if (!selectedOrder || status === 'paid') return

    const rate = Math.min(
      100,
      Math.max(0, Number(value) || 0)
    )

    const proposedOrder = {
      ...selectedOrder,
      [field]: rate,
    }

    const proposedBill = calculateBill(proposedOrder)

    if (
      proposedBill.total <
      Number(selectedOrder.paidAmount || 0) - 0.005
    ) {
      setNotice(
        'The bill total cannot be lower than the amount already paid.'
      )
      return
    }

    updateSelectedOrder({
      [field]: rate,
    })

    setNotice('')
  }

  // Navigate to the dedicated Payment Entry page.
  function openPayment() {
    if (!selectedOrder || !bill) return

    if (bill.remaining <= 0.005) {
      setNotice('This order has already been fully paid.')
      return
    }

    navigate(`/billing/payment/${selectedOrder.id}`)
  }

  // Open the invoice management page.
  function openInvoices() {
  navigate('/billing/invoices')
}

  // Open the selected invoice and receipt details.
  function openInvoice() {
  if (!selectedOrder) return

  navigate(`/billing/invoices/${selectedOrder.id}`)
}

  // Select a different customer order.
  function chooseOrder(orderId) {
    setSelectedId(orderId)
    setNotice('')
    setModal(null)
  }

  return (
    <div className="min-h-screen bg-app-background">
      {/* Page header */}
      <header className="border-b border-divider bg-white">
        <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-4 px-5 py-4 lg:px-7">
          <div>
            <h1 className="text-main-heading font-semibold text-body-text">
              Billing &amp; Payments
            </h1>

            <p className="mt-1 text-label text-muted">
              Home <span className="mx-1">/</span>
              Sales &amp; Billing
              <span className="mx-1">/</span>
              <span className="font-medium text-primary">
                Billing &amp; Payments
              </span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              icon={<FileText />}
              onClick={openInvoices}
            >
              All Invoices
            </Button>

            <span className="rounded-md bg-primary px-3 py-2 text-xs font-semibold tracking-wider text-white">
              DINEFLOW
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1480px] px-4 py-6 lg:px-7">
        {/* Notifications */}
        {notice && (
          <div className="mb-4 flex items-center justify-between rounded-lg border border-primary/20 bg-primary-light px-4 py-3 text-sm text-primary-dark">
            <span>{notice}</span>

            <button
              type="button"
              onClick={() => setNotice('')}
              aria-label="Dismiss message"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {!selectedOrder || !bill ? (
          <div className="rounded-xl border border-divider bg-white p-10 text-center">
            <h2 className="text-lg font-semibold">
              No Customer Orders Found
            </h2>

            <p className="mt-2 text-sm text-muted">
              There are currently no orders available for billing.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[320px_minmax(0,1fr)]">
            {/* Customer order selection */}
            <section className="rounded-xl border border-divider bg-white p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-section-heading font-semibold">
                  Select Customer Order
                </h2>

                <span className="text-xs text-muted">
                  {filteredOrders.length} orders
                </span>
              </div>

              <div className="relative mb-4">
                <Search
                  size={17}
                  className="absolute left-3 top-3 text-muted"
                />

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search order, customer, table"
                  className="h-[42px] w-full rounded-md border border-input-border bg-white pl-10 pr-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-3">
                {filteredOrders.map((order) => {
                  const orderStatus = getStatus(order)
                  const active = selectedId === order.id

                  return (
                    <button
                      type="button"
                      key={order.id}
                      onClick={() => chooseOrder(order.id)}
                      className={`w-full rounded-lg border p-4 text-left transition-colors ${
                        active
                          ? 'border-primary bg-primary/5 ring-1 ring-primary'
                          : 'border-divider hover:border-primary/50 hover:bg-slate-50'
                      }`}
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-primary">
                          {order.id}
                        </span>

                        <StatusBadge status={orderStatus} />
                      </div>

                      <p className="text-sm font-medium text-body-text">
                        {order.customer}
                      </p>

                      <p className="mt-1 text-xs leading-5 text-muted">
                        {order.type}
                        {order.table !== '-'
                          ? ` · ${order.table}`
                          : ''}
                        {' · '}
                        {order.date}
                      </p>
                    </button>
                  )
                })}

                {filteredOrders.length === 0 && (
                  <p className="rounded-lg bg-slate-50 p-4 text-sm text-muted">
                    No matching orders found.
                  </p>
                )}
              </div>
            </section>

            {/* Selected order and billing details */}
            <section className="min-w-0 space-y-5">
              {/* Order information */}
              <div className="grid grid-cols-2 gap-4 rounded-xl border border-divider bg-white p-5 md:grid-cols-3 2xl:grid-cols-6">
                {[
                  ['Order #', selectedOrder.id],
                  ['Date & Time', selectedOrder.date],
                  ['Customer', selectedOrder.customer],
                  ['Contact', selectedOrder.contact],
                  [
                    'Order Type / Table',
                    `${selectedOrder.type} · ${selectedOrder.table}`,
                  ],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-xs font-medium text-muted">
                      {label}
                    </p>

                    <p className="mt-1 break-words text-sm font-medium text-body-text">
                      {value}
                    </p>
                  </div>
                ))}

                <div>
                  <p className="text-xs font-medium text-muted">
                    Payment Status
                  </p>

                  <div className="mt-2">
                    <StatusBadge status={status} />
                  </div>
                </div>
              </div>

              {/* Ordered items */}
              <div className="overflow-hidden rounded-xl border border-divider bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-divider px-5 py-4">
                  <h2 className="text-section-heading font-semibold">
                    Ordered Food &amp; Beverage Items
                  </h2>

                  <span className="text-xs text-muted">
                    Quantity adjustments permitted for unpaid/partial orders
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] text-sm">
                    <thead className="bg-table-header text-left">
                      <tr>
                        <th className="px-5 py-3 font-medium">Item</th>

                        <th className="px-4 py-3 text-right font-medium">
                          Unit Price
                        </th>

                        <th className="px-4 py-3 text-center font-medium">
                          Qty
                        </th>

                        <th className="px-5 py-3 text-right font-medium">
                          Line Total
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {selectedOrder.items.map((item) => (
                        <tr
                          key={item.id}
                          className="border-t border-divider"
                        >
                          <td className="px-5 py-4 font-medium">
                            {item.name}
                          </td>

                          <td className="px-4 py-4 text-right">
                            {money(item.unitPrice)}
                          </td>

                          <td className="px-4 py-4">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                type="button"
                                disabled={
                                  status === 'paid' || item.qty <= 1
                                }
                                onClick={() =>
                                  updateQuantity(item.id, -1)
                                }
                                className="rounded-md border border-input-border p-1.5 hover:bg-slate-50 disabled:opacity-40"
                                aria-label={`Decrease ${item.name} quantity`}
                              >
                                <Minus size={14} />
                              </button>

                              <span className="min-w-4 text-center">
                                {item.qty}
                              </span>

                              <button
                                type="button"
                                disabled={status === 'paid'}
                                onClick={() =>
                                  updateQuantity(item.id, 1)
                                }
                                className="rounded-md border border-input-border p-1.5 hover:bg-slate-50 disabled:opacity-40"
                                aria-label={`Increase ${item.name} quantity`}
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          </td>

                          <td className="px-5 py-4 text-right font-medium">
                            {money(item.unitPrice * item.qty)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Bill adjustments and summary */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <div className="rounded-xl border border-divider bg-white p-5">
                  <h2 className="mb-5 text-section-heading font-semibold">
                    Bill Adjustments &amp; Rates
                  </h2>

                  <div className="grid grid-cols-3 gap-3">
                    {[
                      ['Discount (%)', 'discountRate'],
                      ['Service Charge (%)', 'serviceRate'],
                      ['Tax / VAT (%)', 'taxRate'],
                    ].map(([label, field]) => (
                      <label key={field} className="min-w-0">
                        <span className="mb-2 block text-xs font-medium">
                          {label}
                        </span>

                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.5"
                          disabled={status === 'paid'}
                          value={selectedOrder[field]}
                          onChange={(event) =>
                            updateRate(field, event.target.value)
                          }
                          className="h-[42px] w-full rounded-md border border-input-border bg-white px-3 text-sm outline-none focus:border-primary disabled:bg-slate-100 disabled:opacity-60"
                        />
                      </label>
                    ))}
                  </div>

                  <div className="mt-5 border-t border-divider pt-4">
                    <div className="flex flex-col gap-2">
                      <Button
                        variant="secondary"
                        icon={<FileText />}
                        onClick={() =>
                          setNotice(
                            'Bill totals are automatically recalculated.'
                          )
                        }
                      >
                        Generate Bill
                      </Button>

                      <Button
                        variant="secondary"
                        icon={<History />}
                        onClick={() => setModal('history')}
                      >
                        View Payment History
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Bill summary */}
                <div className="rounded-xl border border-divider bg-white p-5">
                  <h2 className="mb-4 text-section-heading font-semibold">
                    Bill Summary
                  </h2>

                  <div className="space-y-3 text-sm">
                    <SummaryRow
                      label="Subtotal"
                      value={money(bill.subtotal)}
                    />

                    <SummaryRow
                      label="Discount"
                      value={`- ${money(bill.discount)}`}
                      valueClass="text-success"
                    />

                    <SummaryRow
                      label="Service Charge"
                      value={money(bill.serviceCharge)}
                    />

                    <SummaryRow
                      label="Tax (VAT)"
                      value={money(bill.tax)}
                    />

                    <div className="border-t border-divider pt-3">
                      <SummaryRow
                        label="Total Payable"
                        value={money(bill.total)}
                        strong
                      />
                    </div>

                    <SummaryRow
                      label="Amount Paid"
                      value={money(bill.paid)}
                      valueClass="text-success"
                    />

                    <SummaryRow
                      label="Remaining Balance"
                      value={money(bill.remaining)}
                      valueClass={
                        bill.remaining > 0
                          ? 'text-danger'
                          : 'text-success'
                      }
                      strong
                    />
                  </div>

                  <div className="mt-5 flex flex-col gap-2 border-t border-divider pt-4">
                    <Button
                      icon={<Banknote />}
                      onClick={openPayment}
                      disabled={bill.remaining <= 0.005}
                    >
                      Add Payment
                    </Button>

                    <Button
                        variant="secondary"
                        icon={<Users />}
                        onClick={() =>
                            navigate(`/billing/split/${selectedOrder.id}`)
                        }
                        disabled={!bill || bill.remaining <= 0.005}
                        >
                        Split Bill
                        </Button>

                    <Button
                      variant="secondary"
                      icon={<FileText />}
                      onClick={openInvoice}
                    >
                      View Invoice
                    </Button>

                    <Button
                      variant="secondary"
                      icon={<Printer />}
                      onClick={openInvoice}
                    >
                      View / Print Receipt
                    </Button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Payment history modal */}
      {modal === 'history' && selectedOrder && (
        <Modal
          title="Payment History"
          onClose={() => setModal(null)}
          wide
        >
          {selectedOrder.payments?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[550px] text-sm">
                <thead className="bg-table-header text-left">
                  <tr>
                    <th className="p-3 font-medium">
                      Transaction ID
                    </th>

                    <th className="p-3 font-medium">Date</th>

                    <th className="p-3 font-medium">
                      Payment Method
                    </th>

                    <th className="p-3 text-right font-medium">
                      Amount
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {selectedOrder.payments.map((payment) => (
                    <tr
                      key={payment.id}
                      className="border-t border-divider"
                    >
                      <td className="p-3 font-medium">
                        {payment.id}
                      </td>

                      <td className="p-3">
                        {payment.date}
                      </td>

                      <td className="p-3">
                        {payment.method}
                      </td>

                      <td className="p-3 text-right font-semibold text-success">
                        {money(payment.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-lg bg-slate-50 p-6 text-center">
              <History
                size={28}
                className="mx-auto mb-3 text-muted"
              />

              <p className="text-sm font-medium">
                No Payments Recorded
              </p>

              <p className="mt-1 text-xs text-muted">
                Payment transactions for this order will appear here.
              </p>
            </div>
          )}

          <div className="mt-5 flex justify-end">
            <Button
              variant="secondary"
              onClick={() => setModal(null)}
            >
              Close
            </Button>
          </div>
        </Modal>
      )}
    </div>
  )
}
