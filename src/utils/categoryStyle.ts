import { CATEGORIES, type Category } from '../types'

// One icon per category (used on cards, chips and the legend).
export const CATEGORY_ICONS: Record<Category, string> = {
  Food: '🍔',
  Transport: '🚌',
  Bills: '🧾',
  Shopping: '🛍️',
  Health: '💊',
  Other: '✨',
}

// Color follows the category (fixed order), never its rank, so a category keeps
// its color when others are filtered out. The colors are CSS variables (index.css).
export const colorOf = (c: Category) => `var(--series-${CATEGORIES.indexOf(c) + 1})`
