
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Banknote,
  CreditCard,
  Smartphone,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

import Button from '../../../components/common/Button'

import {
  readBillingOrders,
  saveBillingOrders,
  calculateBill,
  money,
} from '../data/billingStore'

const inputClass =
  'h-[42px] w-full rounded-md border border-input-border bg-white px-3 text-sm text-body-text outline-none focus:border-primary focus:ring-2 focus:ring-primary/10'

const paymentMethods = [
  {
    value: 'Cash',
    label: 'Cash',
    description: 'Receive cash from the customer',
    icon: Banknote,
  },
  {
    value: 'Card (Simulated)',
    label: 'Card',
    description: 'Simulated card transaction',
    icon: CreditCard,
  },
  {
    value: 'Digital Payment',
    label: 'Digital Payment',
    description: 'Simulated digital transaction',
    icon: Smartphone,
  },
]

export default function PaymentEntryPage() {
  const navigate = useNavigate()
  const { orderId } = useParams()

  // Retrieve the latest shared billing data.
  const orders = readBillingOrders()

  const order = orders.find(
    (item) => item.id === orderId
  )

  const bill = order ? calculateBill(order) : null

  const [form, setForm] = useState({
    amount: bill ? bill.remaining.toFixed(2) : '',
    date: new Date().toISOString().slice(0, 10),
    method: 'Cash',
    cashReceived: bill ? bill.remaining.toFixed(2) : '',
    reference: '',
  })

  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function updateForm(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))

    setError('')
  }

  const paymentAmount = Number(form.amount || 0)
  const cashReceived = Number(form.cashReceived || 0)

  const change =
    form.method === 'Cash'
      ? Math.max(cashReceived - paymentAmount, 0)
      : 0

  const remainingAfterPayment = bill
    ? Math.max(bill.remaining - paymentAmount, 0)
    : 0

  // Handle missing orders.
  if (!order || !bill) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-app-background p-5">
        <div className="w-full max-w-md rounded-xl border border-divider bg-white p-8 text-center">
          <AlertCircle
            size={40}
            className="mx-auto mb-4 text-danger"
          />

          <h1 className="text-xl font-semibold">
            Order Not Found
          </h1>

          <p className="mt-2 text-sm text-muted">
            The selected order could not be found. Please return to Billing
            and select an available order.
          </p>

          <Button
            className="mt-5"
            onClick={() => navigate('/billing')}
          >
            Back to Billing
          </Button>
        </div>
      </div>
    )
  }

  // Prevent another payment after the order is fully paid.
  if (bill.remaining <= 0.005) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-app-background p-5">
        <div className="w-full max-w-md rounded-xl border border-divider bg-white p-8 text-center">
          <CheckCircle2
            size={42}
            className="mx-auto mb-4 text-success"
          />

          <h1 className="text-xl font-semibold">
            Bill Already Paid
          </h1>

          <p className="mt-2 text-sm text-muted">
            This order has no outstanding balance.
          </p>

          <Button
            className="mt-5"
            onClick={() => navigate(`/billing/invoices/${order.id}`)}
          >
            View Invoice
          </Button>
        </div>
      </div>
    )
  }

  // Validate and save the payment.
  function confirmPayment(event) {
    event.preventDefault()

    if (submitting) return

    const amount = Math.round(Number(form.amount) * 100) / 100
    const received = Math.round(Number(form.cashReceived) * 100) / 100

    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Please enter a valid payment amount.')
      return
    }

    if (amount > bill.remaining + 0.005) {
      setError('Payment cannot exceed the outstanding balance.')
      return
    }

    if (form.method === 'Cash') {
      if (!Number.isFinite(received) || received < amount) {
        setError(
          'Cash received must be equal to or greater than the payment amount.'
        )
        return
      }
    }

    if (!form.date) {
      setError('Please select a payment date.')
      return
    }

    setSubmitting(true)

    try {
      const transactionId = `TXN-${Date.now()}`

      const transaction = {
        id: transactionId,
        amount,
        method: form.method,
        date: form.date,
        reference: form.reference.trim() || transactionId,

        ...(form.method === 'Cash'
          ? {
              cashReceived: received,
              change: Math.max(received - amount, 0),
            }
          : {}),
      }

      const paidAfter = Math.min(
        bill.total,
        bill.paid + amount
      )

      // Update the selected order without removing previous payments.
      const updatedOrder = {
        ...order,
        paidAmount: paidAfter,
        payments: [
          ...(order.payments || []),
          transaction,
        ],
      }

      const updatedOrders = orders.map((item) =>
        item.id === order.id ? updatedOrder : item
      )

      // Save shared billing data before navigating.
      saveBillingOrders(updatedOrders)

      navigate(
        `/billing/payment-result/${order.id}/${transactionId}`
      )
    } catch (err) {
      console.error('Payment saving error:', err)

      setError(
        'Unable to save the payment. Please try again.'
      )

      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-app-background">

      {/* Page header */}
      <header className="border-b border-divider bg-white">
        <div className="mx-auto flex max-w-[1100px] items-center justify-between gap-4 px-5 py-4 lg:px-7">

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/billing')}
              className="rounded-md border border-divider p-2 hover:bg-slate-50"
              aria-label="Back to billing"
            >
              <ArrowLeft size={20} />
            </button>

            <div>
              <h1 className="text-main-heading font-semibold">
                Payment Entry
              </h1>

              <p className="text-label text-muted">
                Home / Billing / Payment Entry
              </p>
            </div>
          </div>

          <span className="rounded-md bg-primary px-3 py-2 text-xs font-semibold tracking-wider text-white">
            DINEFLOW
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[1100px] space-y-5 p-5 lg:p-7">

        {/* Order information */}
        <section className="grid grid-cols-2 gap-5 rounded-xl border border-divider bg-white p-5 md:grid-cols-4">

          <div>
            <p className="text-xs text-muted">Order Number</p>
            <p className="mt-2 text-sm font-semibold text-primary">
              {order.id}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted">Customer</p>
            <p className="mt-2 text-sm font-semibold">
              {order.customer}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted">Original Bill</p>
            <p className="mt-2 text-lg font-semibold">
              {money(bill.total)}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted">
              Outstanding Balance
            </p>
            <p className="mt-2 text-lg font-semibold text-danger">
              {money(bill.remaining)}
            </p>
          </div>

        </section>

        {/* Previous payment information */}
        <section className="rounded-xl border border-divider bg-white p-5">

          <h2 className="mb-4 text-section-heading font-semibold">
            Payment Summary
          </h2>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">

            <div>
              <p className="text-xs text-muted">Subtotal</p>
              <p className="mt-1 text-sm font-medium">
                {money(bill.subtotal)}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">Discount</p>
              <p className="mt-1 text-sm font-medium">
                {money(bill.discount)}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">Service Charge</p>
              <p className="mt-1 text-sm font-medium">
                {money(bill.serviceCharge)}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">Tax / VAT</p>
              <p className="mt-1 text-sm font-medium">
                {money(bill.tax)}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">Previously Paid</p>
              <p className="mt-1 text-sm font-semibold text-success">
                {money(bill.paid)}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">Remaining Balance</p>
              <p className="mt-1 text-sm font-semibold text-danger">
                {money(bill.remaining)}
              </p>
            </div>

          </div>
        </section>

        {/* Payment entry form */}
        <section className="rounded-xl border border-divider bg-white p-5 md:p-7">

          <div className="mb-6">
            <h2 className="text-section-heading font-semibold">
              Enter Payment Details
            </h2>

            <p className="mt-1 text-sm text-muted">
              Enter the payment amount and select the customer's payment method.
            </p>
          </div>

          <form
            onSubmit={confirmPayment}
            className="space-y-6"
          >

            {/* Amount and date */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              <label>
                <span className="mb-2 block text-label font-medium">
                  Payment Amount (LKR)
                </span>

                <input
                  type="number"
                  min="0.01"
                  max={bill.remaining}
                  step="0.01"
                  required
                  value={form.amount}
                  onChange={(event) =>
                    updateForm('amount', event.target.value)
                  }
                  className={inputClass}
                  placeholder="Enter amount"
                />

                <span className="mt-1 block text-xs text-muted">
                  Maximum payment: {money(bill.remaining)}
                </span>
              </label>

              <label>
                <span className="mb-2 block text-label font-medium">
                  Payment Date
                </span>

                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(event) =>
                    updateForm('date', event.target.value)
                  }
                  className={inputClass}
                />
              </label>

            </div>

            {/* Payment methods */}
            <div>
              <p className="mb-3 text-label font-medium">
                Select Payment Method
              </p>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">

                {paymentMethods.map((method) => {
                  const Icon = method.icon
                  const selected = form.method === method.value

                  return (
                    <button
                      key={method.value}
                      type="button"
                      onClick={() =>
                        updateForm('method', method.value)
                      }
                      className={`flex flex-col items-center justify-center rounded-lg border p-5 text-center transition-colors ${
                        selected
                          ? 'border-primary bg-primary/5 ring-1 ring-primary'
                          : 'border-divider bg-white hover:border-primary/50 hover:bg-slate-50'
                      }`}
                    >
                      <Icon
                        size={25}
                        className={
                          selected ? 'text-primary' : 'text-muted'
                        }
                      />

                      <span className="mt-2 text-sm font-semibold">
                        {method.label}
                      </span>

                      <span className="mt-1 text-xs text-muted">
                        {method.description}
                      </span>
                    </button>
                  )
                })}

              </div>
            </div>

            {/* Cash calculation */}
            {form.method === 'Cash' && (
              <div className="grid grid-cols-1 gap-5 rounded-lg border border-divider bg-slate-50 p-4 md:grid-cols-3">

                <label>
                  <span className="mb-2 block text-label font-medium">
                    Cash Received (LKR)
                  </span>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.cashReceived}
                    onChange={(event) =>
                      updateForm('cashReceived', event.target.value)
                    }
                    className={inputClass}
                    placeholder="Enter cash received"
                  />
                </label>

                <div className="self-center">
                  <p className="text-xs text-muted">
                    Change Due
                  </p>

                  <p className="mt-2 text-xl font-semibold text-success">
                    {money(change)}
                  </p>
                </div>

                <div className="self-center">
                  <p className="text-xs text-muted">
                    Balance After Payment
                  </p>

                  <p className="mt-2 text-xl font-semibold">
                    {money(remainingAfterPayment)}
                  </p>
                </div>

              </div>
            )}

            {/* Card and digital payment information */}
            {form.method !== 'Cash' && (
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">

                <p className="text-sm font-medium text-blue-900">
                  {form.method}
                </p>

                <p className="mt-1 text-sm text-blue-800">
                  This payment method is simulated for the frontend prototype.
                  No actual card or digital transaction will be processed.
                </p>

                <p className="mt-3 text-sm font-semibold text-blue-900">
                  Remaining balance after payment:{' '}
                  {money(remainingAfterPayment)}
                </p>

              </div>
            )}

            {/* Transaction reference */}
            <label className="block">
              <span className="mb-2 block text-label font-medium">
                Transaction Reference
              </span>

              <input
                type="text"
                value={form.reference}
                onChange={(event) =>
                  updateForm('reference', event.target.value)
                }
                className={inputClass}
                placeholder="Enter transaction reference (optional)"
              />
            </label>

            {/* Validation error */}
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-danger"
              >
                <AlertCircle size={17} />
                {error}
              </div>
            )}

            {/* Form buttons */}
            <div className="flex flex-wrap justify-end gap-3 border-t border-divider pt-5">

              <Button
                type="button"
                variant="secondary"
                disabled={submitting}
                onClick={() => navigate('/billing')}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                icon={<CheckCircle2 />}
                loading={submitting}
                loadingText="Saving Payment..."
              >
                Confirm Payment
              </Button>

            </div>

          </form>
        </section>
      </main>
    </div>
  )
}
