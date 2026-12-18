
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  Printer,
  Download,
  Receipt,
  FileText,
  CheckCircle2,
} from 'lucide-react'

import Button from '../../../components/common/Button'
import StatusBadge from '../../../components/common/StatusBadge'

import {
  readBillingOrders,
  calculateBill,
  getStatus,
  money,
} from '../data/billingStore'

function SummaryRow({
  label,
  value,
  valueClass = '',
  strong = false,
}) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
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

function formatDate(value) {
  if (!value) return '-'

  if (value.includes(',')) {
    return value
  }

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

export default function InvoiceDetailsPage() {
  const navigate = useNavigate()
  const { orderId } = useParams()

  const [searchParams, setSearchParams] = useSearchParams()

  // Load the latest billing records from local storage.
  const orders = readBillingOrders()

  const order = orders.find(
    (item) => item.id === orderId
  )

  const bill = order ? calculateBill(order) : null

  const payments = order?.payments || []

  // Get the receipt selected from the Receipts tab.
  const selectedReceiptId = searchParams.get('receipt')

  // Select the requested transaction.
  // If none is selected, show the latest payment.
  const selectedPayment =
    payments.find(
      (payment) => payment.id === selectedReceiptId
    ) ||
    payments[payments.length - 1] ||
    null

  const transactionIndex = selectedPayment
    ? payments.findIndex(
        (payment) => payment.id === selectedPayment.id
      )
    : -1

  // Calculate the amount paid up to this particular receipt.
  const totalPaidAtReceipt =
    transactionIndex >= 0
      ? payments
          .slice(0, transactionIndex + 1)
          .reduce(
            (total, payment) =>
              total + Number(payment.amount || 0),
            0
          )
      : 0

  const balanceAfterReceipt = bill
    ? Math.max(bill.total - totalPaidAtReceipt, 0)
    : 0

  const status = order ? getStatus(order) : 'unpaid'

  const receiptNumber = selectedPayment
    ? formatReceiptNumber(selectedPayment.id)
    : null

  // Select a different payment receipt.
  function selectReceipt(transactionId) {
    setSearchParams({
      receipt: transactionId,
    })
  }

  // Print only the invoice or receipt.
  function printDocument(target) {
    const className =
      target === 'receipt'
        ? 'print-receipt-only'
        : 'print-invoice-only'

    document.body.classList.add(className)

    const cleanup = () => {
      document.body.classList.remove(className)
    }

    window.addEventListener('afterprint', cleanup, {
      once: true,
    })

    window.print()

    // Cleanup if the browser does not fire afterprint.
    // This timer runs after the print dialog closes.
    setTimeout(cleanup, 1000)
  }

  // Handle missing invoices.
  if (!order || !bill) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-app-background p-5">
        <div className="w-full max-w-md rounded-xl border border-divider bg-white p-8 text-center">

          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-red-50 text-danger">
            <FileText size={30} />
          </div>

          <h1 className="mt-4 text-xl font-semibold">
            Invoice Not Found
          </h1>

          <p className="mt-2 text-sm text-muted">
            The requested invoice could not be found.
            Please return to the invoice list and select an available invoice.
          </p>

          <Button
            className="mt-5"
            onClick={() => navigate('/billing/invoices')}
          >
            Back to Invoices
          </Button>

        </div>
      </div>
    )
  }

  return (
    <>
      {/* Invoice and receipt print styles */}
      <style>
        {`
          @media print {
            @page {
              margin: 12mm;
            }

            body.print-invoice-only * {
              visibility: hidden !important;
            }

            body.print-invoice-only .invoice-print-area,
            body.print-invoice-only .invoice-print-area * {
              visibility: visible !important;
            }

            body.print-invoice-only .invoice-print-area {
              position: absolute !important;
              left: 0 !important;
              top: 0 !important;
              width: 100% !important;
              border: none !important;
              box-shadow: none !important;
            }

            body.print-receipt-only * {
              visibility: hidden !important;
            }

            body.print-receipt-only .receipt-print-area,
            body.print-receipt-only .receipt-print-area * {
              visibility: visible !important;
            }

            body.print-receipt-only .receipt-print-area {
              position: absolute !important;
              left: 0 !important;
              top: 0 !important;
              width: 80mm !important;
              max-width: 80mm !important;
              margin: 0 auto !important;
              border: none !important;
              box-shadow: none !important;
            }

            .no-print {
              display: none !important;
            }
          }
        `}
      </style>

      <div className="min-h-screen bg-app-background">

        {/* Page header */}
        <header className="border-b border-divider bg-white no-print">
          <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-4 px-5 py-4 lg:px-7">

            <div className="flex items-center gap-3">

              <button
                type="button"
                onClick={() => navigate('/invoices')}
                aria-label="Back to invoices"
                className="rounded-md border border-divider p-2 text-body-text hover:bg-slate-50"
              >
                <ArrowLeft size={20} />
              </button>

              <div>
                <h1 className="text-page-title font-semibold">
                  Invoice {order.invoiceNo} &amp; Receipt
                </h1>

                <p className="text-label text-muted">
                  Invoices &amp; Receipts /
                  <span className="ml-1 font-medium text-primary">
                    {order.invoiceNo}
                  </span>
                </p>
              </div>

            </div>

            <div className="flex flex-wrap items-center gap-2">

              <Button
                variant="secondary"
                icon={<Printer />}
                onClick={() => printDocument('invoice')}
              >
                Print Invoice
              </Button>

              <Button
                icon={<Download />}
                onClick={() => printDocument('invoice')}
              >
                Save Invoice as PDF
              </Button>

              <span className="rounded-md bg-primary px-3 py-2 text-xs font-semibold tracking-wider text-white">
                DINEFLOW
              </span>

            </div>
          </div>
        </header>

        <main className="mx-auto grid max-w-[1480px] grid-cols-1 items-start gap-5 p-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.85fr)] lg:p-7">

          {/* ================================================== */}
          {/* INVOICE DETAILS */}
          {/* ================================================== */}

          <section className="invoice-print-area min-w-0 rounded-xl border border-divider bg-white p-5 md:p-7">

            {/* Restaurant information */}
            <div className="flex flex-wrap justify-between gap-4 border-b border-divider pb-5">

              <div>
                <h2 className="text-2xl font-semibold text-primary">
                  DINEFLOW RESTAURANT
                </h2>

                <p className="mt-2 text-sm text-muted">
                  No. 42, Galle Road, Colombo 03, Sri Lanka
                </p>

                <p className="text-sm text-muted">
                  Tel: +94 11 234 5678
                </p>

                <p className="text-sm text-muted">
                  VAT Reg: LK-99201482
                </p>
              </div>

              <div className="text-left sm:text-right">

                <p className="font-semibold text-primary">
                  {order.invoiceNo}
                </p>

                <p className="mt-1 text-sm text-muted">
                  Order: {order.id} · {order.type}
                </p>

                <div className="mt-2 sm:flex sm:justify-end">
                  <StatusBadge status={status} />
                </div>

              </div>

            </div>

            {/* Customer and cashier information */}
            <div className="grid grid-cols-1 gap-4 border-b border-divider py-5 sm:grid-cols-3">

              <div>
                <p className="text-xs font-medium text-muted">
                  Customer
                </p>

                <p className="mt-1 text-sm font-semibold">
                  {order.customer}
                </p>

                <p className="text-xs text-muted">
                  {order.contact}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-muted">
                  Cashier
                </p>

                <p className="mt-1 text-sm font-semibold">
                  Isuru Bandara
                </p>

                <p className="text-xs text-muted">
                  Counter 01
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-muted">
                  Invoice Date
                </p>

                <p className="mt-1 text-sm font-semibold">
                  {formatDate(order.date)}
                </p>
              </div>

            </div>

            {/* Ordered items */}
            <section className="mt-5">

              <h3 className="mb-3 text-section-heading font-semibold">
                Ordered Items
              </h3>

              <div className="overflow-x-auto rounded-lg border border-divider">

                <table className="w-full min-w-[500px] text-sm">

                  <thead className="bg-table-header text-left">
                    <tr>
                      <th className="p-3 font-medium">
                        Item Description
                      </th>

                      <th className="p-3 text-center font-medium">
                        Qty
                      </th>

                      <th className="p-3 text-right font-medium">
                        Unit Price
                      </th>

                      <th className="p-3 text-right font-medium">
                        Total
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {order.items.map((item) => (
                      <tr
                        key={item.id}
                        className="border-t border-divider"
                      >
                        <td className="p-3">
                          {item.name}
                        </td>

                        <td className="p-3 text-center">
                          {item.qty}
                        </td>

                        <td className="p-3 text-right whitespace-nowrap">
                          {money(item.unitPrice)}
                        </td>

                        <td className="p-3 text-right font-medium whitespace-nowrap">
                          {money(item.unitPrice * item.qty)}
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>

            </section>

            {/* Payment history and bill calculation */}
            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">

              {/* Payment history */}
              <section>

                <h3 className="mb-3 text-section-heading font-semibold">
                  Payment History
                </h3>

                {payments.length === 0 ? (
                  <div className="rounded-lg bg-slate-50 p-4">
                    <p className="text-sm text-muted">
                      No payments have been recorded for this invoice.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">

                    {payments.map((payment, index) => {
                      const selected =
                        selectedPayment?.id === payment.id

                      return (
                        <div
                          key={payment.id}
                          className={`rounded-lg border p-3 ${
                            selected
                              ? 'border-primary bg-primary/5'
                              : 'border-divider bg-white'
                          }`}
                        >

                          <div className="flex flex-wrap items-center justify-between gap-2">

                            <span className="text-sm font-semibold text-primary">
                              {payment.id}
                            </span>

                            <span className="text-sm font-semibold text-success">
                              {money(payment.amount)}
                            </span>

                          </div>

                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">

                            <p className="text-xs text-muted">
                              {formatDate(payment.date)}
                              {' · '}
                              {payment.method}
                            </p>

                            <button
                              type="button"
                              onClick={() => selectReceipt(payment.id)}
                              className="text-xs font-semibold text-primary hover:underline"
                            >
                              {selected ? 'Selected Receipt' : 'View Receipt'}
                            </button>

                          </div>

                        </div>
                      )
                    })}

                  </div>
                )}

              </section>

              {/* Bill summary */}
              <section className="space-y-3">

                <h3 className="mb-3 text-section-heading font-semibold">
                  Bill Summary
                </h3>

                <SummaryRow
                  label="Subtotal"
                  value={money(bill.subtotal)}
                />

                <SummaryRow
                  label={`Discount (${order.discountRate}%)`}
                  value={`- ${money(bill.discount)}`}
                  valueClass="text-success"
                />

                <SummaryRow
                  label={`Service Charge (${order.serviceRate}%)`}
                  value={money(bill.serviceCharge)}
                />

                <SummaryRow
                  label={`Tax / VAT (${order.taxRate}%)`}
                  value={money(bill.tax)}
                />

                <div className="border-t border-divider pt-3">

                  <SummaryRow
                    label="Grand Total"
                    value={money(bill.total)}
                    strong
                  />

                </div>

                <SummaryRow
                  label="Paid Amount"
                  value={money(bill.paid)}
                  valueClass="text-success"
                />

                <SummaryRow
                  label="Remaining Amount"
                  value={money(bill.remaining)}
                  valueClass={
                    bill.remaining > 0
                      ? 'text-danger'
                      : 'text-success'
                  }
                  strong
                />

              </section>

            </div>

            {/* Invoice footer */}
            <div className="mt-7 border-t border-divider pt-5 text-center">

              <p className="text-sm font-medium text-body-text">
                Thank you for choosing DineFlow Restaurant!
              </p>

              <p className="mt-1 text-xs text-muted">
                We appreciate your visit. Please keep this invoice for your records.
              </p>

            </div>

          </section>

          {/* ================================================== */}
          {/* POS RECEIPT PREVIEW */}
          {/* ================================================== */}

          <aside className="receipt-print-area min-w-0 rounded-xl border border-divider bg-white p-5">

            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-divider pb-3">

              <div className="flex items-center gap-2">
                <Receipt size={19} className="text-primary" />

                <h2 className="text-section-heading font-semibold">
                  POS Receipt Preview
                </h2>
              </div>

              <span className="text-xs font-semibold text-primary">
                {receiptNumber || 'Pending Receipt'}
              </span>

            </div>

            {selectedPayment ? (
              <>
                {/* Receipt content */}
                <div className="rounded-lg border border-divider bg-slate-50 p-5 font-mono text-xs">

                  {/* Receipt header */}
                  <div className="border-b border-dashed border-slate-300 pb-4 text-center">

                    <p className="text-sm font-bold tracking-wide">
                      DINEFLOW RESTAURANT
                    </p>

                    <p className="mt-1">
                      No. 42, Galle Road, Colombo 03
                    </p>

                    <p>
                      +94 11 234 5678
                    </p>

                  </div>

                  {/* Transaction information */}
                  <div className="space-y-2 border-b border-dashed border-slate-300 py-4">

                    <ReceiptRow
                      label="Receipt"
                      value={receiptNumber}
                    />

                    <ReceiptRow
                      label="Transaction"
                      value={selectedPayment.id}
                    />

                    <ReceiptRow
                      label="Order"
                      value={order.id}
                    />

                    <ReceiptRow
                      label="Invoice"
                      value={order.invoiceNo}
                    />

                    <ReceiptRow
                      label="Customer"
                      value={order.customer}
                    />

                    <ReceiptRow
                      label="Cashier"
                      value="Isuru Bandara"
                    />

                    <ReceiptRow
                      label="Date"
                      value={formatDate(selectedPayment.date)}
                    />

                    <ReceiptRow
                      label="Method"
                      value={selectedPayment.method}
                    />

                  </div>

                  {/* Receipt items */}
                  <div className="space-y-3 border-b border-dashed border-slate-300 py-4">

                    {order.items.map((item) => (
                      <div key={item.id}>

                        <p className="font-medium">
                          {item.qty}x {item.name}
                        </p>

                        <div className="mt-1 flex justify-between gap-2">
                          <span>
                            {money(item.unitPrice)}
                          </span>

                          <span>
                            {money(item.unitPrice * item.qty)}
                          </span>
                        </div>

                      </div>
                    ))}

                  </div>

                  {/* Receipt calculation */}
                  <div className="space-y-3 py-4">

                    <ReceiptRow
                      label="Subtotal"
                      value={money(bill.subtotal)}
                    />

                    <ReceiptRow
                      label="Discount"
                      value={`- ${money(bill.discount)}`}
                    />

                    <ReceiptRow
                      label="Service Charge"
                      value={money(bill.serviceCharge)}
                    />

                    <ReceiptRow
                      label="Tax / VAT"
                      value={money(bill.tax)}
                    />

                    <div className="border-t border-dashed border-slate-300 pt-3">

                      <ReceiptRow
                        label="TOTAL"
                        value={money(bill.total)}
                        strong
                      />

                    </div>

                    <ReceiptRow
                      label="This Payment"
                      value={money(selectedPayment.amount)}
                    />

                    <ReceiptRow
                      label="Total Paid To Date"
                      value={money(totalPaidAtReceipt)}
                    />

                    {selectedPayment.method === 'Cash' && (
                      <>
                        <ReceiptRow
                          label="Cash Received"
                          value={money(
                            selectedPayment.cashReceived ??
                            selectedPayment.amount
                          )}
                        />

                        <ReceiptRow
                          label="Change Given"
                          value={money(selectedPayment.change || 0)}
                        />
                      </>
                    )}

                    <div className="border-t border-dashed border-slate-300 pt-3">

                      <ReceiptRow
                        label="Balance Due"
                        value={money(balanceAfterReceipt)}
                        strong
                      />

                    </div>

                  </div>

                  {/* Receipt footer */}
                  <div className="border-t border-dashed border-slate-300 pt-4 text-center">

                    <p className="font-semibold">
                      {balanceAfterReceipt <= 0.005
                        ? 'PAID IN FULL'
                        : 'PARTIAL PAYMENT'}
                    </p>

                    <p className="mt-2">
                      Thank you for dining with
                    </p>

                    <p className="font-bold">
                      DINEFLOW!
                    </p>

                  </div>

                </div>

                {/* Receipt print button */}
                <div className="mt-4 no-print">

                  <Button
                    className="w-full"
                    icon={<Printer />}
                    onClick={() => printDocument('receipt')}
                  >
                    Print POS Receipt
                  </Button>

                  <Button
                    className="mt-2 w-full"
                    variant="secondary"
                    onClick={() => printDocument('receipt')}
                    icon={<Download />}
                  >
                    Save Receipt as PDF
                  </Button>

                </div>

              </>
            ) : (
              /* No receipt available */
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-divider bg-slate-50 px-5 py-12 text-center">

                <div className="mb-3 flex size-14 items-center justify-center rounded-full bg-white text-muted">
                  <Receipt size={27} />
                </div>

                <h3 className="font-semibold">
                  Receipt Not Available
                </h3>

                <p className="mt-2 max-w-xs text-sm text-muted">
                  No payment has been recorded for this invoice.
                  A receipt will appear here after a payment is confirmed.
                </p>

                {bill.remaining > 0 && (
                  <Button
                    className="mt-5"
                    onClick={() =>
                      navigate(`/billing/payment/${order.id}`)
                    }
                  >
                    Record Payment
                  </Button>
                )}

              </div>
            )}

          </aside>

        </main>

        {/* Bottom navigation */}
        <div className="mx-auto flex max-w-[1480px] flex-wrap justify-between gap-3 px-5 pb-7 no-print">

          <Button
            variant="secondary"
            onClick={() => navigate('/invoices')}
          >
            Back to Invoices
          </Button>

          <Button
            variant="secondary"
            onClick={() => navigate('/billing')}
          >
            Back to Billing
          </Button>

        </div>

      </div>
    </>
  )
}

function ReceiptRow({ label, value, strong = false }) {
  return (
    <div className="flex justify-between gap-3">

      <span className={strong ? 'font-bold' : ''}>
        {label}
      </span>

      <span
        className={`max-w-[60%] break-words text-right ${
          strong ? 'font-bold' : ''
        }`}
      >
        {value}
      </span>

    </div>
  )
}
