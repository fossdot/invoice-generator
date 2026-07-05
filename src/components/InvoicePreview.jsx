import { forwardRef } from 'react'
import { lineTotal, computeTotals, formatMoney, formatDate } from '../utils/totals.js'

const InvoicePreview = forwardRef(function InvoicePreview({ invoice, theme = 'classic' }, ref) {
  const { subtotal, discount, tax, total, amountPaid, balanceDue } = computeTotals(invoice)
  const c = invoice.currency
  const hasAdjustments = discount > 0 || tax > 0
  const isCredit = balanceDue < 0
  const dueLabel = isCredit ? 'Credit Balance:' : 'Balance Due:'

  return (
    <div className={`invoice invoice--${theme}`} ref={ref}>
      <header className="invoice__head">
        <div className="invoice__seller">
          <div className="invoice__sellerName">{invoice.from.name}</div>
          <div className="invoice__address">{invoice.from.address}</div>
          {invoice.from.email && <div>{invoice.from.email}</div>}
        </div>
        <div className="invoice__brand">
          <h1 className="invoice__title">INVOICE</h1>
          <div className="invoice__number"># {invoice.number}</div>
        </div>
      </header>

      <div className="invoice__mid">
        <div className="invoice__billto">
          <div className="invoice__label">Bill To:</div>
          <div className="invoice__partyName">{invoice.to.name}</div>
          <div className="invoice__address">{invoice.to.address}</div>
          {invoice.to.email && <div>{invoice.to.email}</div>}
        </div>
        <div className="invoice__summary">
          <div className="invoice__dateRow">
            <span>Date:</span>
            <span>{formatDate(invoice.date)}</span>
          </div>
          {invoice.dueDate && (
            <div className="invoice__dateRow">
              <span>Due Date:</span>
              <span>{formatDate(invoice.dueDate)}</span>
            </div>
          )}
          <div className="invoice__balance">
            <span>{dueLabel}</span>
            <span>{formatMoney(Math.abs(balanceDue), c)}</span>
          </div>
        </div>
      </div>

      <table className="invoice__table">
        <thead>
          <tr>
            <th>Item</th>
            <th className="num">Quantity</th>
            <th className="num">Rate</th>
            <th className="num">Amount</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item) => (
            <tr key={item.id}>
              <td className="invoice__itemName">{item.description || '—'}</td>
              <td className="num">{Number(item.quantity) || 0}</td>
              <td className="num">{formatMoney(item.rate, c)}</td>
              <td className="num">{formatMoney(lineTotal(item), c)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="invoice__totals">
        {hasAdjustments && (
          <div className="invoice__totalRow">
            <span>Subtotal:</span>
            <span>{formatMoney(subtotal, c)}</span>
          </div>
        )}
        {discount > 0 && (
          <div className="invoice__totalRow">
            <span>Discount:</span>
            <span>−{formatMoney(discount, c)}</span>
          </div>
        )}
        {tax > 0 && (
          <div className="invoice__totalRow">
            <span>Tax ({Number(invoice.taxRate) || 0}%):</span>
            <span>{formatMoney(tax, c)}</span>
          </div>
        )}
        <div className="invoice__totalRow">
          <span>Total:</span>
          <span>{formatMoney(total, c)}</span>
        </div>
        {amountPaid > 0 && (
          <div className="invoice__totalRow">
            <span>Amount Paid:</span>
            <span>{formatMoney(amountPaid, c)}</span>
          </div>
        )}
      </div>

      {invoice.notes && (
        <div className="invoice__notes">
          <div className="invoice__label">Notes:</div>
          <p>{invoice.notes}</p>
        </div>
      )}
    </div>
  )
})

export default InvoicePreview
