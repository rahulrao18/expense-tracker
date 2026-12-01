import { useEffect, type ReactNode } from 'react'
import { useKeyboardInset } from '../hooks/useKeyboardInset'

interface Props {
  title: string
  onClose: () => void
  children: ReactNode
  // 'bottom' (default): a plain sheet that slides up from the bottom.
  // 'form': the same bottom sheet, laid out as scrollable fields with the buttons pinned
  //         below them, over a more strongly blurred page.
  variant?: 'bottom' | 'form'
}

export function Sheet({ title, onClose, children, variant = 'bottom' }: Props) {
  // When the on-screen keyboard covers the bottom of the screen, lift the whole sheet above it.
  const keyboard = useKeyboardInset()

  // Close on the Escape key, and stop the page behind from scrolling while open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return (
    <div
      className={variant === 'form' ? 'backdrop form' : 'backdrop'}
      style={{ bottom: keyboard }} // the backdrop's bottom edge moves up to the keyboard's top edge
      onClick={onClose}
    >
      {/* stopPropagation: taps inside the sheet must not close it */}
      <div
        className={variant === 'form' ? 'sheet form' : 'sheet'}
        role="dialog"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-head">
          <h2>{title}</h2>
          <button className="icon-btn" aria-label="Close" onClick={onClose}>
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
