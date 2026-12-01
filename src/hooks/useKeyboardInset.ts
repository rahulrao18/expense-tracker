import { useEffect, useState } from 'react'

// How many pixels of the screen the on-screen keyboard is covering right now (0 = none).
//
// Phones handle the keyboard in one of two ways:
//  1. They shrink the page (Chrome with interactive-widget=resizes-content). Then window.innerHeight
//     shrinks too, this number stays 0, and our fixed sheet already sits above the keyboard.
//  2. They leave the page alone and just cover its bottom (iOS Safari, older Chrome). Then the
//     "visual viewport" (the part you can actually see) is shorter than the page, and the difference
//     is the keyboard's height. We use it to lift the sheet up.
export function useKeyboardInset() {
  const [inset, setInset] = useState(0)

  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return

    const update = () => {
      if (vv.scale > 1.01) return setInset(0) // pinch-zoomed: that is not a keyboard
      setInset(Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)))
    }
    update()
    vv.addEventListener('resize', update)
    vv.addEventListener('scroll', update)
    return () => {
      vv.removeEventListener('resize', update)
      vv.removeEventListener('scroll', update)
    }
  }, [])

  return inset
}
