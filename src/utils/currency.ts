// Currencies the user can pick. `locale` controls number grouping:
// en-IN writes 1,75,000.00 (lakhs), en-US writes 175,000.00.
export const CURRENCIES = [
  { code: 'INR', name: 'Indian Rupee', locale: 'en-IN' },
  { code: 'USD', name: 'US Dollar', locale: 'en-US' },
  { code: 'EUR', name: 'Euro', locale: 'en-IE' },
  { code: 'GBP', name: 'British Pound', locale: 'en-GB' },
  { code: 'AED', name: 'UAE Dirham', locale: 'en-AE' },
  { code: 'CAD', name: 'Canadian Dollar', locale: 'en-CA' },
  { code: 'AUD', name: 'Australian Dollar', locale: 'en-AU' },
] as const

export const DEFAULT_CURRENCY = 'INR'

// Build the helpers for one currency code. Unknown codes fall back to the default.
export function makeFormatter(code: string) {
  const currency = CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0]
  const nf = new Intl.NumberFormat(currency.locale, {
    style: 'currency',
    currency: currency.code,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  return {
    code: currency.code,
    fmt: (amount: number) => nf.format(amount), // 175000 -> "₹1,75,000.00"
    symbol: nf.formatToParts(0).find((p) => p.type === 'currency')?.value ?? currency.code,
  }
}
