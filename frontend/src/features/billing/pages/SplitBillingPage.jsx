
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Users,
  Plus,
  Minus,
  Pencil,
  Receipt,
  CreditCard,
  Banknote,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  ClipboardList,
  X,
} from 'lucide-react'

import Button from '../../../components/common/Button'
import StatusBadge from '../../../components/common/StatusBadge'

import {
  readBillingOrders,
  saveBillingOrders,
  calculateBill,
  money,
} from '../data/billingStore'

const inputClass =
  'h-[42px] w-full rounded-md border border-input-border bg-white px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10'

const samplePayerNames = [
  'Sachini Perera',
  'Dilshan Kumara',
  'Nadeesha Fernando',
  'Tharindu Jayasinghe',
]

function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100
}

// Create the initial split information for an order.
function createInitialSplit(order) {
  const bill = calculateBill(order)
  const paid = Math.min(bill.paid, bill.total)
  const remaining = Math.max(bill.total - paid, 0)

  const primaryPayer = {
    id: `${order.id}-payer-main`,
    name: order.customer,
    allocatedAmount: paid > 0 ? paid : bill.total,
    paidAmount: paid,
    paymentIds: (order.payments || []).map((payment) => payment.id),
    itemAllocations: [],
  }

  const payers = [primaryPayer]

  // Reproduce the sample three-payer example in the supplied design.
  // The amounts are calculated from the actual bill, not hardcoded.
  if (order.id === 'ORD-2046' && remaining > 0.005) {
    const firstShare = roundMoney(remaining / 2)
    const secondShare = roundMoney(remaining - firstShare)

    payers.push(
      {
        id: `${order.id}-payer-sachini`,
        name: 'Sachini Perera',
        allocatedAmount: firstShare,
        paidAmount: 0,
        paymentIds: [],
        itemAllocations: [],
      },
      {
        id: `${order.id}-payer-dilshan`,
        name: 'Dilshan Kumara',
        allocatedAmount: secondShare,
        paidAmount: 0,
        paymentIds: [],
        itemAllocations: [],
      },
    )
  }

  return {
    mode: 'equal',
    payers,
  }
}

function ensureSplitData(order) {
  if (
    order.splitBilling &&
    Array.isArray(order.splitBilling.payers)
  ) {
    return order
  }

  return {
    ...order,
    splitBilling: createInitialSplit(order),
  }
}

function getPayerStatus(payer) {
  const remaining = Math.max(
    Number(payer.allocatedAmount || 0) -
      Number(payer.paidAmount || 0),
    0,
  )

  if (remaining <= 0.005) return 'Settled'
  if (payer.paidAmount > 0) return 'Partial'
  return 'Due'
}

function getPayerRemaining(payer) {
  return Math.max(
    roundMoney(payer.allocatedAmount) -
      roundMoney(payer.paidAmount),
    0,
  )
}

function Modal({ title, onClose, children, wide = false }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`max-h-[90vh] w-full overflow-y-auto rounded-xl bg-white shadow-xl ${
          wide ? 'max-w-2xl' : 'max-w-lg'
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

function SummaryRow({ label, value, valueClass = '', strong = false }) {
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

export default function SplitBillingPage() {
  const navigate = useNavigate()
  const { orderId } = useParams()

  // Load and initialise split information for saved orders.
  const [orders, setOrders] = useState(() =>
    readBillingOrders().map(ensureSplitData)
  )

  const [selectedId, setSelectedId] = useState(
    orderId || 'ORD-2046'
  )

  const [modal, setModal] = useState(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const [payerName, setPayerName] = useState('')
  const [editingPayerId, setEditingPayerId] = useState(null)
  const [allocationAmount, setAllocationAmount] = useState('')
  const [itemQuantities, setItemQuantities] = useState({})

  const [payingPayerId, setPayingPayerId] = useState(null)
  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    date: new Date().toISOString().slice(0, 10),
    method: 'Cash',
    cashReceived: '',
    reference: '',
  })

  // Persist split information and payments.
  useEffect(() => {
    saveBillingOrders(orders)
  }, [orders])

  // Only unpaid and partially paid orders can be split.
  const eligibleOrders = useMemo(
    () =>
      orders.filter(
        (order) => calculateBill(order).remaining > 0.005
      ),
    [orders]
  )

  const selectedOrder =
    orders.find((order) => order.id === selectedId) ||
    eligibleOrders.find((order) => order.id === orderId) ||
    eligibleOrders[0] ||
    orders.find((order) => order.id === orderId) ||
    null

  const bill = selectedOrder
    ? calculateBill(selectedOrder)
    : null

  const split = selectedOrder?.splitBilling || {
    mode: 'equal',
    payers: [],
  }

  const payers = split.payers || []

  const totalAllocated = roundMoney(
    payers.reduce(
      (sum, payer) =>
        sum + Number(payer.allocatedAmount || 0),
      0
    )
  )

  const totalPayerPaid = roundMoney(
    payers.reduce(
      (sum, payer) =>
        sum + Number(payer.paidAmount || 0),
      0
    )
  )

  const unallocatedAmount = roundMoney(
    (bill?.total || 0) - totalAllocated
  )

  const overAllocated = totalAllocated > (bill?.total || 0) + 0.005

  const allocationValid =
    bill &&
    Math.abs(totalAllocated - bill.total) <= 0.005

  const validationMessage = overAllocated
    ? 'Allocated amount exceeds the original bill.'
    : allocationValid
      ? `Allocated total matches the order bill (${money(bill.total)}).`
      : `${money(Math.max(unallocatedAmount, 0))} is still unallocated.`

  // Update one order's split data.
  function updateSplit(updatedSplit) {
    if (!selectedOrder) return

    setOrders((current) =>
      current.map((order) =>
        order.id === selectedOrder.id
          ? { ...order, splitBilling: updatedSplit }
          : order
      )
    )

    setNotice('')
    setError('')
  }

  // Add a new payer.
  function addPayer(event) {
    event.preventDefault()

    const name = payerName.trim()

    if (!name) {
      setError('Please enter the payer name.')
      return
    }

    const duplicate = payers.some(
      (payer) =>
        payer.name.trim().toLowerCase() === name.toLowerCase()
    )

    if (duplicate) {
      setError('This payer has already been added.')
      return
    }

    const newPayer = {
      id: `${selectedOrder.id}-payer-${Date.now()}`,
      name,
      allocatedAmount: 0,
      paidAmount: 0,
      paymentIds: [],
      itemAllocations: [],
    }

    updateSplit({
      ...split,
      payers: [...payers, newPayer],
    })

    setPayerName('')
    setModal(null)
    setNotice(`${name} was added successfully.`)
  }

  // Divide the unpaid allocation pool equally between unpaid payers.
  function applyEqualSplit() {
    if (!bill || payers.length === 0) {
      setNotice('Add at least one payer before splitting the bill.')
      return
    }

    const lockedPayers = payers.filter(
      (payer) => Number(payer.paidAmount || 0) > 0.005
    )

    const availablePayers = payers.filter(
      (payer) => Number(payer.paidAmount || 0) <= 0.005
    )

    const lockedAllocation = lockedPayers.reduce(
      (sum, payer) =>
        sum +
        Math.max(
          Number(payer.allocatedAmount || 0),
          Number(payer.paidAmount || 0)
        ),
      0
    )

    const availableCents = Math.round(
      (bill.total - lockedAllocation) * 100
    )

    if (availableCents < 0) {
      setNotice(
        'Existing payer allocations exceed the available bill amount.'
      )
      return
    }

    if (availablePayers.length === 0) {
      setNotice('There are no unpaid payers available for equal splitting.')
      return
    }

    const shareCents = Math.floor(
      availableCents / availablePayers.length
    )

    let usedCents = 0

    const updatedPayers = payers.map((payer) => {
      if (Number(payer.paidAmount || 0) > 0.005) {
        return {
          ...payer,
          allocatedAmount: roundMoney(
            Math.max(
              Number(payer.allocatedAmount || 0),
              Number(payer.paidAmount || 0)
            )
          ),
        }
      }

      const isLast = availablePayers[
        availablePayers.length - 1
      ].id === payer.id

      const cents = isLast
        ? availableCents - usedCents
        : shareCents

      usedCents += cents

      return {
        ...payer,
        allocatedAmount: cents / 100,
        itemAllocations: [],
      }
    })

    updateSplit({
      mode: 'equal',
      payers: updatedPayers,
    })

    setNotice('Equal split allocations have been calculated.')
  }

  // Change the selected split method.
  function changeMode(mode) {
    if (mode === 'equal') {
      applyEqualSplit()
      return
    }

    updateSplit({
      ...split,
      mode,
    })

    if (mode === 'item') {
      setNotice(
        'Assign item quantities to each payer using Edit Allocation.'
      )
    } else {
      setNotice(
        'Set each payer amount manually using Edit Allocation.'
      )
    }
  }

  // Open the allocation editor.
  function openEditAllocation(payer) {
    setEditingPayerId(payer.id)

    setAllocationAmount(
      Number(payer.allocatedAmount || 0).toFixed(2)
    )

    const quantities = {}

    for (const item of selectedOrder.items) {
      const existing = payer.itemAllocations?.find(
        (allocation) => allocation.itemId === item.id
      )

      quantities[item.id] = existing?.qty || 0
    }

    setItemQuantities(quantities)
    setError('')
    setModal('allocation')
  }

  // Save custom or item-based allocation.
  function saveAllocation(event) {
    event.preventDefault()

    const payer = payers.find(
      (item) => item.id === editingPayerId
    )

    if (!payer || !bill) return

    let newAllocation = Number(allocationAmount)
    let newItemAllocations = []

    if (split.mode === 'item') {
      let allocatedSubtotal = 0
      let orderSubtotal = 0

      for (const item of selectedOrder.items) {
        orderSubtotal += item.unitPrice * item.qty

        const requestedQty = Number(
          itemQuantities[item.id] || 0
        )

        const allocatedToOthers = payers
          .filter((other) => other.id !== payer.id)
          .reduce((sum, other) => {
            const allocation = other.itemAllocations?.find(
              (entry) => entry.itemId === item.id
            )

            return sum + Number(allocation?.qty || 0)
          }, 0)

        const availableQty = item.qty - allocatedToOthers

        if (
          !Number.isInteger(requestedQty) ||
          requestedQty < 0 ||
          requestedQty > availableQty
        ) {
          setError(
            `Invalid quantity for ${item.name}. Available quantity: ${availableQty}.`
          )
          return
        }

        if (requestedQty > 0) {
          allocatedSubtotal += item.unitPrice * requestedQty

          newItemAllocations.push({
            itemId: item.id,
            qty: requestedQty,
          })
        }
      }

      // Allocate discount, service charge and tax proportionally
      // according to the payer's share of item subtotal.
      newAllocation =
        orderSubtotal > 0
          ? roundMoney(
              bill.total *
                (allocatedSubtotal / orderSubtotal)
            )
          : 0
    } else {
      if (
        !Number.isFinite(newAllocation) ||
        newAllocation < 0
      ) {
        setError('Enter a valid allocation amount.')
        return
      }

      newAllocation = roundMoney(newAllocation)
    }

    if (
      newAllocation + 0.005 <
      Number(payer.paidAmount || 0)
    ) {
      setError(
        'The allocation cannot be lower than the amount this payer has already paid.'
      )
      return
    }

    const otherAllocations = payers
      .filter((other) => other.id !== payer.id)
      .reduce(
        (sum, other) =>
          sum + Number(other.allocatedAmount || 0),
        0
      )

    if (otherAllocations + newAllocation > bill.total + 0.005) {
      setError(
        'This allocation would exceed the original bill amount.'
      )
      return
    }

    const updatedPayers = payers.map((item) =>
      item.id === payer.id
        ? {
            ...item,
            allocatedAmount: newAllocation,
            itemAllocations:
              split.mode === 'item'
                ? newItemAllocations
                : [],
          }
        : item
    )

    updateSplit({
      ...split,
      mode: split.mode === 'equal' ? 'custom' : split.mode,
      payers: updatedPayers,
    })

    setModal(null)
    setEditingPayerId(null)
    setError('')
    setNotice(`${payer.name}'s allocation was updated.`)
  }

  // Remove a payer if no payment has been recorded for them.
  function removePayer(payerId) {
    const payer = payers.find((item) => item.id === payerId)

    if (!payer) return

    if (Number(payer.paidAmount || 0) > 0.005) {
      setNotice(
        'A payer with recorded payments cannot be removed.'
      )
      return
    }

    const confirmed = window.confirm(
      `Remove ${payer.name} from this split bill?`
    )

    if (!confirmed) return

    updateSplit({
      ...split,
      payers: payers.filter((item) => item.id !== payerId),
    })

    setNotice(`${payer.name} was removed.`)
  }

  // Open the Pay Share modal.
  function openPayShare(payer) {
    const remaining = getPayerRemaining(payer)

    if (remaining <= 0.005) {
      setNotice(`${payer.name}'s share is already settled.`)
      return
    }

    setPayingPayerId(payer.id)

    setPaymentForm({
      amount: remaining.toFixed(2),
      date: new Date().toISOString().slice(0, 10),
      method: 'Cash',
      cashReceived: remaining.toFixed(2),
      reference: '',
    })

    setError('')
    setModal('payment')
  }

  function updatePaymentForm(field, value) {
    setPaymentForm((current) => ({
      ...current,
      [field]: value,
    }))

    setError('')
  }

  // Record payment for an individual payer.
  function confirmSharePayment(event) {
    event.preventDefault()

    const payer = payers.find(
      (item) => item.id === payingPayerId
    )

    if (!payer || !bill) return

    const amount = roundMoney(Number(paymentForm.amount))
    const cashReceived = roundMoney(
      Number(paymentForm.cashReceived)
    )

    const payerRemaining = getPayerRemaining(payer)

    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Enter a valid payment amount.')
      return
    }

    if (amount > payerRemaining + 0.005) {
      setError('Payment cannot exceed this payer’s remaining share.')
      return
    }

    if (amount > bill.remaining + 0.005) {
      setError('Payment cannot exceed the order’s remaining balance.')
      return
    }

    if (!paymentForm.date) {
      setError('Select a payment date.')
      return
    }

    if (
      paymentForm.method === 'Cash' &&
      (!Number.isFinite(cashReceived) || cashReceived < amount)
    ) {
      setError(
        'Cash received must be equal to or greater than the payment amount.'
      )
      return
    }

    const transactionId = `TXN-${Date.now()}`

    const transaction = {
      id: transactionId,
      amount,
      method: paymentForm.method,
      date: paymentForm.date,
      reference: paymentForm.reference.trim() || transactionId,
      payerId: payer.id,
      payerName: payer.name,
      ...(paymentForm.method === 'Cash'
        ? {
            cashReceived,
            change: roundMoney(cashReceived - amount),
          }
        : {}),
    }

    const updatedOrders = orders.map((item) => {
      if (item.id !== selectedOrder.id) return item

      const currentSplit = item.splitBilling || split
      const currentBill = calculateBill(item)

      return {
        ...item,

        paidAmount: Math.min(
          currentBill.total,
          currentBill.paid + amount
        ),

        payments: [
          ...(item.payments || []),
          transaction,
        ],

        splitBilling: {
          ...currentSplit,

          payers: currentSplit.payers.map((currentPayer) =>
            currentPayer.id === payer.id
              ? {
                  ...currentPayer,
                  paidAmount: roundMoney(
                    Number(currentPayer.paidAmount || 0) + amount
                  ),
                  paymentIds: [
                    ...(currentPayer.paymentIds || []),
                    transactionId,
                  ],
                }
              : currentPayer
          ),
        },
      }
    })

    setOrders(updatedOrders)
    saveBillingOrders(updatedOrders)

    setModal(null)
    setPayingPayerId(null)
    setError('')
    setNotice(
      `${money(amount)} payment recorded for ${payer.name}.`
    )
  }

  // Display transactions that belong to each payer.
  function getPayerPayments(payer) {
    return (selectedOrder.payments || []).filter(
      (payment) =>
        payment.payerId === payer.id ||
        (payer.paymentIds || []).includes(payment.id)
    )
  }

  function viewPayerReceipt(payer) {
    const payerPayments = getPayerPayments(payer)
    const latestPayment = payerPayments[payerPayments.length - 1]

    if (!latestPayment) {
      setNotice('No receipt is available for this payer yet.')
      return
    }

    navigate(
        `/billing/invoices/${selectedOrder.id}?receipt=${encodeURIComponent(
            latestPayment.id
        )}`
        )
  }

  // Overall payment information.
  const allTransactions = selectedOrder?.payments || []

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
              className="rounded-md border border-divider p-2 hover:bg-slate-50"
            >
              <ArrowLeft size={19} />
            </button>

            <div>
              <h1 className="text-main-heading font-semibold">
                Split Billing &amp; Partial Payments
              </h1>

              <p className="text-label text-muted">
                Home / Sales &amp; Billing /
                <span className="ml-1 font-medium text-primary">
                  Split Billing
                </span>
              </p>
            </div>
          </div>

          <span className="rounded-md bg-primary px-3 py-2 text-xs font-semibold tracking-wider text-white">
            DINEFLOW
          </span>

        </div>
      </header>

      <main className="mx-auto max-w-[1480px] space-y-5 p-5 lg:p-7">

        {/* Notification */}
        {notice && (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-primary/20 bg-primary-light px-4 py-3 text-sm text-primary-dark">
            <span>{notice}</span>

            <button
              type="button"
              onClick={() => setNotice('')}
              aria-label="Dismiss notification"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Order selector and bill summary */}
        <section className="grid grid-cols-1 items-center gap-5 rounded-xl border border-divider bg-white p-5 xl:grid-cols-[minmax(280px,1.3fr)_repeat(3,minmax(150px,1fr))]">

          <div>
            <label
              htmlFor="split-order"
              className="mb-2 block text-label font-medium"
            >
              Select Unpaid / Partial Order
            </label>

            <select
              id="split-order"
              value={selectedOrder?.id || ''}
              onChange={(event) => {
                setSelectedId(event.target.value)
                setNotice('')
                setError('')
              }}
              className={inputClass}
              disabled={eligibleOrders.length === 0}
            >
              {eligibleOrders.map((order) => {
                const currentBill = calculateBill(order)
                const currentStatus =
                  currentBill.paid > 0 ? 'Partial' : 'Unpaid'

                return (
                  <option key={order.id} value={order.id}>
                    {order.id} · {order.customer} ·{' '}
                    {order.table} ({currentStatus})
                  </option>
                )
              })}
            </select>
          </div>

          {selectedOrder && bill && (
            <>
              <div>
                <p className="text-xs text-muted">Original Bill</p>
                <p className="mt-1 text-lg font-semibold">
                  {money(bill.total)}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted">Previously Paid</p>
                <p className="mt-1 text-lg font-semibold text-success">
                  {money(bill.paid)}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted">Remaining Balance</p>
                <p className="mt-1 text-lg font-semibold text-danger">
                  {money(bill.remaining)}
                </p>
              </div>
            </>
          )}

        </section>

        {!selectedOrder || !bill ? (
          <section className="rounded-xl border border-divider bg-white p-10 text-center">
            <CheckCircle2
              size={36}
              className="mx-auto mb-3 text-success"
            />

            <h2 className="text-lg font-semibold">
              No Outstanding Orders
            </h2>

            <p className="mt-2 text-sm text-muted">
              There are no unpaid or partially paid orders available for splitting.
            </p>

            <Button
              className="mt-5"
              onClick={() => navigate('/billing')}
            >
              Back to Billing
            </Button>
          </section>
        ) : (
          <>
            {/* Split method controls */}
            <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

              <div className="flex flex-wrap gap-2">

                <button
                  type="button"
                  onClick={() => changeMode('equal')}
                  className={`h-10 rounded-md border px-4 text-sm font-medium transition-colors ${
                    split.mode === 'equal'
                      ? 'border-primary bg-primary text-white'
                      : 'border-input-border bg-white text-body-text hover:bg-slate-50'
                  }`}
                >
                  Equal Split
                </button>

                <button
                  type="button"
                  onClick={() => changeMode('item')}
                  className={`h-10 rounded-md border px-4 text-sm font-medium transition-colors ${
                    split.mode === 'item'
                      ? 'border-primary bg-primary text-white'
                      : 'border-input-border bg-white text-body-text hover:bg-slate-50'
                  }`}
                >
                  Item-Based Split
                </button>

                <button
                  type="button"
                  onClick={() => changeMode('custom')}
                  className={`h-10 rounded-md border px-4 text-sm font-medium transition-colors ${
                    split.mode === 'custom'
                      ? 'border-primary bg-primary text-white'
                      : 'border-input-border bg-white text-body-text hover:bg-slate-50'
                  }`}
                >
                  Custom Amount Split
                </button>

              </div>

              <Button
                icon={<Plus />}
                onClick={() => {
                  setPayerName('')
                  setError('')
                  setModal('add-payer')
                }}
              >
                Add Payer
              </Button>

            </section>

            {/* Split method explanation */}
            <div className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800">
              {split.mode === 'equal' && (
                <p>
                  <strong>Equal Split:</strong> The remaining bill
                  allocation is divided equally between payers who have
                  not made a payment. Existing paid allocations are
                  preserved.
                </p>
              )}

              {split.mode === 'item' && (
                <p>
                  <strong>Item-Based Split:</strong> Edit each payer's
                  allocation and assign food or beverage quantities.
                  Associated charges are distributed proportionally.
                </p>
              )}

              {split.mode === 'custom' && (
                <p>
                  <strong>Custom Amount Split:</strong> Enter a specific
                  allocation amount for each payer. The combined
                  allocation cannot exceed the original bill.
                </p>
              )}
            </div>

            {/* Payer cards */}
            {payers.length > 0 ? (
              <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

                {payers.map((payer) => {
                  const payerRemaining = getPayerRemaining(payer)
                  const payerStatus = getPayerStatus(payer)
                  const payerPayments = getPayerPayments(payer)

                  return (
                    <article
                      key={payer.id}
                      className="rounded-xl border border-divider bg-white p-5"
                    >

                      <div className="mb-3 flex items-start justify-between gap-3">

                        <div className="flex min-w-0 items-center gap-2">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary">
                            <Users size={18} />
                          </div>

                          <div className="min-w-0">
                            <h3 className="break-words text-sm font-semibold">
                              {payer.name}
                            </h3>

                            <p className="text-xs text-muted">
                              {payerPayments.length}{' '}
                              {payerPayments.length === 1
                                ? 'payment'
                                : 'payments'}
                            </p>
                          </div>
                        </div>

                        <StatusBadge
                          label={payerStatus}
                          variant={
                            payerStatus === 'Settled'
                              ? 'success'
                              : payerStatus === 'Partial'
                                ? 'warning'
                                : 'neutral'
                          }
                        />

                      </div>

                      {/* Assigned items */}
                      {payer.itemAllocations?.length > 0 && (
                        <div className="mb-3 rounded-md bg-slate-50 p-3">
                          <p className="mb-2 text-xs font-medium text-muted">
                            Assigned Items
                          </p>

                          {payer.itemAllocations.map((allocation) => {
                            const item = selectedOrder.items.find(
                              (entry) =>
                                entry.id === allocation.itemId
                            )

                            if (!item) return null

                            return (
                              <div
                                key={allocation.itemId}
                                className="flex justify-between gap-2 text-xs"
                              >
                                <span>{allocation.qty}x {item.name}</span>
                                <span className="font-medium">
                                  {money(
                                    item.unitPrice * allocation.qty
                                  )}
                                </span>
                              </div>
                            )
                          })}
                        </div>
                      )}

                      <div className="space-y-3 border-t border-divider pt-3">
                        <SummaryRow
                          label="Allocated"
                          value={money(payer.allocatedAmount)}
                        />

                        <SummaryRow
                          label="Paid"
                          value={money(payer.paidAmount)}
                          valueClass="text-success"
                        />

                        <SummaryRow
                          label="Remaining"
                          value={money(payerRemaining)}
                          valueClass={
                            payerRemaining > 0
                              ? 'text-danger'
                              : 'text-success'
                          }
                          strong
                        />
                      </div>

                      {/* Payer actions */}
                      <div className="mt-5 flex flex-wrap gap-2 border-t border-divider pt-4">

                        {payerPayments.length > 0 && (
                          <Button
                            variant="secondary"
                            className="flex-1"
                            icon={<Receipt />}
                            onClick={() => viewPayerReceipt(payer)}
                          >
                            View Receipt
                          </Button>
                        )}

                        {payerRemaining > 0.005 && (
                          <Button
                            className="flex-1"
                            onClick={() => openPayShare(payer)}
                          >
                            Pay Share
                          </Button>
                        )}

                        <Button
                          variant="secondary"
                          icon={<Pencil />}
                          className="flex-1"
                          onClick={() => openEditAllocation(payer)}
                        >
                          Edit Allocation
                        </Button>

                        {Number(payer.paidAmount || 0) <= 0.005 && (
                          <button
                            type="button"
                            onClick={() => removePayer(payer.id)}
                            className="rounded-md px-3 py-2 text-xs font-medium text-danger hover:bg-red-50"
                          >
                            Remove
                          </button>
                        )}

                      </div>

                    </article>
                  )
                })}

              </section>
            ) : (
              <section className="rounded-xl border border-divider bg-white p-8 text-center">
                <p className="text-sm text-muted">
                  No payers have been added. Add a payer to start splitting this bill.
                </p>
              </section>
            )}

            {/* Individual payer transaction records */}
            <section className="overflow-hidden rounded-xl border border-divider bg-white">

              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-divider px-5 py-4">

                <div>
                  <h2 className="text-section-heading font-semibold">
                    Individual Payer &amp; Transaction Records
                  </h2>

                  <p className="mt-1 text-xs text-muted">
                    All recorded payments for {selectedOrder.id}
                  </p>
                </div>

                <span className="text-xs text-muted">
                  {allTransactions.length}{' '}
                  {allTransactions.length === 1
                    ? 'Payment Recorded'
                    : 'Payments Recorded'}
                </span>

              </div>

              {allTransactions.length > 0 ? (
                <div className="overflow-x-auto">

                  <table className="w-full min-w-[750px] text-sm">

                    <thead className="bg-table-header text-left">
                      <tr>
                        <th className="px-5 py-3 font-medium">
                          Transaction ID
                        </th>

                        <th className="px-5 py-3 font-medium">
                          Payer
                        </th>

                        <th className="px-5 py-3 font-medium">
                          Method
                        </th>

                        <th className="px-5 py-3 text-right font-medium">
                          Amount Paid
                        </th>

                        <th className="px-5 py-3 text-center font-medium">
                          Receipt
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {allTransactions.map((payment) => (
                        <tr
                          key={payment.id}
                          className="border-t border-divider hover:bg-slate-50"
                        >

                          <td className="px-5 py-4 font-medium text-primary">
                            {payment.id}
                          </td>

                          <td className="px-5 py-4">
                            {payment.payerName || selectedOrder.customer}
                          </td>

                          <td className="px-5 py-4 text-muted">
                            {payment.method}
                          </td>

                          <td className="px-5 py-4 text-right font-semibold text-success">
                            {money(payment.amount)}
                          </td>

                          <td className="px-5 py-4 text-center">
                            <button
                              type="button"
                              onClick={() =>
                                navigate(
                                  `/billing/invoices/${selectedOrder.id}?receipt=${encodeURIComponent(
                                    payment.id
                                    )}`
                                )
                              }
                              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                            >
                              <Receipt size={15} />
                              Receipt
                            </button>
                          </td>

                        </tr>
                      ))}
                    </tbody>

                  </table>

                </div>
              ) : (
                <div className="p-8 text-center text-sm text-muted">
                  No payment transactions have been recorded.
                </div>
              )}

            </section>

            {/* Allocation validation and overall summary */}
            <section className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)]">

              <div className="rounded-xl border border-divider bg-white p-5">

                <div className="flex items-center gap-2">
                  {allocationValid ? (
                    <CheckCircle2
                      size={20}
                      className="text-success"
                    />
                  ) : (
                    <AlertCircle
                      size={20}
                      className="text-warning"
                    />
                  )}

                  <h2 className="text-section-heading font-semibold">
                    Allocation Validation
                  </h2>
                </div>

                <p
                  className={`mt-3 text-sm ${
                    allocationValid
                      ? 'text-success'
                      : 'text-muted'
                  }`}
                >
                  {validationMessage}
                </p>

                <div className="mt-4 space-y-3 border-t border-divider pt-4">

                  <SummaryRow
                    label="Original Bill"
                    value={money(bill.total)}
                  />

                  <SummaryRow
                    label="Total Allocated"
                    value={money(totalAllocated)}
                    valueClass={
                      overAllocated
                        ? 'text-danger'
                        : 'text-body-text'
                    }
                  />

                  <SummaryRow
                    label="Unallocated Amount"
                    value={money(Math.max(unallocatedAmount, 0))}
                    valueClass={
                      unallocatedAmount > 0.005
                        ? 'text-warning'
                        : 'text-success'
                    }
                  />

                </div>

              </div>

              <div className="rounded-xl border border-divider bg-white p-5">

                <div className="flex items-center gap-2">
                  <ClipboardList
                    size={19}
                    className="text-primary"
                  />

                  <h2 className="text-section-heading font-semibold">
                    Overall Bill Summary
                  </h2>
                </div>

                <div className="mt-4 space-y-3">

                  <SummaryRow
                    label="Original Bill"
                    value={money(bill.total)}
                  />

                  <SummaryRow
                    label="Allocated"
                    value={money(totalAllocated)}
                  />

                  <SummaryRow
                    label="Total Paid"
                    value={money(bill.paid)}
                    valueClass="text-success"
                  />

                  <SummaryRow
                    label="Remaining Due"
                    value={money(bill.remaining)}
                    valueClass="text-danger"
                    strong
                  />

                  <div className="border-t border-divider pt-3">
                    <SummaryRow
                      label="Payers"
                      value={String(payers.length)}
                    />

                    <SummaryRow
                      label="Settled Payers"
                      value={String(
                        payers.filter(
                          (payer) =>
                            getPayerStatus(payer) === 'Settled'
                        ).length
                      )}
                      valueClass="text-success"
                    />
                  </div>

                </div>

              </div>

            </section>
          </>
        )}

      </main>

      {/* Add payer modal */}
      {modal === 'add-payer' && (
        <Modal
          title="Add Payer"
          onClose={() => setModal(null)}
        >
          <form onSubmit={addPayer} className="space-y-4">

            <label className="block">
              <span className="mb-2 block text-label font-medium">
                Payer Name
              </span>

              <input
                value={payerName}
                onChange={(event) => {
                  setPayerName(event.target.value)
                  setError('')
                }}
                placeholder="Enter payer name"
                className={inputClass}
                required
                autoFocus
              />
            </label>

            <div>
              <p className="mb-2 text-xs text-muted">
                Suggested names
              </p>

              <div className="flex flex-wrap gap-2">
                {samplePayerNames.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => {
                      setPayerName(name)
                      setError('')
                    }}
                    className="rounded-full border border-divider px-3 py-1.5 text-xs hover:border-primary hover:bg-primary/5"
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <p role="alert" className="text-sm text-danger">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 border-t border-divider pt-4">

              <Button
                type="button"
                variant="secondary"
                onClick={() => setModal(null)}
              >
                Cancel
              </Button>

              <Button type="submit" icon={<Plus />}>
                Add Payer
              </Button>

            </div>

          </form>
        </Modal>
      )}

      {/* Edit allocation modal */}
      {modal === 'allocation' && (
        <Modal
          title="Edit Payer Allocation"
          onClose={() => setModal(null)}
          wide
        >
          {(() => {
            const payer = payers.find(
              (item) => item.id === editingPayerId
            )

            if (!payer) return null

            return (
              <form onSubmit={saveAllocation} className="space-y-5">

                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-xs text-muted">Payer</p>
                  <p className="mt-1 font-semibold">
                    {payer.name}
                  </p>

                  <p className="mt-2 text-xs text-muted">
                    Already paid: {money(payer.paidAmount)}
                  </p>
                </div>

                {split.mode === 'item' ? (
                  <div>
                    <h3 className="mb-3 text-sm font-semibold">
                      Assign Food &amp; Beverage Items
                    </h3>

                    <div className="overflow-x-auto rounded-lg border border-divider">

                      <table className="w-full min-w-[500px] text-sm">

                        <thead className="bg-table-header text-left">
                          <tr>
                            <th className="p-3 font-medium">Item</th>
                            <th className="p-3 text-right font-medium">
                              Unit Price
                            </th>
                            <th className="p-3 text-center font-medium">
                              Available Qty
                            </th>
                            <th className="p-3 text-center font-medium">
                              Assign Qty
                            </th>
                          </tr>
                        </thead>

                        <tbody>
                          {selectedOrder.items.map((item) => {
                            const allocatedToOthers = payers
                              .filter(
                                (other) =>
                                  other.id !== payer.id
                              )
                              .reduce((sum, other) => {
                                const allocation =
                                  other.itemAllocations?.find(
                                    (entry) =>
                                      entry.itemId === item.id
                                  )

                                return (
                                  sum +
                                  Number(allocation?.qty || 0)
                                )
                              }, 0)

                            const availableQty =
                              item.qty - allocatedToOthers

                            return (
                              <tr
                                key={item.id}
                                className="border-t border-divider"
                              >
                                <td className="p-3 font-medium">
                                  {item.name}
                                </td>

                                <td className="p-3 text-right">
                                  {money(item.unitPrice)}
                                </td>

                                <td className="p-3 text-center">
                                  {availableQty}
                                </td>

                                <td className="p-3">
                                  <input
                                    type="number"
                                    min="0"
                                    max={availableQty}
                                    step="1"
                                    value={
                                      itemQuantities[item.id] ?? 0
                                    }
                                    onChange={(event) =>
                                      setItemQuantities(
                                        (current) => ({
                                          ...current,
                                          [item.id]: event.target.value,
                                        })
                                      )
                                    }
                                    className={`${inputClass} w-24`}
                                  />
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>

                      </table>
                    </div>

                    <p className="mt-3 text-xs text-muted">
                      Item quantities already assigned to other payers
                      are not available for selection.
                    </p>
                  </div>
                ) : (
                  <label className="block">
                    <span className="mb-2 block text-label font-medium">
                      Allocated Amount (LKR)
                    </span>

                    <input
                      type="number"
                      min={payer.paidAmount || 0}
                      max={bill.total}
                      step="0.01"
                      value={allocationAmount}
                      onChange={(event) =>
                        setAllocationAmount(event.target.value)
                      }
                      className={inputClass}
                      required
                    />

                    <span className="mt-1 block text-xs text-muted">
                      The allocation must cover the amount already paid
                      and cannot make the total allocations exceed the bill.
                    </span>
                  </label>
                )}

                {error && (
                  <p role="alert" className="text-sm text-danger">
                    {error}
                  </p>
                )}

                <div className="flex justify-end gap-2 border-t border-divider pt-4">

                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setModal(null)}
                  >
                    Cancel
                  </Button>

                  <Button type="submit">
                    Save Allocation
                  </Button>

                </div>

              </form>
            )
          })()}
        </Modal>
      )}

      {/* Pay share modal */}
      {modal === 'payment' && (
        <Modal
          title="Pay Payer Share"
          onClose={() => setModal(null)}
        >
          {(() => {
            const payer = payers.find(
              (item) => item.id === payingPayerId
            )

            if (!payer) return null

            const payerRemaining = getPayerRemaining(payer)
            const amount = Number(paymentForm.amount || 0)
            const cash = Number(paymentForm.cashReceived || 0)

            return (
              <form
                onSubmit={confirmSharePayment}
                className="space-y-4"
              >

                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-xs text-muted">Payer</p>

                  <p className="mt-1 font-semibold">
                    {payer.name}
                  </p>

                  <div className="mt-3 space-y-2">
                    <SummaryRow
                      label="Allocated"
                      value={money(payer.allocatedAmount)}
                    />

                    <SummaryRow
                      label="Previously Paid"
                      value={money(payer.paidAmount)}
                      valueClass="text-success"
                    />

                    <SummaryRow
                      label="Remaining Share"
                      value={money(payerRemaining)}
                      valueClass="text-danger"
                      strong
                    />
                  </div>
                </div>

                <label className="block">
                  <span className="mb-2 block text-label font-medium">
                    Payment Amount (LKR)
                  </span>

                  <input
                    type="number"
                    min="0.01"
                    max={Math.min(
                      payerRemaining,
                      bill.remaining
                    )}
                    step="0.01"
                    required
                    value={paymentForm.amount}
                    onChange={(event) =>
                      updatePaymentForm(
                        'amount',
                        event.target.value
                      )
                    }
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-label font-medium">
                    Payment Date
                  </span>

                  <input
                    type="date"
                    required
                    value={paymentForm.date}
                    onChange={(event) =>
                      updatePaymentForm('date', event.target.value)
                    }
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-label font-medium">
                    Payment Method
                  </span>

                  <select
                    value={paymentForm.method}
                    onChange={(event) =>
                      updatePaymentForm('method', event.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="Cash">Cash</option>
                    <option value="Card (Simulated)">
                      Card (Simulated)
                    </option>
                    <option value="Digital Payment">
                      Digital Payment
                    </option>
                  </select>
                </label>

                {paymentForm.method === 'Cash' && (
                  <div>
                    <label className="block">
                      <span className="mb-2 block text-label font-medium">
                        Cash Received (LKR)
                      </span>

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={paymentForm.cashReceived}
                        onChange={(event) =>
                          updatePaymentForm(
                            'cashReceived',
                            event.target.value
                          )
                        }
                        className={inputClass}
                      />
                    </label>

                    <div className="mt-3 flex justify-between rounded-md bg-green-50 p-3 text-sm">
                      <span>Change Due</span>

                      <span className="font-semibold text-success">
                        {money(Math.max(cash - amount, 0))}
                      </span>
                    </div>
                  </div>
                )}

                <label className="block">
                  <span className="mb-2 block text-label font-medium">
                    Transaction Reference
                  </span>

                  <input
                    value={paymentForm.reference}
                    onChange={(event) =>
                      updatePaymentForm(
                        'reference',
                        event.target.value
                      )
                    }
                    placeholder="Optional reference"
                    className={inputClass}
                  />
                </label>

                {paymentForm.method !== 'Cash' && (
                  <p className="rounded-md bg-blue-50 p-3 text-xs text-blue-800">
                    This is a simulated payment method. No real card or
                    digital transaction will be processed.
                  </p>
                )}

                {error && (
                  <p role="alert" className="text-sm text-danger">
                    {error}
                  </p>
                )}

                <div className="flex justify-end gap-2 border-t border-divider pt-4">

                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setModal(null)}
                  >
                    Cancel
                  </Button>

                  <Button type="submit" icon={<CheckCircle2 />}>
                    Confirm Share Payment
                  </Button>

                </div>

              </form>
            )
          })()}
        </Modal>
      )}

    </div>
  )
}
