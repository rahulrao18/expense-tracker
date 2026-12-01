import { useState } from 'react'
import { daysAgoStr, longDate, monthLabel, shiftMonth } from '../utils/dates'

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

interface Props {
  value: string // "YYYY-MM-DD"
  onChange: (date: string) => void
  onOpen?: () => void // called when the calendar is opened
}

// Our own calendar, because the browser's built-in date popup can't be restyled.
// A row shows the chosen date; tapping it opens a month grid right below it.
export function DatePicker({ value, onChange, onOpen }: Props) {
  const [open, setOpen] = useState(false)
  const [view, setView] = useState(value.slice(0, 7)) // the month being shown, "YYYY-MM"

  const [y, m] = view.split('-').map(Number)
  const firstWeekday = new Date(y, m - 1, 1).getDay() // 0 = Sunday: how many blank cells come first
  const daysInMonth = new Date(y, m, 0).getDate() // day 0 of next month = last day of this one
  const today = daysAgoStr(0)

  function toggle() {
    if (!open) {
      setView(value.slice(0, 7)) // always open on the month of the chosen date
      onOpen?.()
    }
    setOpen(!open)
  }

  function pick(day: number) {
    onChange(`${view}-${String(day).padStart(2, '0')}`)
    setOpen(false)
  }

  return (
    <div className="date-picker">
      <button type="button" className="field-row date-trigger" aria-expanded={open} onClick={toggle}>
        <span className="field-ico" aria-hidden="true">📅</span>
        <span className="date-text">{longDate(value)}</span>
        <svg className={open ? 'chev open' : 'chev'} viewBox="0 0 24 24" width="20" height="20" fill="none"
          stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="calendar">
          <div className="cal-head">
            <button type="button" className="cal-nav" aria-label="Previous month" onClick={() => setView(shiftMonth(view, -1))}>
              ‹
            </button>
            {/* key: the title animates whenever the month changes */}
            <strong className="cal-title" key={view}>{monthLabel(view)}</strong>
            <button type="button" className="cal-nav" aria-label="Next month" onClick={() => setView(shiftMonth(view, 1))}>
              ›
            </button>
          </div>

          <div className="cal-grid cal-week">
            {WEEKDAYS.map((d, i) => (
              <span key={i}>{d}</span>
            ))}
          </div>

          <div className="cal-grid">
            {Array.from({ length: firstWeekday }, (_, i) => (
              <span key={`blank-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1
              const iso = `${view}-${String(day).padStart(2, '0')}`
              const cls = ['day', iso === value && 'selected', iso === today && 'today'].filter(Boolean).join(' ')
              return (
                <button key={day} type="button" className={cls} aria-pressed={iso === value} onClick={() => pick(day)}>
                  {day}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
