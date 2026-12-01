import { useState, type CSSProperties, type FormEvent } from 'react'
import { CATEGORIES, type Category, type Expense } from '../types'
import { CATEGORY_ICONS, colorOf } from '../utils/categoryStyle'
import { daysAgoStr } from '../utils/dates'
import { DatePicker } from './DatePicker'
import { NumberPad } from './NumberPad'

// The data the form produces. No `id`: the parent decides the id.
export type ExpenseInput = Omit<Expense, 'id'>

interface Props {
  onSubmit: (data: ExpenseInput) => void
  editing?: Expense | null // if set, the form edits this expense
  onDelete?: () => void // only shown when editing
  defaultDate: string // date a NEW expense starts with (follows the selected month)
  symbol: string // currency symbol shown beside the amount, e.g. "₹"
}

// What happens to the amount text when a pad key is pressed.
function applyKey(prev: string, key: string): string {
  if (key === 'back') return prev.slice(0, -1)
  if (key === '.') {
    if (prev.includes('.')) return prev // only one decimal point
    return prev === '' ? '0.' : prev + '.'
  }
  // a digit, or '00'
  if (prev === '' && key === '00') return '' // "00" on an empty amount does nothing
  if (prev === '0') return key === '00' ? '0' : key // no leading zeros: "05" becomes "5"
  const next = prev + key
  const decimals = next.split('.')[1]
  if (decimals !== undefined && decimals.length > 2) return prev // max 2 decimal places
  if (next.length > 10) return prev // keep it sensible
  return next
}

export function ExpenseForm({ onSubmit, editing, onDelete, defaultDate, symbol }: Props) {
  // The amount is kept as text while typing, and converted to a number on submit.
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '')
  const [category, setCategory] = useState<Category>(editing?.category ?? CATEGORIES[0])
  const [date, setDate] = useState(editing?.date ?? defaultDate)
  const [note, setNote] = useState(editing?.note ?? '')
  // Is our number pad showing? It opens for a new expense, and closes when you move to the note or date.
  const [padOpen, setPadOpen] = useState(!editing)

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault() // stop the browser reloading the page
    const value = Number(amount)
    if (!Number.isFinite(value) || value <= 0) return
    onSubmit({ amount: value, category, date, note: note.trim() })
  }

  return (
    <form onSubmit={handleSubmit} className="expense-form">
      {/* The fields scroll inside .form-body; the pad and buttons below it stay pinned to the bottom. */}
      <div className="form-body">
        {/* 1. Amount: the big number is the star of the form */}
        <label className="amount-card" onClick={() => setPadOpen(true)}>
          <span className="field-label">Amount</span>
          <span className="amount-field">
            <span className="amount-symbol">{symbol}</span>
            <input
              className="amount-input"
              type="text"
              // inputMode="none": the phone keyboard stays closed, our number pad is used instead.
              // (A physical keyboard on a computer still works.)
              inputMode="none"
              autoComplete="off"
              placeholder="0.00"
              value={amount}
              onChange={(e) => {
                // keep only digits and one decimal point
                const cleaned = e.target.value.replace(/[^\d.]/g, '')
                if ((cleaned.match(/\./g) ?? []).length <= 1) setAmount(cleaned)
              }}
              onFocus={() => setPadOpen(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault() // don't submit with a half-filled form
                  setPadOpen(false)
                }
              }}
              autoFocus={!editing}
              required
            />
          </span>
        </label>

        {/* 2. Category: one compact row of icon tiles. The chosen name shows in the label. */}
        <div>
          <span className="field-label">
            Category <b>{category}</b>
          </span>
          <div className="cat-grid" role="radiogroup" aria-label="Category">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={c === category}
                aria-label={c}
                className={c === category ? 'cat-tile active' : 'cat-tile'}
                style={{ '--c': colorOf(c) } as CSSProperties}
                onClick={() => setCategory(c)}
              >
                {CATEGORY_ICONS[c]}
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
            <DatePicker value={date} onChange={setDate} onOpen={() => setPadOpen(false)} />
            <label className="field-row">
              <span className="field-ico" aria-hidden="true">📝</span>
              <input
                type="text"
                placeholder="Add a note (optional)"
                aria-label="Note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                onFocus={(e) => {
                  setPadOpen(false) // typing text: let the phone's own keyboard take over
                  // The keyboard takes ~300ms to slide up; after that, make sure the note is in view.
                  const input = e.currentTarget
                  setTimeout(() => input.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 320)
                }}
              />
            </label>
          </div>
        </div>
      </div>

      {padOpen && (
        <NumberPad onKey={(k) => setAmount((prev) => applyKey(prev, k))} onDone={() => setPadOpen(false)} />
      )}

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
