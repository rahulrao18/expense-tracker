// The shape of one expense. Every expense in the app must match this.
export interface Expense {
  id: string // unique id, so we can edit/delete the right row
  amount: number // stored as a number, not text, so we can add them up
  category: Category
  date: string // "YYYY-MM-DD" (what <input type="date"> gives us)
  note: string
}

// A fixed list of categories. `as const` makes TypeScript treat each
// string as an exact value, not just "some string".
export const CATEGORIES = [
  'Food',
  'Transport',
  'Bills',
  'Shopping',
  'Health',
  'Other',
] as const

// Derive the Category type from the list, so the list is the single source of truth.
export type Category = (typeof CATEGORIES)[number]
