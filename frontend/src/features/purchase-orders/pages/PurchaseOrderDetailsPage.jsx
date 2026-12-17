import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  Package,
  Phone,
  Mail,
  MapPin,
  XCircle,
} from 'lucide-react'

import {
  readPurchaseOrders,
  submitPurchaseOrder,
  approvePurchaseOrder,
  rejectPurchaseOrder,
  markPurchaseOrderSent,
  purchaseOrderMoney,
} from '../data/purchaseOrderStore'

function formatDate(value) {
  if (!value) return 'Not specified'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Not specified'

  return date.toLocaleDateString('en-LK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function getStatusStyle(status) {
  const styles = {
    Draft: 'bg-slate-100 text-slate-700',
    'Pending Approval': 'bg-amber-100 text-amber-700',
    Approved: 'bg-blue-100 text-blue-700',
    'Sent to Supplier': 'bg-indigo-100 text-indigo-700',
    'Partially Received': 'bg-purple-100 text-purple-700',
    Received: 'bg-green-100 text-green-700',
    Rejected: 'bg-red-100 text-red-700',
    Cancelled: 'bg-slate-100 text-slate-600',
  }

  return styles[status] || 'bg-slate-100 text-slate-700'
}

function InfoItem({ label, value }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-medium text-slate-800">
        {value || 'Not provided'}
      </p>
    </div>
  )
}

function PurchaseOrderDetailsPage() {
  const { orderId } = useParams()
  const navigate = useNavigate()

  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [rejectReason, setRejectReason] = useState('')
  const [showRejectForm, setShowRejectForm] = useState(false)

  function loadOrder() {
    const orders = readPurchaseOrders()
    const foundOrder = orders.find((item) => item.id === orderId)

    setOrder(foundOrder || null)
  }

  useEffect(() => {
    loadOrder()
  }, [orderId])

  // Submit a Draft or Rejected order for manager approval.
  function handleSubmitForApproval() {
    try {
      setError('')

      submitPurchaseOrder(orderId, 'Inventory Staff')
      loadOrder()
    } catch (err) {
      setError(err.message || 'Unable to submit purchase order.')
    }
  }

  // Manager approves the purchase order.
  function handleApprove() {
    try {
      setError('')

      approvePurchaseOrder(orderId, 'Restaurant Manager')
      loadOrder()
    } catch (err) {
      setError(err.message || 'Unable to approve purchase order.')
    }
  }

  // Manager rejects the purchase order with a reason.
  function handleReject() {
    if (!rejectReason.trim()) {
      setError('Please provide a rejection reason.')
      return
    }

    try {
      setError('')

      rejectPurchaseOrder(
        orderId,
        'Restaurant Manager',
        rejectReason.trim()
      )

      setRejectReason('')
      setShowRejectForm(false)
      loadOrder()
    } catch (err) {
      setError(err.message || 'Unable to reject purchase order.')
    }
  }

  // Staff marks an approved order as sent to the supplier.
  function handleMarkAsSent() {
    try {
      setError('')

      markPurchaseOrderSent(orderId, 'Inventory Staff')
      loadOrder()
    } catch (err) {
      setError(err.message || 'Unable to update purchase order.')
    }
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <FileText
            className="mx-auto mb-4 text-slate-400"
            size={40}
          />

          <h1 className="text-xl font-semibold text-slate-800">
            Purchase Order Not Found
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            We couldn't find purchase order {orderId}.
          </p>

          <button
            type="button"
            onClick={() => navigate('/inventory/purchase-orders')}
            className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Back to Purchase Orders
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">

        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => navigate('/inventory/purchase-orders')}
              className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"
            >
              <ArrowLeft size={17} />
              Back to Purchase Orders
            </button>

            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-800">
                Purchase Order Details
              </h1>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(order.status)}`}
              >
                {order.status}
              </span>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Review the supplier, items and order information.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white px-4 py-3">
            <p className="text-xs text-slate-500">
              Purchase Order Number
            </p>

            <p className="mt-1 text-lg font-bold text-blue-700">
              {order.id}
            </p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                <CalendarDays size={20} />
              </div>

              <div>
                <p className="text-xs text-slate-500">Order Date</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {formatDate(order.orderDate)}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-amber-50 p-2.5 text-amber-600">
                <Clock size={20} />
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Expected Delivery
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {formatDate(order.expectedDeliveryDate)}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-purple-50 p-2.5 text-purple-600">
                <Package size={20} />
              </div>

              <div>
                <p className="text-xs text-slate-500">Total Items</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {order.items?.length || 0} items
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-50 p-2.5 text-green-600">
                <FileText size={20} />
              </div>

              <div>
                <p className="text-xs text-slate-500">Total Amount</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {purchaseOrderMoney(order.totalAmount)}
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Supplier Information */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-base font-semibold text-slate-800">
            Supplier Information
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <InfoItem
              label="Supplier Name"
              value={order.supplierName}
            />

            <InfoItem
              label="Supplier ID"
              value={order.supplierId}
            />

            <InfoItem
              label="Contact Person"
              value={order.supplierContact}
            />

            <div className="flex items-start gap-2">
              <Phone size={16} className="mt-0.5 text-slate-400" />

              <div>
                <p className="text-xs text-slate-500">Phone</p>
                <p className="mt-1 text-sm font-medium text-slate-800">
                  {order.supplierPhone || 'Not provided'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Mail size={16} className="mt-0.5 text-slate-400" />

              <div>
                <p className="text-xs text-slate-500">Email</p>
                <p className="mt-1 break-all text-sm font-medium text-slate-800">
                  {order.supplierEmail || 'Not provided'}
                </p>
              </div>
            </div>

            {order.supplierAddress && (
              <div className="flex items-start gap-2">
                <MapPin size={16} className="mt-0.5 text-slate-400" />

                <div>
                  <p className="text-xs text-slate-500">Address</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {order.supplierAddress}
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Ordered Items */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-6">
            <h2 className="text-base font-semibold text-slate-800">
              Ordered Items
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Inventory items included in this purchase order.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Item</th>
                  <th className="px-6 py-4 font-semibold">SKU</th>
                  <th className="px-6 py-4 text-right font-semibold">
                    Quantity
                  </th>
                  <th className="px-6 py-4 text-right font-semibold">
                    Unit Price
                  </th>
                  <th className="px-6 py-4 text-right font-semibold">
                    Line Total
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {order.items?.map((item, index) => (
                  <tr key={`${item.inventoryItemId}-${index}`}>
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-800">
                        {item.itemName}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {item.inventoryItemId}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {item.sku || '—'}
                    </td>

                    <td className="px-6 py-4 text-right text-slate-700">
                      {item.quantity} {item.unit}
                    </td>

                    <td className="px-6 py-4 text-right text-slate-700">
                      {purchaseOrderMoney(item.unitPrice)}
                    </td>

                    <td className="px-6 py-4 text-right font-semibold text-slate-800">
                      {purchaseOrderMoney(item.lineTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end border-t border-slate-200 bg-slate-50 p-6">
            <div className="w-full sm:w-72">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">
                  Total Amount
                </span>

                <span className="text-xl font-bold text-blue-700">
                  {purchaseOrderMoney(order.totalAmount)}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Notes and Workflow Information */}
        <section className="grid gap-6 lg:grid-cols-2">

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-base font-semibold text-slate-800">
              Additional Notes
            </h2>

            <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">
              {order.notes || 'No additional notes were added.'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-slate-800">
              Purchase Order Workflow
            </h2>

            <div className="space-y-4">
              <InfoItem
                label="Created By"
                value={order.createdBy}
              />

              <InfoItem
                label="Submitted By"
                value={order.submittedBy || 'Not submitted yet'}
              />

              <InfoItem
                label="Submission Date"
                value={formatDate(order.submittedAt)}
              />

              <InfoItem
                label="Approved By"
                value={order.approvedBy || 'Not approved yet'}
              />

              <InfoItem
                label="Approval Date"
                value={formatDate(order.approvedAt)}
              />

              <InfoItem
                label="Sent By"
                value={order.sentBy || 'Not sent yet'}
              />

              <InfoItem
                label="Sent Date"
                value={formatDate(order.sentAt)}
              />
            </div>
          </div>

        </section>

        {/* Error Message */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Draft Actions */}
        {order.status === 'Draft' && (
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-semibold text-slate-800">
              Purchase Order Draft
            </h2>

            <p className="mt-1 text-sm text-slate-600">
              Review the order details before submitting it to the manager for approval.
            </p>

            <button
              type="button"
              onClick={handleSubmitForApproval}
              className="mt-4 flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              <FileText size={17} />
              Submit for Approval
            </button>
          </section>
        )}

        {/* Manager Approval Actions */}
        {order.status === 'Pending Approval' && (
          <section className="rounded-xl border border-amber-200 bg-amber-50 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-semibold text-slate-800">
                  Manager Approval Required
                </h2>

                <p className="mt-1 text-sm text-slate-600">
                  Review this purchase order before approving or rejecting it.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setError('')
                    setShowRejectForm(!showRejectForm)
                  }}
                  className="flex items-center gap-2 rounded-lg border border-red-300 bg-white px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  <XCircle size={17} />
                  Reject
                </button>

                <button
                  type="button"
                  onClick={handleApprove}
                  className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-700"
                >
                  <CheckCircle2 size={17} />
                  Approve Purchase Order
                </button>
              </div>
            </div>

            {showRejectForm && (
              <div className="mt-5 border-t border-amber-200 pt-5">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Reason for Rejection
                </label>

                <textarea
                  value={rejectReason}
                  onChange={(event) => setRejectReason(event.target.value)}
                  rows={3}
                  placeholder="Explain why this purchase order is being rejected..."
                  className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <button
                  type="button"
                  onClick={handleReject}
                  className="mt-3 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-700"
                >
                  Confirm Rejection
                </button>
              </div>
            )}
          </section>
        )}

        {/* Approved Actions */}
        {order.status === 'Approved' && (
          <section className="rounded-xl border border-green-200 bg-green-50 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-semibold text-green-800">
                  Purchase Order Approved
                </h2>

                <p className="mt-1 text-sm text-green-700">
                  The manager has approved this order. You can now send it to the supplier.
                </p>
              </div>

              <button
                type="button"
                onClick={handleMarkAsSent}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                Mark as Sent to Supplier
              </button>
            </div>
          </section>
        )}

        {/* Rejected Actions */}
        {order.status === 'Rejected' && (
          <section className="rounded-xl border border-red-200 bg-red-50 p-6">
            <div className="flex items-start gap-3">
              <XCircle className="mt-0.5 text-red-600" size={21} />

              <div>
                <h2 className="font-semibold text-red-800">
                  Purchase Order Rejected
                </h2>

                <p className="mt-1 text-sm text-red-700">
                  {order.rejectionReason || 'No rejection reason provided.'}
                </p>

                <p className="mt-2 text-xs text-red-600">
                  Rejected by: {order.rejectedBy || 'Not specified'}
                </p>

                <button
                  type="button"
                  onClick={handleSubmitForApproval}
                  className="mt-4 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Resubmit for Approval
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Sent to Supplier */}
        {order.status === 'Sent to Supplier' && (
          <section className="rounded-xl border border-indigo-200 bg-indigo-50 p-6">
            <div className="flex items-center gap-3">
              <Package className="text-indigo-600" size={22} />

              <div>
                <h2 className="font-semibold text-indigo-800">
                  Purchase Order Sent to Supplier
                </h2>

                <p className="mt-1 text-sm text-indigo-700">
                  The order has been sent. Waiting for the supplier to deliver the items.
                </p>

                <p className="mt-2 text-xs text-indigo-600">
                  Sent by: {order.sentBy || 'Not specified'} ·{' '}
                  {formatDate(order.sentAt)}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Receiving Status */}
        {(order.status === 'Partially Received' ||
          order.status === 'Received') && (
          <section className="rounded-xl border border-green-200 bg-green-50 p-6">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="text-green-600" size={22} />

              <div>
                <h2 className="font-semibold text-green-800">
                  {order.status}
                </h2>

                <p className="mt-1 text-sm text-green-700">
                  Stock receiving has been recorded for this purchase order.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Cancelled Status */}
        {order.status === 'Cancelled' && (
          <section className="rounded-xl border border-slate-200 bg-slate-100 p-6">
            <h2 className="font-semibold text-slate-800">
              Purchase Order Cancelled
            </h2>

            <p className="mt-1 text-sm text-slate-600">
              This purchase order is no longer active.
            </p>
          </section>
        )}

      </div>
    </div>
  )
}

export default PurchaseOrderDetailsPage
