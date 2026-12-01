import { useEffect, useState } from 'react'

// A tiny "router" with no library. The page is chosen by the part of the URL after '#',
// e.g. https://site/#/history. Hash links work on GitHub Pages (no server rules needed),
// and the phone's back button moves between them because each change adds a history entry.

let pushedByApp = false // did the app itself open this page? (so "back" is safe to use)

export function useHash() {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const onChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return hash
}

export function goTo(hash: string) {
  pushedByApp = true
  window.location.hash = hash // adds a browser-history entry
}

export function goBack() {
  if (pushedByApp) {
    pushedByApp = false
    window.history.back()
  } else {
    // The page was opened directly (a bookmark): going "back" would leave the app,
    // so just swap the URL to the home screen instead.
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  }
}
