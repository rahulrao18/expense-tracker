// Our own number pad, so typing an amount never opens the phone's keyboard.
// It only reports which key was pressed; the form decides what that does to the amount.
interface Props {
  onKey: (key: string) => void // a digit, '.', '00' or 'back'
  onDone: () => void
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '00']

export function NumberPad({ onKey, onDone }: Props) {
  return (
    <div className="numpad" role="group" aria-label="Number pad">
      {KEYS.map((k) => (
        <button key={k} type="button" onClick={() => onKey(k)}>
          {k}
        </button>
      ))}
      <button type="button" className="key-back" aria-label="Delete last digit" onClick={() => onKey('back')}>
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1z" />
          <path d="M17 9.5l-5 5M12 9.5l5 5" />
        </svg>
      </button>
      <button type="button" className="key-done" aria-label="Done" onClick={onDone}>
        ✓
      </button>
    </div>
  )
}
