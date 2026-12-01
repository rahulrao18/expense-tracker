import { useEffect, type ReactNode } from 'react'

interface Props {
  icon?: string
  title: string
  message: ReactNode
  confirmLabel?: string
  danger?: boolean // red confirm button (for destructive actions)
  showCancel?: boolean // false = a plain "OK" notice
  onConfirm: () => void
  onCancel: () => void
}

// A centered confirmation popup that matches the app's look
// (replaces the browser's plain confirm()/alert() boxes).
export function ConfirmDialog({
  icon,
  title,
  message,
  confirmLabel = 'OK',
  danger = false,
  showCancel = true,
  onConfirm,
  onCancel,
}: Props) {
  // Escape closes the dialog (same as Cancel)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  return (
    <div className="backdrop center confirm" onClick={onCancel}>
      {/* stopPropagation: taps inside the dialog must not close it */}
      <div className="dialog" role="alertdialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        {icon && <div className="dialog-icon">{icon}</div>}
        <h2>{title}</h2>
        <p>{message}</p>
        <div className="dialog-actions">
          {showCancel && (
            <button className="btn ghost" onClick={onCancel} autoFocus>
              Cancel
            </button>
          )}
          <button className={danger ? 'btn solid-danger' : 'btn primary'} onClick={onConfirm} autoFocus={!showCancel}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
