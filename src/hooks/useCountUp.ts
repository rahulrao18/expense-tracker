import { useEffect, useRef, useState } from 'react'

// Smoothly animates a number from its previous value to `target`.
// requestAnimationFrame calls our function before every screen repaint (~60x/second).
export function useCountUp(target: number, duration = 700) {
  const [value, setValue] = useState(0)
  const current = useRef(0) // the value we are showing right now (survives re-renders)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const from = current.current
    const start = performance.now()
    let frame = 0

    const tick = (now: number) => {
      const t = reduce ? 1 : Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - t, 3) // ease-out: fast start, gentle landing
      current.current = from + (target - from) * eased
      setValue(current.current)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame) // stop if the target changes mid-animation
  }, [target, duration])

  return value
}
