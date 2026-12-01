import { useState, type CSSProperties } from 'react'
import { CATEGORIES, type Category, type Expense } from '../types'
import { useCountUp } from '../hooks/useCountUp'
import { CATEGORY_ICONS, colorOf } from '../utils/categoryStyle'

// Donut geometry (SVG units; the SVG scales to its container)
const SIZE = 200
const STROKE = 24
const R = (SIZE - STROKE) / 2
const CIRC = 2 * Math.PI * R
const GAP = 2 // surface-colored gap between slices, in SVG units

interface Props {
  expenses: Expense[]
  title: string
  fmt: (amount: number) => string // formats a number as money, e.g. "₹1,250.00"
}

export function Summary({ expenses, title, fmt }: Props) {
  const [active, setActive] = useState<Category | null>(null)

  const total = expenses.reduce((sum, e) => sum + e.amount, 0)

  // Sum the amounts per category, biggest first.
  const rows = CATEGORIES.map((c) => ({
    category: c,
    total: expenses.filter((e) => e.category === c).reduce((s, e) => s + e.amount, 0),
  }))
    .filter((row) => row.total > 0)
    .sort((a, b) => b.total - a.total)

  // A slice starts where the sum of all the slices before it ends.
  const slices = rows.map((row, i) => {
    const before = rows.slice(0, i).reduce((sum, r) => sum + r.total, 0)
    const full = (row.total / total) * CIRC
    const len = rows.length > 1 ? Math.max(full - GAP, 0.5) : full // no gap for a lone slice
    return { ...row, len, offset: (before / total) * CIRC }
  })

  const shown = rows.find((r) => r.category === active)
  const animated = useCountUp(shown ? shown.total : total) // number that counts up

  return (
    <section className="panel summary">
      <small className="muted">{title}</small>

      {total > 0 ? (
        <>
          {/* key: when the month/total changes the donut remounts and draws itself again */}
          <div className="donut" key={`${title}-${total}`} onMouseLeave={() => setActive(null)}>
            <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`${title}: ${fmt(total)}`}>
              <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
                {slices.map((s, i) => (
                  <circle
                    key={s.category}
                    style={{ '--i': i, '--col': colorOf(s.category) } as CSSProperties}
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={R}
                    fill="none"
                    stroke={colorOf(s.category)}
                    strokeWidth={STROKE}
                    strokeDasharray={`${s.len} ${CIRC - s.len}`}
                    strokeDashoffset={-s.offset}
                    opacity={active && active !== s.category ? 0.3 : 1}
                    onMouseEnter={() => setActive(s.category)}
                    onClick={() => setActive(active === s.category ? null : s.category)}
                  >
                    <title>{`${s.category}: ${fmt(s.total)}`}</title>
                  </circle>
                ))}
              </g>
            </svg>
            <div className="donut-center">
              <small className="muted">
                {shown ? `${CATEGORY_ICONS[shown.category]} ${shown.category}` : 'Total'}
              </small>
              <strong>{fmt(animated)}</strong>
              {shown && <small className="muted">{Math.round((shown.total / total) * 100)}%</small>}
            </div>
          </div>

          {/* The legend doubles as the table view: every value is readable without the chart. */}
          <ul className="legend">
            {rows.map((row) => (
              <li key={row.category}>
                <button
                  className={active === row.category ? 'legend-row active' : 'legend-row'}
                  style={{ '--c': colorOf(row.category) } as CSSProperties}
                  onClick={() => setActive(active === row.category ? null : row.category)}
                >
                  <span className="swatch" style={{ background: colorOf(row.category) }} />
                  <span className="legend-name">{row.category}</span>
                  <span className="muted">{Math.round((row.total / total) * 100)}%</span>
                  <span className="num">{fmt(row.total)}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="empty-donut">
          <span>📊</span>
          <p>Nothing spent yet</p>
        </div>
      )}
    </section>
  )
}
