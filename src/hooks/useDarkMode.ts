import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'browser-startpage:theme'

type Theme = 'light' | 'dark' | 'system'

function readStoredTheme(): Theme {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY)
    if (v === 'light' || v === 'dark' || v === 'system') return v
  } catch {}
  return 'system'
}

function applyTheme(theme: Theme) {
  const root = document.documentElement
  const mql = window.matchMedia('(prefers-color-scheme: dark)')
  const isDark =
    theme === 'dark' || (theme === 'system' && mql.matches)
  root.classList.toggle('dark', isDark)
}

export function useDarkMode() {
  const [theme, setThemeState] = useState<Theme>(() => readStoredTheme())

  useEffect(() => {
    applyTheme(theme)
    try {
      window.localStorage.setItem(STORAGE_KEY, theme)
    } catch {}
  }, [theme])

  useEffect(() => {
    if (theme !== 'system') return
    const mql = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => applyTheme('system')
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [theme])

  const setTheme = useCallback((next: Theme) => setThemeState(next), [])
  const toggle = useCallback(() => {
    setThemeState((t) => (t === 'dark' ? 'light' : 'dark'))
  }, [])

  return { theme, setTheme, toggle, isDark: theme === 'dark' }
}
