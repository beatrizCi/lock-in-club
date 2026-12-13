import { createContext, use, useState } from 'react'
import { useLocation } from 'react-router'

interface Minimise { minimised: boolean; minimise: () => void; restore: () => void }

export const MinimiseContext = createContext<Minimise>({ minimised: false, minimise: () => {}, restore: () => {} })
export const useMinimise = () => use(MinimiseContext)

/**
 * The desktop owns this, because it must stop being `inert` while its window is
 * minimised. It remembers *which visit* was minimised (location.key), so
 * clicking the app's icon again is a new visit and shows the window.
 */
export function useMinimiseState(): Minimise {
  const { key } = useLocation()
  const [at, setAt] = useState<string | null>(null)
  return { minimised: at === key, minimise: () => setAt(key), restore: () => setAt(null) }
}
