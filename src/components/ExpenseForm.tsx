import { useState, type CSSProperties, type FormEvent } from 'react'
import { CATEGORIES, type Category, type Expense } from '../types'
import { CATEGORY_ICONS, colorOf } from '../utils/categoryStyle'
import { daysAgoStr } from '../utils/dates'
import { DatePicker } from './DatePicker'

// The data the form produces. No `id`: the parent decides the id.
export type ExpenseInput = Omit<Expense, 'id'>

interface Props {
  onSubmit: (data: ExpenseInput) => void
  editing?: Expense | null // if set, the form edits this expense
  onDelete?: () => void // only shown when editing
  defaultDate: string // date a NEW expense starts with (follows the selected month)
  symbol: string // currency symbol shown beside the amount, e.g. "₹"
}

export function ExpenseForm({ onSubmit, editing, onDelete, defaultDate, symbol }: Props) {
  // The amount is kept as text while typing, and converted to a number on submit.
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '')
  const [category, setCategory] = useState<Category>(editing?.category ?? CATEGORIES[0])
  const [date, setDate] = useState(editing?.date ?? defaultDate)
  const [note, setNote] = useState(editing?.note ?? '')

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault() // stop the browser reloading the page
    const value = Number(amount)
    if (!Number.isFinite(value) || value <= 0) return
    onSubmit({ amount: value, category, date, note: note.trim() })
  }

  return (
    <form onSubmit={handleSubmit} className="expense-form">
      {/* 1. Amount: the big number is the star of the form */}
      <label className="amount-card">
        <span className="field-label">Amount</span>
        <span className="amount-field">
          <span className="amount-symbol">{symbol}</span>
          <input
            className="amount-input"
            type="number"
            inputMode="decimal" // shows the number keypad on phones
            min="0"
            step="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            autoFocus={!editing}
            required
          />
        </span>
      </label>

      {/* 2. Category: big tappable tiles, each tinted with its own color */}
      <div>
        <span className="field-label">Category</span>
        <div className="cat-grid" role="radiogroup" aria-label="Category">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={c === category}
              className={c === category ? 'cat-tile active' : 'cat-tile'}
              style={{ '--c': colorOf(c) } as CSSProperties}
              onClick={() => setCategory(c)}
            >
              <span className="cat-icon">{CATEGORY_ICONS[c]}</span>
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Date + note */}
      <div>
        <div className="label-row">
          <span className="field-label">Details</span>
          <span className="quick">
            <button
              type="button"
              className={date === daysAgoStr(0) ? 'quick-chip active' : 'quick-chip'}
              onClick={() => setDate(daysAgoStr(0))}
            >
              Today
            </button>
            <button
              type="button"
              className={date === daysAgoStr(1) ? 'quick-chip active' : 'quick-chip'}
              onClick={() => setDate(daysAgoStr(1))}
            >
              Yesterday
            </button>
          </span>
        </div>
        <div className="field-group">
          <DatePicker value={date} onChange={setDate} />
          <label className="field-row">
            <span className="field-ico" aria-hidden="true">📝</span>
            <input
              type="text"
              placeholder="Add a note (optional)"
              aria-label="Note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
        </div>
      </div>

      <div className="form-actions">
        {editing && onDelete && (
          <button type="button" className="btn danger" onClick={onDelete}>
            Delete
          </button>
        )}
        <button type="submit" className="btn primary">
          {editing ? 'Save changes' : 'Add expense'}
        </button>
      </div>
    </form>
  )
}
