import { CATEGORIES, type Expense } from '../types'

export function Summary({ expenses }: { expenses: Expense[] }) {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0)

  // Sum the amounts per category.
  const byCategory = CATEGORIES.map((c) => ({
    category: c,
    total: expenses.filter((e) => e.category === c).reduce((s, e) => s + e.amount, 0),
  })).filter((row) => row.total > 0)

  return (
    <section className="summary">
      <h2>Total: {total.toFixed(2)}</h2>
      {byCategory.map((row) => (
        <div key={row.category} className="bar-row">
          <span>{row.category}</span>
          <div className="bar-track">
            <div className="bar" style={{ width: `${(row.total / total) * 100}%` }} />
          </div>
          <span>{row.total.toFixed(2)}</span>
        </div>
      ))}
    </section>
  )
}
