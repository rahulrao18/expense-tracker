import { useMemo, useRef, useState, type MouseEvent } from 'react'
import { ExpenseForm, type ExpenseInput } from './components/ExpenseForm'
import { ExpenseList } from './components/ExpenseList'
import { MonthlyHistory } from './components/MonthlyHistory'
import { Sheet } from './components/Sheet'
import { Summary } from './components/Summary'
import { useLocalStorage } from './hooks/useLocalStorage'
import type { Expense } from './types'
import { CURRENCIES, DEFAULT_CURRENCY, makeFormatter } from './utils/currency'
import { currentMonth, defaultDateFor, monthLabel, shiftMonth } from './utils/dates'
import { exportCsv, exportJson, importJson } from './utils/exportImport'

const YEAR = new Date().getFullYear() // computed once, for the footer

export default function App() {
  const [expenses, setExpenses] = useLocalStorage<Expense[]>('expenses', [])
  const [currencyCode, setCurrencyCode] = useLocalStorage<string>('currency', DEFAULT_CURRENCY)
  const money = useMemo(() => makeFormatter(currencyCode), [currencyCode]) // { code, fmt, symbol }
  const [adding, setAdding] = useState(false) // is the "add" sheet open?
  const [editing, setEditing] = useState<Expense | null>(null) // expense being edited
  const [month, setMonth] = useState(currentMonth) // "YYYY-MM", or "" for all time
  const fileInput = useRef<HTMLInputElement>(null)

  const sheetOpen = adding || editing !== null
  const closeSheet = () => {
    setAdding(false)
    setEditing(null)
  }

  function handleSubmit(data: ExpenseInput) {
    if (editing) {
      setExpenses((prev) => prev.map((e) => (e.id === editing.id ? { ...e, ...data } : e)))
    } else {
      setExpenses((prev) => [{ id: crypto.randomUUID(), ...data }, ...prev])
    }
    closeSheet()
  }

  function handleDelete() {
    if (!editing || !confirm('Delete this expense?')) return
    setExpenses((prev) => prev.filter((e) => e.id !== editing.id))
    closeSheet()
  }

  function pickFile() {
    fileInput.current?.click() // opens the hidden file chooser
  }

  async function handleImport(file: File | undefined) {
    if (!file) return
    try {
      const imported = await importJson(file)
      if (confirm(`Replace current data with ${imported.length} imported expenses?`)) {
        setExpenses(imported)
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Import failed.')
    }
    if (fileInput.current) fileInput.current.value = '' // allow re-importing the same file
  }

  // Close the <details> menu that the clicked button lives in.
  function closeMenu(e: MouseEvent<HTMLButtonElement>) {
    e.currentTarget.closest('details')?.removeAttribute('open')
  }

  // Only the selected month, newest first. (filter makes a copy, so sort
  // doesn't touch the original array.) The donut and the list both use this.
  const inMonth = expenses
    .filter((e) => !month || e.date.startsWith(month))
    .sort((a, b) => b.date.localeCompare(a.date))

  return (
    <main>
      <header className="topbar">
        <h1>Expenses</h1>
        <details className="menu">
          <summary aria-label="Menu">⋯</summary>
          <div className="menu-pop">
            <label className="menu-currency">
              Currency
              <select value={money.code} onChange={(e) => setCurrencyCode(e.target.value)}>
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} · {c.name}
                  </option>
                ))}
              </select>
            </label>
            <button onClick={(e) => { closeMenu(e); exportJson(expenses) }}>
              Export JSON (backup)
            </button>
            <button onClick={(e) => { closeMenu(e); exportCsv(expenses) }}>Export CSV</button>
            <button onClick={(e) => { closeMenu(e); pickFile() }}>Import JSON</button>
          </div>
        </details>
        <input
          ref={fileInput}
          type="file"
          accept="application/json"
          hidden
          onChange={(e) => handleImport(e.target.files?.[0])}
        />
      </header>

      <Summary expenses={inMonth} fmt={money.fmt} title={month ? `Spent in ${monthLabel(month)}` : 'Spent all time'} />

      <nav className="month-nav">
        <button
          className="icon-btn"
          aria-label="Previous month"
          onClick={() => setMonth(shiftMonth(month || currentMonth(), -1))}
        >
          ‹
        </button>
        {/* key: a new element each month, so the title animates in when it changes */}
        <span className="month-title" key={month}>
          {month ? monthLabel(month) : 'All time'}
        </span>
        <button
          className="icon-btn"
          aria-label="Next month"
          onClick={() => setMonth(shiftMonth(month || currentMonth(), 1))}
        >
          ›
        </button>
      </nav>

      {/* The only scrolling area. The + button floats over its bottom-right corner. */}
      <div className="list-area">
        <div className="list-scroll">
          <ExpenseList expenses={inMonth} fmt={money.fmt} onEdit={setEditing} />
        </div>
        <button className="fab" aria-label="Add expense" onClick={() => setAdding(true)}>
          +
        </button>
      </div>

      <MonthlyHistory expenses={expenses} fmt={money.fmt} selected={month} onSelect={setMonth} />

      <footer className="footer">
        <p className="muted note">Data is stored only in this browser. Export regularly to back up.</p>
        <p className="copyright">
          © {YEAR} Created by <strong>Rahul Rao</strong>. All rights reserved.
        </p>
      </footer>

      {sheetOpen && (
        <Sheet title={editing ? 'Edit expense' : 'New expense'} onClose={closeSheet}>
          <ExpenseForm
            symbol={money.symbol}
            defaultDate={defaultDateFor(month)}
            editing={editing}
            onSubmit={handleSubmit}
            onDelete={handleDelete}
          />
        </Sheet>
      )}
    </main>
  )
}
