import { useState, type FormEvent } from 'react'
import { CATEGORIES, type Category, type Expense } from '../types'

// The data the form produces. No `id`: the parent decides the id.
export type ExpenseInput = Omit<Expense, 'id'>

// Props = the inputs a component receives from its parent.
interface Props {
  onSubmit: (data: ExpenseInput) => void // parent gives us a function to call on save
  editing?: Expense | null // if set, the form is editing this expense
  onCancel?: () => void
}

// Today as "YYYY-MM-DD" (toISOString gives "2026-12-01T10:00:00Z", we cut the first 10 chars)
const today = () => new Date().toISOString().slice(0, 10)

export function ExpenseForm({ onSubmit, editing, onCancel }: Props) {
  // One piece of state per input. The input shows the state (a "controlled input").
  // The amount is kept as text while typing, and converted to a number on submit.
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '')
  const [category, setCategory] = useState<Category>(editing?.category ?? CATEGORIES[0])
  const [date, setDate] = useState(editing?.date ?? today())
  const [note, setNote] = useState(editing?.note ?? '')

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault() // stop the browser's default: reloading the page

    const value = Number(amount)
    if (!Number.isFinite(value) || value <= 0) return // ignore empty or invalid amounts

    onSubmit({ amount: value, category, date, note: note.trim() })

    // After adding (not editing), clear the form for the next entry.
    if (!editing) {
      setAmount('')
      setNote('')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="expense-form">
      <input
        type="number"
        min="0"
        step="0.01"
        placeholder="Amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        required
      />

      <select value={category} onChange={(e) => setCategory(e.target.value as Category)}>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />

      <input
        type="text"
        placeholder="Note (optional)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />

      <button type="submit">{editing ? 'Save' : 'Add'}</button>
      {editing && (
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      )}
    </form>
  )
}
