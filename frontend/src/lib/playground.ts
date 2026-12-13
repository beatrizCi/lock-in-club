// The unlock rules. Change them here and nowhere else.
import type { Account } from '../api/types'
import type { ISODate } from './dates'
import { ritualsOn } from './progress'

export const GAMES = ['chess', 'synth', 'art', 'city', 'opera'] as const
export type GameId = (typeof GAMES)[number]

/** Rule 1: one completed day, on any date, opens the playground for good. */
export const hasCompletedADay = (a: Account) => Object.keys(a.days).some((date) => ritualsOn(a, date).complete)

/** Rule 2: each task finished on the day opens one game; all four open the last. */
export function gamesOpenOn(a: Account, date: ISODate): Record<GameId, boolean> {
  const r = ritualsOn(a, date)
  const habits = a.journey?.habits ?? []
  const chess = r.movement
  const synth = r.water
  const art = r.sleep
  // With no personal habits, the day's mini challenge stands in for them.
  const city = habits.length > 0 ? habits.every((h) => r.habits.has(h.id)) : (a.days[date]?.miniDone ?? false)
  return { chess, synth, art, city, opera: chess && synth && art && city }
}
