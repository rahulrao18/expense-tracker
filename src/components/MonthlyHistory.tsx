import type { Expense } from '../types'
import { monthLabel } from '../utils/dates'

interface Props {
  expenses: Expense[] // ALL expenses (not filtered), so every month shows up
  selected: string // "YYYY-MM" or "" for all time
  onSelect: (month: string) => void
  fmt: (amount: number) => string
}

export function MonthlyHistory({ expenses, selected, onSelect, fmt }: Props) {
  // Group: { "2026-12": 450, "2026-11": 1200, ... }
  const totals: Record<string, number> = {}
  for (const e of expenses) {
    const month = e.date.slice(0, 7) // "YYYY-MM-DD" -> "YYYY-MM"
    totals[month] = (totals[month] ?? 0) + e.amount
  }

  // Newest month first. "YYYY-MM" strings sort correctly as plain text.
  const months = Object.keys(totals).sort().reverse()
  if (months.length === 0) return null

  const max = Math.max(...Object.values(totals))
  const all = Object.values(totals).reduce((a, b) => a + b, 0)

  return (
    <details className="panel history">
      <summary>Monthly history</summary>
      <button
        className={selected === '' ? 'month-row active' : 'month-row'}
        onClick={() => onSelect('')}
      >
        <span>All time</span>
        <span />
        <span className="num">{fmt(all)}</span>
      </button>
      {months.map((m) => (
        <button
          key={m}
          className={selected === m ? 'month-row active' : 'month-row'}
          onClick={() => onSelect(m)}
        >
          <span>{monthLabel(m)}</span>
          <div className="bar-track">
            <div className="bar" style={{ width: `${(totals[m] / max) * 100}%` }} />
          </div>
          <span className="num">{fmt(totals[m])}</span>
        </button>
      ))}
    </details>
  )
}
