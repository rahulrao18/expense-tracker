const pad = (n: number) => String(n).padStart(2, '0')

// Today in the user's LOCAL timezone, as "YYYY-MM-DD".
// (toISOString() would use UTC and can show the wrong day.)
export function todayStr() {
  const d = new Date()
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
