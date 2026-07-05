import { lineTotal, formatMoney } from '../utils/totals.js'

export default function InvoiceForm({ invoice, onChange, theme, themes = [], onThemeChange }) {
  const set = (patch) => onChange({ ...invoice, ...patch })
  const setParty = (party, patch) => set({ [party]: { ...invoice[party], ...patch } })

  const updateItem = (id, patch) =>
    set({
      items: invoice.items.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    })

  const addItem = () =>
    set({
      items: [
        ...invoice.items,
        { id: Date.now(), description: '', quantity: 1, rate: 0 },
      ],
    })

  const removeItem = (id) =>
    set({ items: invoice.items.filter((it) => it.id !== id) })

  return (
    <div className="form">
      <fieldset className="form__group">
        <legend>Invoice details</legend>
        <div className="form__row">
          <label>
            Invoice #
            <input value={invoice.number} onChange={(e) => set({ number: e.target.value })} />
          </label>
          <label>
            Currency
            <input value={invoice.currency} onChange={(e) => set({ currency: e.target.value })} />
          </label>
        </div>
        <div className="form__row">
          <label>
            Date
            <input
              type="date"
              value={invoice.date}
              onChange={(e) => set({ date: e.target.value })}
            />
          </label>
          <label>
            Due date
            <input
              type="date"
              value={invoice.dueDate}
              onChange={(e) => set({ dueDate: e.target.value })}
            />
          </label>
        </div>
      </fieldset>

      <fieldset className="form__group">
        <legend>From</legend>
        <PartyFields
          party={invoice.from}
          onChange={(p) => setParty('from', p)}
          placeholders={{
            name: 'Your name or business',
            address: 'Street address,\nCity, PIN',
            email: 'you@example.com',
          }}
        />
      </fieldset>

      <fieldset className="form__group">
        <legend>Theme</legend>
        <label>
          Invoice theme
          <select value={theme} onChange={(e) => onThemeChange(e.target.value)}>
            {themes.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
      </fieldset>

      <fieldset className="form__group">
        <legend>Bill to</legend>
        <PartyFields
          party={invoice.to}
          onChange={(p) => setParty('to', p)}
          placeholders={{
            name: 'Client name',
            address: 'Client address,\nCity, PIN',
            email: 'client@example.com',
          }}
        />
      </fieldset>

      <fieldset className="form__group">
        <legend>Line items</legend>
        <div className="items">
          <div className="items__head">
            <span>Item</span>
            <span>Qty</span>
            <span>Rate</span>
            <span>Amount</span>
            <span />
          </div>
          {invoice.items.map((item) => (
            <div className="items__row" key={item.id}>
              <input
                placeholder="Item description"
                value={item.description}
                onChange={(e) => updateItem(item.id, { description: e.target.value })}
              />
              <input
                type="number"
                min="0"
                value={item.quantity}
                onChange={(e) => updateItem(item.id, { quantity: e.target.value })}
              />
              <input
                type="number"
                min="0"
                step="0.01"
                value={item.rate}
                onChange={(e) => updateItem(item.id, { rate: e.target.value })}
              />
              <span className="items__amount">
                {formatMoney(lineTotal(item), invoice.currency)}
              </span>
              <button
                type="button"
                className="btn btn--icon"
                onClick={() => removeItem(item.id)}
                aria-label="Remove item"
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <button type="button" className="btn" onClick={addItem}>
          + Add item
        </button>
      </fieldset>

      <fieldset className="form__group">
        <legend>Payment</legend>
        <div className="form__row">
          <label>
            Discount ({invoice.currency})
            <input
              type="number"
              min="0"
              step="0.01"
              value={invoice.discount}
              onChange={(e) => set({ discount: e.target.value })}
            />
          </label>
          <label>
            Tax rate (%)
            <input
              type="number"
              min="0"
              step="0.01"
              value={invoice.taxRate}
              onChange={(e) => set({ taxRate: e.target.value })}
            />
          </label>
          <label>
            Amount paid ({invoice.currency})
            <input
              type="number"
              min="0"
              step="0.01"
              value={invoice.amountPaid}
              onChange={(e) => set({ amountPaid: e.target.value })}
            />
          </label>
        </div>
        <label>
          Notes
          <textarea
            rows="5"
            placeholder={'Payment details, terms, thank-you note…\ne.g. Bank Name, Account No, IFSC Code'}
            value={invoice.notes}
            onChange={(e) => set({ notes: e.target.value })}
          />
        </label>
      </fieldset>
    </div>
  )
}

function PartyFields({ party, onChange, placeholders = {} }) {
  return (
    <>
      <label>
        Name
        <input
          placeholder={placeholders.name}
          value={party.name}
          onChange={(e) => onChange({ name: e.target.value })}
        />
      </label>
      <label>
        Address
        <textarea
          rows="2"
          placeholder={placeholders.address}
          value={party.address}
          onChange={(e) => onChange({ address: e.target.value })}
        />
      </label>
      <label>
        Email <span className="form__optional">(optional)</span>
        <input
          type="email"
          placeholder={placeholders.email}
          value={party.email || ''}
          onChange={(e) => onChange({ email: e.target.value })}
        />
      </label>
    </>
  )
}
