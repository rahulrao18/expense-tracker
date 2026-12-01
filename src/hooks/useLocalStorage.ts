import { useEffect, useState } from 'react'

// Works like useState, but the value is also saved in the browser's localStorage.
// <T> is a "generic": the caller decides what type of value is stored.
export function useLocalStorage<T>(key: string, initialValue: T) {
  // useState accepts a function as its initial value. React runs it ONCE,
  // on the first render only, so we don't read localStorage on every render.
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key) // a string, or null if nothing saved
      return saved !== null ? (JSON.parse(saved) as T) : initialValue
    } catch {
      // localStorage can throw (blocked in private mode) and JSON.parse can throw
      // (corrupted data). In both cases, fall back to the default.
      return initialValue
    }
  })

  // Runs after render whenever `value` (or `key`) changes: save the new value.
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage full or blocked: the app keeps working, it just won't persist.
    }
  }, [key, value])

  // Same pair useState returns, so callers use it exactly like useState.
  return [value, setValue] as const
}
