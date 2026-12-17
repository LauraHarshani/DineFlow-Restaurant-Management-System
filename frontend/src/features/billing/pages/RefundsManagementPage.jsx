import { useEffect, useMemo, useState } from 'react'

import {
  money,
  readBillingOrders,
} from '../data/billingStore'

import {
  readRefunds,
  saveRefunds,
  generateRefundId,
  getRefundedAmount,
  getRefundableAmount,
  refundMoney,
} from '../data/refundStore'

export default function RefundsManagementPage() {
  const [orders] = useState(() => readBillingOrders())
  const [refunds, setRefunds] = useState(() => readRefunds())

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  const [selectedTransaction, setSelectedTransaction] = useState(null)
  const [refundAmount, setRefundAmount] = useState('')
  const [refundReason, setRefundReason] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    saveRefunds(refunds)
  }, [refunds])

  // Convert order payment records into individual transactions.
  const transactions = useMemo(() => {
    return orders.flatMap((order) =>
      (order.payments || [])
        .filter((payment) => Number(payment.amount) > 0)
        .map((payment) => ({
          ...payment,
          id: payment.id || payment.reference,
          orderId: order.id,
          customer: order.customer,
          invoiceNo: order.invoiceNo,
          orderDate: order.date,
        })),
    )
  }, [orders])

  const transactionDetails = transactions.map((payment) => {
    const refunded = getRefundedAmount(
      refunds,
      payment.orderId,
      payment.id,
    )

    const refundable = getRefundableAmount(
      refunds,
      payment.orderId,
      payment,
    )

    let status = 'Refundable'

    if (refundable <= 0.005) {
      status = 'Fully Refunded'
    } else if (refunded > 0.005) {
      status = 'Partially Refunded'
    }

    return {
      ...payment,
      refunded,
      refundable,
      status,
    }
  })

  const filteredTransactions = transactionDetails.filter((payment) => {
    const searchText = search.toLowerCase()

    const matchesSearch = [
      payment.orderId,
      payment.customer,
      payment.invoiceNo,
      payment.id,
      payment.reference,
    ]
      .filter(Boolean)
      .some((value) =>
        String(value).toLowerCase().includes(searchText),
      )

    const matchesFilter =
      filter === 'All' || payment.status === filter

    return matchesSearch && matchesFilter
  })

  const totalPaid = transactions.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0,
  )

  const totalRefunded = refunds
    .filter((refund) => refund.status === 'Completed')
    .reduce(
      (total, refund) => total + Number(refund.amount || 0),
      0,
    )

  const totalRefundable = transactionDetails.reduce(
    (total, payment) => total + payment.refundable,
    0,
  )

  function openRefundModal(payment) {
    setSelectedTransaction(payment)
    setRefundAmount(payment.refundable.toFixed(2))
    setRefundReason('')
    setError('')
    setNotice('')
  }

  function closeRefundModal() {
    setSelectedTransaction(null)
    setRefundAmount('')
    setRefundReason('')
    setError('')
  }

  function handleRefundSubmit(event) {
    event.preventDefault()

    if (!selectedTransaction) return

    const amount = Number(refundAmount)

    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Please enter a valid refund amount.')
      return
    }

    if (amount > selectedTransaction.refundable + 0.005) {
      setError(
        `The maximum refundable amount is ${refundMoney(
          selectedTransaction.refundable,
        )}.`,
      )
      return
    }

    if (!refundReason.trim()) {
      setError('Please enter a reason for the refund.')
      return
    }

    const newRefund = {
      id: generateRefundId(refunds),
      orderId: selectedTransaction.orderId,
      invoiceNo: selectedTransaction.invoiceNo,
      customer: selectedTransaction.customer,
      transactionId: selectedTransaction.id,
      paymentMethod: selectedTransaction.method,
      originalAmount: Number(selectedTransaction.amount),
      amount,
      reason: refundReason.trim(),
      date: new Date().toLocaleString('en-GB'),
      status: 'Completed',
    }

    setRefunds((previous) => [...previous, newRefund])
    closeRefundModal()
    setNotice(
      `Refund ${newRefund.id} was recorded successfully.`,
    )
  }

  const inputClass =
    'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

  const cardClass =
    'rounded-xl border border-gray-200 bg-white p-5 shadow-sm'

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Refund Management
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Review payment transactions and manage customer refunds.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className={cardClass}>
          <p className="text-sm text-gray-500">Total Payments</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {money(totalPaid)}
          </p>
        </div>

        <div className={cardClass}>
          <p className="text-sm text-gray-500">Total Refunded</p>
          <p className="mt-2 text-2xl font-bold text-red-600">
            {money(totalRefunded)}
          </p>
        </div>

        <div className={cardClass}>
          <p className="text-sm text-gray-500">
            Remaining Refundable Amount
          </p>
          <p className="mt-2 text-2xl font-bold text-green-600">
            {money(totalRefundable)}
          </p>
        </div>
      </div>

      {/* Success message */}
      {notice && (
        <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Transactions */}
      <div className={cardClass}>
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-gray-900">
            Payment Transactions
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Select a transaction to create a full or partial refund.
          </p>
        </div>

        <div className="mb-4 flex flex-col gap-3 md:flex-row">
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search order, customer, invoice or transaction..."
            className={inputClass}
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className={`${inputClass} md:max-w-56`}
          >
            <option value="All">All Transactions</option>
            <option value="Refundable">Refundable</option>
            <option value="Partially Refunded">
              Partially Refunded
            </option>
            <option value="Fully Refunded">Fully Refunded</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-gray-600">
                <th className="px-4 py-3 font-semibold">Transaction</th>
                <th className="px-4 py-3 font-semibold">Customer / Order</th>
                <th className="px-4 py-3 font-semibold">Payment Method</th>
                <th className="px-4 py-3 text-right font-semibold">Paid</th>
                <th className="px-4 py-3 text-right font-semibold">Refunded</th>
                <th className="px-4 py-3 text-right font-semibold">Refundable</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-center font-semibold">Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredTransactions.map((payment) => (
                <tr
                  key={`${payment.orderId}-${payment.id}`}
                  className="border-b border-gray-100 hover:bg-gray-50"
                >
                  <td className="px-4 py-4">
                    <p className="font-medium text-gray-900">
                      {payment.id}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {payment.date}
                    </p>
                  </td>

                  <td className="px-4 py-4">
                    <p className="font-medium text-gray-900">
                      {payment.customer}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {payment.orderId} · {payment.invoiceNo}
                    </p>
                  </td>

                  <td className="px-4 py-4 text-gray-700">
                    {payment.method || 'Not specified'}
                  </td>

                  <td className="px-4 py-4 text-right font-medium">
                    {money(payment.amount)}
                  </td>

                  <td className="px-4 py-4 text-right text-red-600">
                    {money(payment.refunded)}
                  </td>

                  <td className="px-4 py-4 text-right font-semibold text-green-700">
                    {money(payment.refundable)}
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        payment.status === 'Fully Refunded'
                          ? 'bg-gray-100 text-gray-700'
                          : payment.status === 'Partially Refunded'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {payment.status}
                    </span>
                  </td>

                  <td className="px-4 py-4 text-center">
                    <button
                      type="button"
                      disabled={payment.refundable <= 0.005}
                      onClick={() => openRefundModal(payment)}
                      className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                    >
                      Create Refund
                    </button>
                  </td>
                </tr>
              ))}

              {filteredTransactions.length === 0 && (
                <tr>
                  <td
                    colSpan="8"
                    className="px-4 py-10 text-center text-gray-500"
                  >
                    No payment transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Refund history */}
      <div className={cardClass}>
        <h2 className="text-lg font-semibold text-gray-900">
          Refund History
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Previously recorded full and partial refunds.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-gray-600">
                <th className="px-4 py-3 font-semibold">Refund ID</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Transaction</th>
                <th className="px-4 py-3 font-semibold">Reason</th>
                <th className="px-4 py-3 text-right font-semibold">Amount</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>

            <tbody>
              {[...refunds].reverse().map((refund) => (
                <tr key={refund.id} className="border-b border-gray-100">
                  <td className="px-4 py-4 font-medium text-gray-900">
                    {refund.id}
                  </td>
                  <td className="px-4 py-4">
                    {refund.customer}
                    <p className="mt-1 text-xs text-gray-500">
                      {refund.orderId}
                    </p>
                  </td>
                  <td className="px-4 py-4">{refund.transactionId}</td>
                  <td className="max-w-48 px-4 py-4 text-gray-600">
                    {refund.reason}
                  </td>
                  <td className="px-4 py-4 text-right font-semibold text-red-600">
                    {money(refund.amount)}
                  </td>
                  <td className="px-4 py-4 text-gray-600">
                    {refund.date}
                  </td>
                  <td className="px-4 py-4">
                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                      {refund.status}
                    </span>
                  </td>
                </tr>
              ))}

              {refunds.length === 0 && (
                <tr>
                  <td
                    colSpan="7"
                    className="px-4 py-10 text-center text-gray-500"
                  >
                    No refunds have been recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create refund modal */}
      {selectedTransaction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Create Refund
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Enter the refund details below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeRefundModal}
                className="text-2xl text-gray-400 hover:text-gray-700"
                aria-label="Close"
              >
                &times;
              </button>
            </div>

            <div className="mb-5 space-y-3 rounded-lg bg-gray-50 p-4 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Customer</span>
                <span className="font-medium text-gray-900">
                  {selectedTransaction.customer}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Order ID</span>
                <span className="font-medium text-gray-900">
                  {selectedTransaction.orderId}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Transaction ID</span>
                <span className="font-medium text-gray-900">
                  {selectedTransaction.id}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Original Payment</span>
                <span className="font-medium text-gray-900">
                  {money(selectedTransaction.amount)}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Already Refunded</span>
                <span className="font-medium text-red-600">
                  {money(selectedTransaction.refunded)}
                </span>
              </div>

              <div className="flex justify-between gap-4 border-t border-gray-200 pt-3">
                <span className="font-semibold text-gray-700">
                  Remaining Refundable
                </span>
                <span className="font-bold text-green-700">
                  {money(selectedTransaction.refundable)}
                </span>
              </div>
            </div>

            <form onSubmit={handleRefundSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Refund Amount (LKR)
                </label>
                <input
                  type="number"
                  min="0.01"
                  max={selectedTransaction.refundable}
                  step="0.01"
                  value={refundAmount}
                  onChange={(event) => {
                    setRefundAmount(event.target.value)
                    setError('')
                  }}
                  className={inputClass}
                  required
                />
                <p className="mt-1 text-xs text-gray-500">
                  Maximum: {money(selectedTransaction.refundable)}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Refund Reason
                </label>
                <textarea
                  value={refundReason}
                  onChange={(event) => {
                    setRefundReason(event.target.value)
                    setError('')
                  }}
                  rows="3"
                  placeholder="Enter the reason for this refund..."
                  className={inputClass}
                  required
                />
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeRefundModal}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Confirm Refund
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
