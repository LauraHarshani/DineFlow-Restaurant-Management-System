
import { useEffect, useMemo, useState } from 'react'

import {
  getReceivablePurchaseOrders,
  getPurchaseOrderRemainingQuantity,
  receivePurchaseOrder,
  readStockReceivings,
} from '../data/stockReceivingStore'

import {
  formatInventoryDate,
  inventoryMoney,
} from '../../inventory/data/inventoryStore'

function formatDate(value) {
  if (!value) return 'Not specified'

  return formatInventoryDate(value)
}

export default function StockReceivingPage() {
  const [purchaseOrders, setPurchaseOrders] = useState([])
  const [receivingRecords, setReceivingRecords] = useState([])
  const [selectedOrderId, setSelectedOrderId] = useState('')
  const [receivedQuantities, setReceivedQuantities] = useState({})
  const [receivedBy, setReceivedBy] = useState('Inventory Staff')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  function loadData(preferredOrderId = '') {
    const orders = getReceivablePurchaseOrders()
    const records = readStockReceivings()

    setPurchaseOrders(orders)
    setReceivingRecords(records)

    const preferredOrder = orders.find(
      (order) => order.id === preferredOrderId
    )

    const nextOrder = preferredOrder || orders[0]

    setSelectedOrderId(nextOrder?.id || '')
    setReceivedQuantities({})
  }

  useEffect(() => {
    try {
      loadData()
    } catch (error) {
      setErrorMessage('Could not load stock receiving information.')
    } finally {
      setLoading(false)
    }
  }, [])

  const selectedOrder = purchaseOrders.find(
    (order) => order.id === selectedOrderId
  )

  const summary = useMemo(() => {
    return {
      receivable: purchaseOrders.length,
      partiallyReceived: purchaseOrders.filter(
        (order) => order.status === 'Partially Received'
      ).length,
      totalRecords: receivingRecords.length,
    }
  }, [purchaseOrders, receivingRecords])

  const estimatedTotal = useMemo(() => {
    if (!selectedOrder) return 0

    return selectedOrder.items.reduce((total, item) => {
      const quantity = Number(
        receivedQuantities[item.inventoryItemId] || 0
      )

      return total + quantity * Number(item.unitPrice || 0)
    }, 0)
  }, [selectedOrder, receivedQuantities])

  function handleQuantityChange(itemId, value) {
    setReceivedQuantities((previous) => ({
      ...previous,
      [itemId]: value,
    }))
  }

  function handleOrderChange(orderId) {
    setSelectedOrderId(orderId)
    setReceivedQuantities({})
    setSuccessMessage('')
    setErrorMessage('')
  }

  function handleConfirmReceiving(event) {
    event.preventDefault()

    if (!selectedOrder) {
      setErrorMessage('Please select a purchase order.')
      return
    }

    setSubmitting(true)
    setSuccessMessage('')
    setErrorMessage('')

    try {
      const itemsToReceive = selectedOrder.items.map((item) => ({
        inventoryItemId: item.inventoryItemId,
        quantity: Number(
          receivedQuantities[item.inventoryItemId] || 0
        ),
      }))

      const result = receivePurchaseOrder(
        selectedOrder.id,
        itemsToReceive,
        receivedBy.trim() || 'Inventory Staff',
        notes
      )

      setSuccessMessage(
        `Stock received successfully. Receiving reference: ${result.receivingRecord.id}`
      )

      setNotes('')
      setReceivedQuantities({})

      loadData(selectedOrder.id)
    } catch (error) {
      setErrorMessage(
        error.message || 'Could not complete stock receiving.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="p-6 text-sm text-slate-500">
        Loading stock receiving information...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Page heading */}
        <div>
          <p className="mb-2 text-sm text-slate-500">
            Inventory / Stock Receiving
          </p>

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-semibold text-slate-800">
                Stock Receiving
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Record stock received from suppliers against purchase orders.
              </p>
            </div>

            <div className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
              Purchase Order Receiving
            </div>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">
              Orders Awaiting Receiving
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-800">
              {summary.receivable}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">
              Partially Received Orders
            </p>
            <p className="mt-2 text-2xl font-semibold text-amber-600">
              {summary.partiallyReceived}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">
              Total Receiving Records
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-800">
              {summary.totalRecords}
            </p>
          </div>
        </div>

        {/* Notifications */}
        {successMessage && (
          <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {successMessage}
          </div>
        )}

        {errorMessage && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {/* Receiving form */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-slate-800">
              Receive Stock
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Select a sent purchase order and enter the quantities received.
            </p>
          </div>

          {purchaseOrders.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
              <h3 className="font-medium text-slate-700">
                No Purchase Orders Awaiting Receiving
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Purchase orders marked as Sent to Supplier or Partially Received
                will appear here.
              </p>
            </div>
          ) : (
            <form onSubmit={handleConfirmReceiving}>
              {/* Purchase order selection */}
              <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Select Purchase Order
                  </label>

                  <select
                    value={selectedOrderId}
                    onChange={(event) =>
                      handleOrderChange(event.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    required
                  >
                    {purchaseOrders.map((order) => (
                      <option key={order.id} value={order.id}>
                        {order.id} - {order.supplierName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Received By
                  </label>

                  <input
                    type="text"
                    value={receivedBy}
                    onChange={(event) =>
                      setReceivedBy(event.target.value)
                    }
                    placeholder="Enter staff name"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Selected order information */}
              {selectedOrder && (
                <>
                  <div className="mb-6 grid grid-cols-1 gap-4 rounded-lg bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <p className="text-xs text-slate-500">
                        Purchase Order
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {selectedOrder.id}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        Supplier
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {selectedOrder.supplierName}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        Expected Delivery
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {formatDate(selectedOrder.expectedDeliveryDate)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        Current Status
                      </p>
                      <span
                        className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          selectedOrder.status === 'Partially Received'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {selectedOrder.status}
                      </span>
                    </div>
                  </div>

                  {/* Items table */}
                  <div className="mb-6">
                    <h3 className="mb-3 font-semibold text-slate-800">
                      Purchase Order Items
                    </h3>

                    <div className="overflow-x-auto rounded-lg border border-slate-200">
                      <table className="w-full min-w-[850px] text-left text-sm">
                        <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                          <tr>
                            <th className="px-4 py-3">Item</th>
                            <th className="px-4 py-3">Ordered</th>
                            <th className="px-4 py-3">Previously Received</th>
                            <th className="px-4 py-3">Remaining</th>
                            <th className="px-4 py-3">Receive Now</th>
                            <th className="px-4 py-3">Unit</th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                          {selectedOrder.items.map((item) => {
                            const remaining =
                              getPurchaseOrderRemainingQuantity(item)

                            return (
                              <tr key={item.inventoryItemId}>
                                <td className="px-4 py-3">
                                  <p className="font-medium text-slate-800">
                                    {item.itemName}
                                  </p>
                                  <p className="mt-1 text-xs text-slate-500">
                                    {item.sku}
                                  </p>
                                </td>

                                <td className="px-4 py-3 text-slate-700">
                                  {item.quantity}
                                </td>

                                <td className="px-4 py-3 text-slate-700">
                                  {item.receivedQuantity || 0}
                                </td>

                                <td className="px-4 py-3 font-medium text-blue-700">
                                  {remaining}
                                </td>

                                <td className="px-4 py-3">
                                  <input
                                    type="number"
                                    min="0"
                                    max={remaining}
                                    step="any"
                                    value={
                                      receivedQuantities[item.inventoryItemId] ??
                                      ''
                                    }
                                    disabled={remaining <= 0}
                                    onChange={(event) =>
                                      handleQuantityChange(
                                        item.inventoryItemId,
                                        event.target.value
                                      )
                                    }
                                    placeholder="0"
                                    className="w-28 rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                                  />
                                </td>

                                <td className="px-4 py-3 text-slate-600">
                                  {item.unit}
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>

                    <p className="mt-2 text-xs text-slate-500">
                      Enter only the quantities physically received. You can
                      receive the remaining quantities later.
                    </p>
                  </div>

                  {/* Notes */}
                  <div className="mb-6">
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Receiving Notes
                    </label>

                    <textarea
                      rows="3"
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                      placeholder="Add any notes about this delivery..."
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  {/* Total and submit */}
                  <div className="flex flex-col justify-between gap-4 border-t border-slate-200 pt-5 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm text-slate-500">
                        Estimated Value of Stock Received
                      </p>
                      <p className="mt-1 text-xl font-semibold text-slate-800">
                        {inventoryMoney(estimatedTotal)}
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting
                        ? 'Processing...'
                        : 'Confirm Stock Receiving'}
                    </button>
                  </div>
                </>
              )}
            </form>
          )}
        </div>

        {/* Receiving history */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-slate-800">
              Stock Receiving History
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Previous deliveries recorded against purchase orders.
            </p>
          </div>

          {receivingRecords.length === 0 ? (
            <div className="rounded-lg bg-slate-50 p-6 text-center text-sm text-slate-500">
              No stock receiving records available yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Receiving ID</th>
                    <th className="px-4 py-3">Purchase Order</th>
                    <th className="px-4 py-3">Supplier</th>
                    <th className="px-4 py-3">Received Date</th>
                    <th className="px-4 py-3">Received By</th>
                    <th className="px-4 py-3 text-right">Total Value</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {[...receivingRecords]
                    .reverse()
                    .map((record) => (
                      <tr key={record.id}>
                        <td className="px-4 py-3 font-medium text-blue-700">
                          {record.id}
                        </td>

                        <td className="px-4 py-3 text-slate-700">
                          {record.purchaseOrderId}
                        </td>

                        <td className="px-4 py-3 text-slate-700">
                          {record.supplierName}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {formatDate(record.receivedAt)}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {record.receivedBy}
                        </td>

                        <td className="px-4 py-3 text-right font-medium text-slate-800">
                          {inventoryMoney(record.totalAmount)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
