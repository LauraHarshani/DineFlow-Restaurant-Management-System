export const REFUND_STORAGE_KEY = 'dineflow-refunds-v1'

export function readRefunds() {
  try {
    const saved = localStorage.getItem(REFUND_STORAGE_KEY)

    if (saved !== null) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed)) return parsed
    }
  } catch (error) {
    console.error('Could not read refund data:', error)
  }

  return []
}

export function saveRefunds(refunds) {
  try {
    localStorage.setItem(
      REFUND_STORAGE_KEY,
      JSON.stringify(refunds)
    )
  } catch (error) {
    console.error('Could not save refund data:', error)
  }
}

export function generateRefundId(refunds = []) {
  const existingIds = new Set(
    refunds.map((refund) => refund.id)
  )

  let refundId

  do {
    refundId = `REF-${Date.now()}-${Math.floor(
      Math.random() * 1000
    )}`
  } while (existingIds.has(refundId))

  return refundId
}

export function getRefundedAmount(
  refunds,
  orderId,
  transactionId
) {
  return refunds
    .filter(
      (refund) =>
        refund.orderId === orderId &&
        refund.transactionId === transactionId &&
        refund.status === 'Completed'
    )
    .reduce(
      (total, refund) => total + Number(refund.amount || 0),
      0
    )
}

export function getRefundableAmount(
  refunds,
  orderId,
  payment
) {
  const paidAmount = Number(payment.amount || 0)

  const refundedAmount = getRefundedAmount(
    refunds,
    orderId,
    payment.id
  )

  return Math.max(paidAmount - refundedAmount, 0)
}

export function refundMoney(value) {
  return `LKR ${Number(value || 0).toLocaleString('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}
