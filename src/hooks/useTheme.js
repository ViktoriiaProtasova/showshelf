import { useEffect, useLayoutEffect, useState } from 'react'

// The key and the check of allowed values must match the script in index.html.
const STORAGE_KEY = 'showshelf-theme'

const darkQuery = window.matchMedia('(prefers-color-scheme: dark)')

function getSystemTheme() {
  return darkQuery.matches ? 'dark' : 'light'
}

function readSavedTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === 'light' || saved === 'dark' ? saved : null
  } catch {
    // Storage can be blocked by browser settings.
    return null
  }
}

export default function useTheme() {
  // null means no choice yet, so the page follows the system theme.
  const [savedTheme, setSavedTheme] = useState(readSavedTheme)
  const [systemTheme, setSystemTheme] = useState(getSystemTheme)
  const theme = savedTheme ?? systemTheme

  useEffect(() => {
    function handleChange() {
      setSystemTheme(getSystemTheme())
    }

    darkQuery.addEventListener('change', handleChange)
    return () => darkQuery.removeEventListener('change', handleChange)
  }, [])

  // Follow a choice made in another tab. The browser does not send this event
  // to the page that changed the storage itself.
  useEffect(() => {
    function handleStorage(event) {
      // The key is null when the whole storage was cleared.
      if (event.key === STORAGE_KEY || event.key === null) {
        setSavedTheme(readSavedTheme())
      }
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  // A layout effect, so that the colors and the button change in one frame.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  function toggleTheme() {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    setSavedTheme(nextTheme)
    try {
      localStorage.setItem(STORAGE_KEY, nextTheme)
    } catch {
      // Without storage the choice lasts until the page is reloaded.
    }
  }

  return { theme, toggleTheme }
}
