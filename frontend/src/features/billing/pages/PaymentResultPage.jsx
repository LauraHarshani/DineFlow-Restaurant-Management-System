
import { useNavigate, useParams } from 'react-router-dom'
import {
  CheckCircle2,
  FileText,
  Printer,
  ArrowLeft,
  Banknote,
  Clock,
} from 'lucide-react'

import Button from '../../../components/common/Button'
import StatusBadge from '../../../components/common/StatusBadge'

import {
  readBillingOrders,
  calculateBill,
  getStatus,
  money,
} from '../data/billingStore'

function SummaryRow({ label, value, valueClass = '', strong = false }) {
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

export default function PaymentResultPage() {
  const navigate = useNavigate()
  const { orderId, transactionId } = useParams()

  // Retrieve the latest saved billing data.
  const orders = readBillingOrders()

  const order = orders.find(
    (item) => item.id === orderId
  )

  // Find the particular payment transaction.
  const transaction = order?.payments?.find(
    (payment) => payment.id === transactionId
  )

  // Calculate the current bill.
  const bill = order ? calculateBill(order) : null

  // Handle missing transaction or order.
  if (!order || !transaction || !bill) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-app-background p-5">
        <div className="w-full max-w-md rounded-xl border border-divider bg-white p-8 text-center">

          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-red-50 text-danger">
            <Clock size={30} />
          </div>

          <h1 className="mt-4 text-xl font-semibold">
            Payment Record Not Found
          </h1>

          <p className="mt-2 text-sm text-muted">
            We could not find the requested payment transaction.
            Please return to Billing and check the order.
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

  const status = getStatus(order)

  const remainingBalance = bill.remaining

  const isFullyPaid = remainingBalance <= 0.005

  // Calculate the payment total up to this transaction.
  const transactionIndex = order.payments.findIndex(
    (payment) => payment.id === transactionId
  )

  const totalPaidAtTransaction = order.payments
    .slice(0, transactionIndex + 1)
    .reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    )

  const balanceAtTransaction = Math.max(
    bill.total - totalPaidAtTransaction,
    0
  )

  const receiptNumber = `RCP-${transaction.id.replace('TXN-', '')}`

  function printPaymentResult() {
    window.print()
  }

  return (
    <>
      {/* Print styling */}
      <style>
        {`
          @media print {
            body * {
              visibility: hidden !important;
            }

            .payment-result-print,
            .payment-result-print * {
              visibility: visible !important;
            }

            .payment-result-print {
              position: absolute !important;
              left: 0 !important;
              top: 0 !important;
              width: 100% !important;
              padding: 30px !important;
              background: white !important;
            }

            .no-print {
              display: none !important;
            }
          }
        `}
      </style>

      <div className="min-h-screen bg-app-background">

        {/* Header */}
        <header className="border-b border-divider bg-white no-print">
          <div className="mx-auto flex max-w-[900px] items-center justify-between gap-4 px-5 py-4">

            <div className="flex items-center gap-3">

              <button
                type="button"
                onClick={() => navigate('/billing')}
                aria-label="Back to billing"
                className="rounded-md border border-divider p-2 hover:bg-slate-50"
              >
                <ArrowLeft size={20} />
              </button>

              <div>
                <h1 className="text-main-heading font-semibold">
                  Payment Result
                </h1>

                <p className="text-label text-muted">
                  Home / Billing / Payment Result
                </p>
              </div>

            </div>

            <span className="rounded-md bg-primary px-3 py-2 text-xs font-semibold tracking-wider text-white">
              DINEFLOW
            </span>

          </div>
        </header>

        <main className="mx-auto max-w-[900px] p-5 lg:p-7">

          <div className="payment-result-print rounded-xl border border-divider bg-white p-5 md:p-8">

            {/* Result status */}
            <div className="border-b border-divider pb-6 text-center">

              <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-green-100 text-success">
                <CheckCircle2 size={38} />
              </div>

              <h2 className="mt-4 text-2xl font-semibold text-body-text">
                Payment Recorded Successfully!
              </h2>

              <p className="mt-2 text-sm text-muted">
                The payment has been saved successfully in the DineFlow
                frontend prototype.
              </p>

              <div className="mt-4 flex justify-center">
                <StatusBadge
                  status={status}
                  showDot
                />
              </div>

              <p className="mt-5 text-xs font-medium uppercase tracking-wide text-muted">
                Payment Amount
              </p>

              <p className="mt-1 text-3xl font-bold text-success">
                {money(transaction.amount)}
              </p>

            </div>

            {/* Transaction details */}
            <section className="border-b border-divider py-6">

              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-section-heading font-semibold">
                  Transaction Details
                </h3>

                <span className="text-xs text-muted">
                  {receiptNumber}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                <div>
                  <p className="text-xs text-muted">
                    Transaction ID
                  </p>

                  <p className="mt-1 break-all text-sm font-semibold">
                    {transaction.id}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted">
                    Order Number
                  </p>

                  <p className="mt-1 text-sm font-semibold">
                    {order.id}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted">
                    Invoice Number
                  </p>

                  <p className="mt-1 text-sm font-semibold">
                    {order.invoiceNo}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted">
                    Customer
                  </p>

                  <p className="mt-1 text-sm font-semibold">
                    {order.customer}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted">
                    Payment Date
                  </p>

                  <p className="mt-1 text-sm font-semibold">
                    {transaction.date}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted">
                    Payment Method
                  </p>

                  <p className="mt-1 text-sm font-semibold">
                    {transaction.method}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted">
                    Transaction Reference
                  </p>

                  <p className="mt-1 break-all text-sm font-semibold">
                    {transaction.reference || transaction.id}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted">
                    Order Type
                  </p>

                  <p className="mt-1 text-sm font-semibold">
                    {order.type} · {order.table}
                  </p>
                </div>

              </div>

            </section>

            {/* Cash details */}
            {transaction.method === 'Cash' && (
              <section className="border-b border-divider py-6">

                <div className="mb-4 flex items-center gap-2">
                  <Banknote size={19} className="text-primary" />

                  <h3 className="text-section-heading font-semibold">
                    Cash Payment Details
                  </h3>
                </div>

                <div className="space-y-3 rounded-lg bg-slate-50 p-4">

                  <SummaryRow
                    label="Payment Amount"
                    value={money(transaction.amount)}
                  />

                  <SummaryRow
                    label="Cash Received"
                    value={money(
                      transaction.cashReceived ?? transaction.amount
                    )}
                  />

                  <SummaryRow
                    label="Change Given"
                    value={money(transaction.change || 0)}
                    valueClass="text-success"
                    strong
                  />

                </div>

              </section>
            )}

            {/* Bill summary */}
            <section className="py-6">

              <h3 className="mb-4 text-section-heading font-semibold">
                Updated Bill Summary
              </h3>

              <div className="space-y-4 rounded-lg bg-slate-50 p-5">

                <SummaryRow
                  label="Original Bill Amount"
                  value={money(bill.total)}
                />

                <SummaryRow
                  label="Previous Payments"
                  value={money(
                    Math.max(bill.paid - transaction.amount, 0)
                  )}
                />

                <SummaryRow
                  label="This Payment"
                  value={money(transaction.amount)}
                  valueClass="text-success"
                />

                <div className="border-t border-divider pt-4">

                  <SummaryRow
                    label="Total Amount Paid"
                    value={money(bill.paid)}
                    valueClass="text-success"
                    strong
                  />

                  <div className="mt-4">
                    <SummaryRow
                      label="Outstanding Balance"
                      value={money(balanceAtTransaction)}
                      valueClass={
                        balanceAtTransaction > 0
                          ? 'text-danger'
                          : 'text-success'
                      }
                      strong
                    />
                  </div>

                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-divider pt-4">

                  <span className="font-semibold">
                    Final Payment Status
                  </span>

                  <StatusBadge status={status} />

                </div>

              </div>

            </section>

            {/* Result message */}
            <div
              className={`rounded-lg p-4 text-center text-sm ${
                isFullyPaid
                  ? 'bg-green-50 text-green-800'
                  : 'bg-amber-50 text-amber-800'
              }`}
            >

              {isFullyPaid ? (
                <>
                  <CheckCircle2
                    size={20}
                    className="mx-auto mb-2"
                  />

                  <p className="font-semibold">
                    This bill is fully paid.
                  </p>

                  <p className="mt-1">
                    No outstanding balance remains for this order.
                  </p>
                </>
              ) : (
                <>
                  <Clock
                    size={20}
                    className="mx-auto mb-2"
                  />

                  <p className="font-semibold">
                    Partial Payment Recorded.
                  </p>

                  <p className="mt-1">
                    The remaining balance is {money(balanceAtTransaction)}.
                    Another payment is required to settle this bill.
                  </p>
                </>
              )}

            </div>

            <p className="mt-6 text-center text-sm text-muted">
              Thank you for using DineFlow!
            </p>

          </div>

          {/* Action buttons */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3 no-print">

            <Button
              icon={<FileText />}
              onClick={() =>
                navigate(
                    `/billing/invoices/${order.id}?receipt=${transaction.id}`
                )
             }
            >
              View Invoice &amp; Receipt
            </Button>

            <Button
              variant="secondary"
              icon={<Printer />}
              onClick={printPaymentResult}
            >
              Print Result
            </Button>

            <Button
              variant="secondary"
              onClick={() => navigate('/billing')}
            >
              Back to Billing
            </Button>

          </div>

          {!isFullyPaid && (
            <div className="mt-4 no-print">
              <Button
                block
                onClick={() =>
                  navigate(`/billing/payment/${order.id}`)
                }
              >
                Collect Remaining Payment
              </Button>
            </div>
          )}

        </main>
      </div>
    </>
  )
}
