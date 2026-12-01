import { useState, type FormEvent } from 'react'
import { CATEGORIES, type Category, type Expense } from '../types'
import { CATEGORY_ICONS } from '../utils/categoryStyle'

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
      <div className="amount-field">
        <span className="amount-symbol">{symbol}</span>
        <input
          className="amount-input"
          type="number"
          inputMode="decimal" // shows the number keypad on phones
          min="0"
          step="0.01"
          placeholder="0.00"
          aria-label="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          autoFocus={!editing}
          required
        />
      </div>

      {/* Category as tappable chips: faster than a dropdown on a phone */}
      <div className="chips" role="radiogroup" aria-label="Category">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={c === category}
            className={c === category ? 'chip active' : 'chip'}
            onClick={() => setCategory(c)}
          >
            {CATEGORY_ICONS[c]} {c}
          </button>
        ))}
      </div>

      <input
        type="date"
        aria-label="Date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        required
      />
      <input
        type="text"
        placeholder="Note (optional)"
        aria-label="Note"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />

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
