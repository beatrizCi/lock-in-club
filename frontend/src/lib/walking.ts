// Pure functions for My Walking Club. Nothing here is stored: statistics are
// worked out from the daily records each time.
import type { Account, StepDay, Walking } from '../api/types'
import { addDays, today, type ISODate } from './dates'

export const DEFAULT_GOAL = 10_000
export const DEFAULT_STRIDE_CM = 75
export const QUICK_ADD = [500, 1000, 2000] as const
export const LIMITS = { steps: [0, 100_000], goal: [1000, 100_000], strideCm: [30, 150] } as const
/** A common figure for a moderate walk. It turns steps into estimated minutes. */
const STEPS_PER_MINUTE = 100

export const walkingOf = (a: Account): Walking => a.walking ?? { goal: DEFAULT_GOAL, strideCm: DEFAULT_STRIDE_CM, days: {} }

/** A day keeps the goal it had when recorded, so a new goal never rewrites history. */
export function dayOf(walking: Walking, date: ISODate): StepDay {
  return walking.days[date] ?? { steps: 0, goal: walking.goal, rest: false, source: 'manual' }
}

export const reached = (d: StepDay) => d.steps >= d.goal
export const distanceKm = (steps: number, strideCm: number) => (steps * strideCm) / 100_000
export const walkingMinutes = (steps: number) => Math.floor(steps / STEPS_PER_MINUTE)

export interface WalkingStats { total: number; average: number; achieved: number; currentStreak: number; longestStreak: number }

/**
 * Streaks are deliberately forgiving: a rest day is skipped, one missed day is
 * overlooked, and today is never counted as missed while it is still going on.
 * Two missed days in a row start a new streak.
 */
export function walkingStats(walking: Walking, now: ISODate = today()): WalkingStats {
  const recorded = Object.values(walking.days).filter((d) => d.steps > 0)
  const total = recorded.reduce((sum, d) => sum + d.steps, 0)
  let current = 0
  let longest = 0
  let missed = 0
  const first = Object.keys(walking.days).sort()[0]
  for (let date = first; date && date <= now; date = addDays(date, 1)) {
    const day = dayOf(walking, date)
    if (reached(day)) {
      current += 1
      missed = 0
      longest = Math.max(longest, current)
    } else if (!day.rest && date !== now) {
      missed += 1
      if (missed > 1) current = 0
    }
  }
  return { total, average: recorded.length ? Math.round(total / recorded.length) : 0, achieved: recorded.filter(reached).length, currentStreak: current, longestStreak: longest }
}
