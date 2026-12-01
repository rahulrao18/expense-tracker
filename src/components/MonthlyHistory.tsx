import type { Expense } from '../types'

interface Props {
  expenses: Expense[] // ALL expenses (not filtered), so every month shows up
  selected: string // "YYYY-MM" or "" for all time
  onSelect: (month: string) => void
}

// "2026-12" -> "December 2026"
function label(month: string) {
  const [y, m] = month.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleString('en', { month: 'long', year: 'numeric' })
}

export function MonthlyHistory({ expenses, selected, onSelect }: Props) {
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

  return (
    <section className="history">
      <h2>Monthly history</h2>
      <button
        className={selected === '' ? 'month-row active' : 'month-row'}
        onClick={() => onSelect('')}
      >
        <span>All time</span>
        <span />
        <span>{Object.values(totals).reduce((a, b) => a + b, 0).toFixed(2)}</span>
      </button>
      {months.map((m) => (
        <button
          key={m}
          className={selected === m ? 'month-row active' : 'month-row'}
          onClick={() => onSelect(m)}
        >
          <span>{label(m)}</span>
          <div className="bar-track">
            <div className="bar" style={{ width: `${(totals[m] / max) * 100}%` }} />
          </div>
          <span>{totals[m].toFixed(2)}</span>
        </button>
      ))}
    </section>
  )
}
