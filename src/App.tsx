import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { ConfirmDialog } from './components/ConfirmDialog'
import { CurrencyList } from './components/CurrencySheet'
import { ExpenseForm, type ExpenseInput } from './components/ExpenseForm'
import { ExpenseList } from './components/ExpenseList'
import { HistoryPage } from './components/HistoryPage'
import { Sheet } from './components/Sheet'
import { Summary } from './components/Summary'
import { goBack, goTo, useHash } from './hooks/useHashRoute'
import { useLocalStorage } from './hooks/useLocalStorage'
import type { Expense } from './types'
import { DEFAULT_CURRENCY, makeFormatter } from './utils/currency'
import { currentMonth, defaultDateFor, monthLabel, shiftMonth, shortDate } from './utils/dates'
import { exportCsv, exportJson, importJson } from './utils/exportImport'

const YEAR = new Date().getFullYear() // computed once, for the footer

// Everything the confirmation popup needs to show itself.
interface DialogState {
  icon?: string
  title: string
  message: string
  confirmLabel?: string
  danger?: boolean
  showCancel?: boolean
  onConfirm: () => void
}

export default function App() {
  const [expenses, setExpenses] = useLocalStorage<Expense[]>('expenses', [])
  const [currencyCode, setCurrencyCode] = useLocalStorage<string>('currency', DEFAULT_CURRENCY)
  const money = useMemo(() => makeFormatter(currencyCode), [currencyCode]) // { code, fmt, symbol }
  const [adding, setAdding] = useState(false) // is the "add" sheet open?
  const [editing, setEditing] = useState<Expense | null>(null) // expense being edited
  const [month, setMonth] = useState(currentMonth) // "YYYY-MM", or "" for all time
  const fileInput = useRef<HTMLInputElement>(null)
  const [currencyOpen, setCurrencyOpen] = useState(false) // is the "Choose currency" sheet open?
  const menuRef = useRef<HTMLDetailsElement>(null) // the ⋯ menu

  // Close the ⋯ menu when the user taps outside it, or presses Escape.
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const menu = menuRef.current
      if (menu?.open && e.target instanceof Node && !menu.contains(e.target)) menu.open = false
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuRef.current) menuRef.current.open = false
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [])
  const hash = useHash() // which page the URL points at: '' = home, '#/history' = history
  // The confirmation popup that is open right now (null = none).
  const [dialog, setDialog] = useState<DialogState | null>(null)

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

  const closeDialog = () => setDialog(null)

  // Used by both the trash button on a card and the Delete button inside the edit sheet.
  // It doesn't delete right away: it opens the confirmation popup, and the popup's
  // "Delete" button runs the real deletion.
  function removeExpense(id: string) {
    const expense = expenses.find((e) => e.id === id)
    if (!expense) return
    setDialog({
      icon: '🗑️',
      title: 'Delete expense?',
      message: `${expense.note || expense.category} · ${money.fmt(expense.amount)} on ${shortDate(expense.date)} will be removed permanently.`,
      confirmLabel: 'Delete',
      danger: true,
      onConfirm: () => {
        setExpenses((prev) => prev.filter((e) => e.id !== id))
        if (editing?.id === id) closeSheet()
        closeDialog()
      },
    })
  }

  function pickFile() {
    fileInput.current?.click() // opens the hidden file chooser
  }

  async function handleImport(file: File | undefined) {
    if (!file) return
    try {
      const imported = await importJson(file)
      setDialog({
        icon: '📥',
        title: 'Replace your data?',
        message: `Your current expenses will be replaced with the ${imported.length} expenses from this file.`,
        confirmLabel: 'Replace',
        onConfirm: () => {
          setExpenses(imported)
          closeDialog()
        },
      })
    } catch (err) {
      setDialog({
        icon: '⚠️',
        title: 'Import failed',
        message: err instanceof Error ? err.message : 'Could not read that file.',
        showCancel: false,
        onConfirm: closeDialog,
      })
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

  // A second "page": the monthly history. All hooks above have already run,
  // so it is safe to return a different screen here.
  if (hash === '#/history') {
    return (
      <HistoryPage
        expenses={expenses}
        fmt={money.fmt}
        selected={month}
        onSelect={(m) => {
          setMonth(m)
          goBack() // back to the home screen, now showing that month
        }}
        onBack={goBack}
      />
    )
  }

  return (
    <main>
      <header className="topbar">
        <h1>Expenses</h1>
        <details className="menu" ref={menuRef}>
          <summary aria-label="Menu">⋯</summary>
          <div className="menu-pop">
            <button onClick={(e) => { closeMenu(e); goTo('#/history') }}>📅 Monthly history</button>
            <button onClick={(e) => { closeMenu(e); setCurrencyOpen(true) }}>
              💱 Currency
              <span className="menu-value">
                {money.symbol} {money.code}
              </span>
            </button>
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

      {/* The only scrolling area. The round + button floats at its bottom-right corner. */}
      <div className="list-area">
        <div className="list-scroll">
          <ExpenseList expenses={inMonth} fmt={money.fmt} onEdit={setEditing} onDelete={removeExpense} />
        </div>
        <button className="fab" aria-label="Add expense" onClick={() => setAdding(true)}>
          +
        </button>
      </div>

      <footer className="footer">
        <p className="muted note">Data is stored only in this browser. Export regularly to back up.</p>
        <p className="copyright">
          © {YEAR} Created by <strong>Rahul Rao</strong>. All rights reserved.
        </p>
      </footer>

      {sheetOpen && (
        <Sheet title={editing ? 'Edit expense' : 'New expense'} onClose={closeSheet} variant="form">
          <ExpenseForm
            symbol={money.symbol}
            defaultDate={defaultDateFor(month)}
            editing={editing}
            onSubmit={handleSubmit}
            onDelete={() => editing && removeExpense(editing.id)}
          />
        </Sheet>
      )}

      {currencyOpen && (
        <Sheet title="Choose currency" onClose={() => setCurrencyOpen(false)}>
          <CurrencyList
            current={money.code}
            onPick={(code) => {
              setCurrencyCode(code)
              setCurrencyOpen(false)
            }}
          />
        </Sheet>
      )}

      {dialog && <ConfirmDialog {...dialog} onCancel={closeDialog} />}
    </main>
  )
}
