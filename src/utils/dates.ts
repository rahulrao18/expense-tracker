const pad = (n: number) => String(n).padStart(2, '0')

// Today in the user's LOCAL timezone, as "YYYY-MM-DD".
// (toISOString() would use UTC and can show the wrong day.)
export function todayStr() {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// The date `n` days before today (0 = today, 1 = yesterday), as "YYYY-MM-DD".
export function daysAgoStr(n: number) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// Current month as "YYYY-MM".
export const currentMonth = () => todayStr().slice(0, 7)

// Best default date for a new expense in the selected month:
// today if it is the current month, otherwise the 1st of that month.
export function defaultDateFor(month: string) {
  if (!month || month === currentMonth()) return todayStr()
  return `${month}-01`
}

// Move a "YYYY-MM" month forward/backward. Date handles the year rollover for us.
export function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split('-').map(Number)
  const d = new Date(y, m - 1 + delta, 1)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}

// "2026-12" -> "December 2026"
export function monthLabel(month: string) {
  const [y, m] = month.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleString('en', { month: 'long', year: 'numeric' })
}

// "2026-12-01" -> "Tue, 1 Dec 2026"
export function longDate(date: string) {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// "2026-12-05" -> "5 Dec"
export function shortDate(date: string) {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleString('en', { day: 'numeric', month: 'short' })
}
