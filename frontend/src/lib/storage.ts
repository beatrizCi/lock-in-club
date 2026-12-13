// localStorage can be missing or blocked (private windows, sandboxed frames),
// so fall back to memory instead of crashing.
const memory = new Map<string, string>()

export function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key) ?? memory.get(key) ?? null
  } catch {
    return memory.get(key) ?? null
  }
}

/** Returns false when the value could only be kept in memory. */
export function writeStorage(key: string, value: string): boolean {
  memory.set(key, value)
  try {
    window.localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}
