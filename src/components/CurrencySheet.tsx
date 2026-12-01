import type { CSSProperties } from 'react'
import { CURRENCIES, makeFormatter } from '../utils/currency'

interface Props {
  current: string // the selected currency code, e.g. "INR"
  onPick: (code: string) => void
}

// The list shown inside the "Choose currency" bottom sheet.
export function CurrencyList({ current, onPick }: Props) {
  return (
    <ul className="currency-list">
      {CURRENCIES.map((c, i) => {
        const symbol = makeFormatter(c.code).symbol
        return (
          <li key={c.code} style={{ '--i': i } as CSSProperties}>
            <button className={c.code === current ? 'currency-row active' : 'currency-row'} onClick={() => onPick(c.code)}>
              <span className="currency-sym" style={{ fontSize: symbol.length > 1 ? '0.8rem' : '1.2rem' }}>
                {symbol}
              </span>
              <span className="currency-text">
                <strong>{c.code}</strong>
                <small>{c.name}</small>
              </span>
              {c.code === current && <span className="currency-check" aria-label="Selected">✓</span>}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
