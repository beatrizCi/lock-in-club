/* eslint-disable react-refresh/only-export-components */
import { createContext, use, useState, type ReactNode } from 'react'
import { readStorage, writeStorage } from '../lib/storage'

export const THEMES = ['sky', 'dusk', 'meadow', 'night'] as const
export type Theme = (typeof THEMES)[number]

const ThemeContext = createContext<{ theme: Theme; setTheme: (t: Theme) => void } | null>(null)

/** The wallpaper is a per-browser convenience, so it is not part of the account. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, set] = useState<Theme>(() => THEMES.find((t) => t === readStorage('lockinclub.theme')) ?? 'sky')
  return (
    <ThemeContext value={{ theme, setTheme: (t) => { set(t); writeStorage('lockinclub.theme', t) } }}>
      <div data-theme={theme} className="contents">{children}</div>
    </ThemeContext>
  )
}

export function useTheme() {
  const value = use(ThemeContext)
  if (!value) throw new Error('useTheme needs a ThemeProvider')
  return value
}
