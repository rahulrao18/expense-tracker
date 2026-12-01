import type { CSSProperties } from 'react'
import type { Expense } from '../types'
import { CATEGORY_ICONS, colorOf } from '../utils/categoryStyle'
import { shortDate } from '../utils/dates'

interface Props {
  expenses: Expense[]
  onEdit: (expense: Expense) => void
  fmt: (amount: number) => string
}

// One card per expense. Tapping a card opens it for editing.
export function ExpenseList({ expenses, onEdit, fmt }: Props) {
  if (expenses.length === 0) {
    return (
      <div className="empty">
        <span>🧾</span>
        <p>No expenses this month.</p>
        <small>Tap + to add your first one.</small>
      </div>
    )
  }

  return (
    <ul className="list">
      {expenses.map((e, i) => (
        // --i feeds the CSS animation delay, so cards appear one after another
        <li key={e.id} style={{ '--i': i, '--c': colorOf(e.category) } as CSSProperties}>
          <button className="card" onClick={() => onEdit(e)}>
            <span className="card-icon" aria-hidden="true">
              {CATEGORY_ICONS[e.category]}
            </span>
            <span className="card-main">
              <strong>{e.note || e.category}</strong>
              <small>
                {shortDate(e.date)} · {e.category}
              </small>
            </span>
            <span className="card-amount">{fmt(e.amount)}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
