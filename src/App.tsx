import { useRef, useState } from 'react'
import { ExpenseForm, type ExpenseInput } from './components/ExpenseForm'
import { ExpenseList } from './components/ExpenseList'
import { Summary } from './components/Summary'
import { useLocalStorage } from './hooks/useLocalStorage'
import { CATEGORIES, type Expense } from './types'
import { exportCsv, exportJson, importJson } from './utils/exportImport'

export default function App() {
  const [expenses, setExpenses] = useLocalStorage<Expense[]>('expenses', [])
  const [editing, setEditing] = useState<Expense | null>(null)
  const [month, setMonth] = useState('') // "YYYY-MM" or "" for all
  const [category, setCategory] = useState('') // category name or "" for all
  const fileInput = useRef<HTMLInputElement>(null)

  function add(data: ExpenseInput) {
    setExpenses((prev) => [{ id: crypto.randomUUID(), ...data }, ...prev])
  }

  function save(data: ExpenseInput) {
    if (!editing) return
    setExpenses((prev) => prev.map((e) => (e.id === editing.id ? { ...e, ...data } : e)))
    setEditing(null)
  }

  function remove(id: string) {
    if (!confirm('Delete this expense?')) return
    setExpenses((prev) => prev.filter((e) => e.id !== id))
    if (editing?.id === id) setEditing(null)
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

  // Filtered + newest first
  const visible = expenses
    .filter((e) => (!month || e.date.startsWith(month)) && (!category || e.category === category))
    .sort((a, b) => b.date.localeCompare(a.date))

  return (
    <main>
      <h1>Expense Tracker</h1>

      {/* key forces a fresh form (new initial state) when we switch what we edit */}
      <ExpenseForm
        key={editing?.id ?? 'new'}
        editing={editing}
        onSubmit={editing ? save : add}
        onCancel={() => setEditing(null)}
      />

      <div className="filters">
        <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <button onClick={() => { setMonth(''); setCategory('') }}>Clear</button>
      </div>

      <Summary expenses={visible} />
      <ExpenseList expenses={visible} onEdit={setEditing} onDelete={remove} />

      <div className="data-tools">
        <button onClick={() => exportJson(expenses)}>Export JSON</button>
        <button onClick={() => exportCsv(expenses)}>Export CSV</button>
        <button onClick={() => fileInput.current?.click()}>Import JSON</button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json"
          hidden
          onChange={(e) => handleImport(e.target.files?.[0])}
        />
      </div>
      <p className="note">Data is stored only in this browser. Export regularly to back up.</p>
    </main>
  )
}
