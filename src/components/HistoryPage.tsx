import type { CSSProperties } from 'react'
import type { Category, Expense } from '../types'
import { CATEGORY_ICONS, colorOf } from '../utils/categoryStyle'
import { monthLabel } from '../utils/dates'

interface Props {
  expenses: Expense[] // ALL expenses, so every month shows up
  fmt: (amount: number) => string
  selected: string // the month currently open on the home screen ("" = all time)
  onSelect: (month: string) => void // pick a month and go back to the home screen
  onBack: () => void
}

interface MonthStats {
  total: number
  count: number
  cats: Partial<Record<Category, number>> // amount per category in that month
}

export function HistoryPage({ expenses, fmt, selected, onSelect, onBack }: Props) {
  // Group every expense by its "YYYY-MM"
  const byMonth: Record<string, MonthStats> = {}
  for (const e of expenses) {
    const key = e.date.slice(0, 7) // "2026-12-01" -> "2026-12"
    const m = (byMonth[key] ??= { total: 0, count: 0, cats: {} })
    m.total += e.amount
    m.count += 1
    m.cats[e.category] = (m.cats[e.category] ?? 0) + e.amount
  }

  // Newest month first ("YYYY-MM" text sorts in date order)
  const months = Object.keys(byMonth).sort().reverse()
  const max = Math.max(0, ...months.map((m) => byMonth[m].total))
  const allTotal = months.reduce((sum, m) => sum + byMonth[m].total, 0)
  const average = months.length ? allTotal / months.length : 0

  return (
    <main className="page">
      <header className="page-head">
        <button className="icon-btn" aria-label="Back" onClick={onBack}>
          ‹
        </button>
        <h1>Monthly history</h1>
      </header>

      <div className="page-body">
        {months.length === 0 ? (
          <div className="empty">
            <span>📅</span>
            <p>No history yet.</p>
            <small>Add an expense and your months will show up here.</small>
          </div>
        ) : (
          <>
            <section className="panel stats">
              <div>
                <small className="muted">All time</small>
                <strong>{fmt(allTotal)}</strong>
              </div>
              <div>
                <small className="muted">Months</small>
                <strong>{months.length}</strong>
              </div>
              <div>
                <small className="muted">Avg / month</small>
                <strong>{fmt(average)}</strong>
              </div>
            </section>

            <button className="all-time-btn" onClick={() => onSelect('')}>
              View all time on the home screen
            </button>

            <ul className="month-list">
              {months.map((m, i) => {
                const stats = byMonth[m]
                // Biggest category of that month
                const top = (Object.entries(stats.cats) as [Category, number][]).sort((a, b) => b[1] - a[1])[0]
                return (
                  <li key={m} style={{ '--i': i, '--c': colorOf(top[0]) } as CSSProperties}>
                    <button
                      className={selected === m ? 'month-card active' : 'month-card'}
                      onClick={() => onSelect(m)}
                    >
                      <span className="month-top">
                        <strong>{monthLabel(m)}</strong>
                        <strong className="month-total">{fmt(stats.total)}</strong>
                      </span>
                      <span className="bar-track">
                        <span className="bar" style={{ width: `${(stats.total / max) * 100}%` }} />
                      </span>
                      <small className="muted">
                        {stats.count} {stats.count === 1 ? 'expense' : 'expenses'} · Top: {CATEGORY_ICONS[top[0]]} {top[0]}
                      </small>
                    </button>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </div>
    </main>
  )
}
