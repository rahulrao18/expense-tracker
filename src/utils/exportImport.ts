import { CATEGORIES, type Category, type Expense } from '../types'

// Start a browser download for a text file.
function download(filename: string, content: string, mime: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function exportJson(expenses: Expense[]) {
  download('expenses.json', JSON.stringify(expenses, null, 2), 'application/json')
}

export function exportCsv(expenses: Expense[]) {
  const escape = (s: string) => `"${s.replace(/"/g, '""')}"`
  const rows = expenses.map((e) =>
    [e.date, e.category, e.amount, escape(e.note)].join(','),
  )
  download('expenses.csv', ['date,category,amount,note', ...rows].join('\n'), 'text/csv')
}

// Check that unknown data really looks like an Expense.
function isExpense(x: unknown): x is Expense {
  if (typeof x !== 'object' || x === null) return false
  const e = x as Record<string, unknown>
  return (
    typeof e.id === 'string' &&
    typeof e.amount === 'number' &&
    Number.isFinite(e.amount) &&
    typeof e.date === 'string' &&
    typeof e.note === 'string' &&
    CATEGORIES.includes(e.category as Category)
  )
}

// Read a JSON file and return valid expenses. Throws if the file is not valid.
export async function importJson(file: File): Promise<Expense[]> {
  const data: unknown = JSON.parse(await file.text())
  if (!Array.isArray(data) || !data.every(isExpense)) {
    throw new Error('Invalid file: expected a list of expenses.')
  }
  return data
}
