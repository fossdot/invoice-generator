export function lineTotal(item) {
  return (Number(item.quantity) || 0) * (Number(item.rate) || 0)
}

export function computeTotals(invoice) {
  const subtotal = invoice.items.reduce((sum, item) => sum + lineTotal(item), 0)
  const discount = Number(invoice.discount) || 0
  const taxRate = Number(invoice.taxRate) || 0
  const afterDiscount = Math.max(0, subtotal - discount)
  const tax = afterDiscount * (taxRate / 100)
  const total = afterDiscount + tax
  const amountPaid = Number(invoice.amountPaid) || 0
  const balanceDue = total - amountPaid
  return { subtotal, discount, tax, total, amountPaid, balanceDue }
}

export function formatMoney(amount, currency = '₹') {
  const n = Number(amount) || 0
  const abs = Math.abs(n).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  // Keep the minus before the symbol (-₹500.00), not after it (₹-500.00).
  return (n < 0 ? '-' : '') + currency + abs
}

export function formatDate(dateStr) {
  if (!dateStr) return ''
  // Parse 'YYYY-MM-DD' as a LOCAL date. `new Date('2026-06-28')` is parsed as
  // UTC midnight, which shifts the displayed day back by one west of UTC.
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr)
  const d = m
    ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
    : new Date(dateStr)
  if (isNaN(d)) return dateStr
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
