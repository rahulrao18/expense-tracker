import type { CSSProperties } from 'react'
import type { Expense } from '../types'
import { CATEGORY_ICONS, colorOf } from '../utils/categoryStyle'
import { shortDate } from '../utils/dates'

interface Props {
  expenses: Expense[]
  onEdit: (expense: Expense) => void
  onDelete: (id: string) => void
  fmt: (amount: number) => string
}

// One card per expense. Tap the card to edit it; tap the trash icon to delete it.
export function ExpenseList({ expenses, onEdit, onDelete, fmt }: Props) {
  if (expenses.length === 0) {
    return (
      <div className="empty">
        <span>🧾</span>
        <p>No expenses this month.</p>
        <small>Tap “Add expense” to log your first one.</small>
      </div>
    )
  }

  return (
    <ul className="list">
      {expenses.map((e, i) => (
        // --i feeds the animation delay; --c is this category's color
        <li key={e.id} className="card" style={{ '--i': i, '--c': colorOf(e.category) } as CSSProperties}>
          {/* Two sibling buttons inside one card (a button can't contain another button) */}
          <button className="card-edit" onClick={() => onEdit(e)}>
            <span className="card-icon" aria-hidden="true">
              {CATEGORY_ICONS[e.category]}
            </span>
            <span className="card-main">
              <strong>{e.note || e.category}</strong>
              <small>
                <i className="dot" />
                {e.category} · {shortDate(e.date)}
              </small>
            </span>
            <span className="card-amount">{fmt(e.amount)}</span>
          </button>
          <button
            className="card-delete"
            aria-label={`Delete ${e.note || e.category}`}
            onClick={() => onDelete(e.id)}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6" />
            </svg>
          </button>
        </li>
      ))}
    </ul>
  )
}
