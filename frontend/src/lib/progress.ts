// Pure functions: progress is always computed from records, never stored.
import type { Account, Challenge } from '../api/types'
import { addDays, daysBetween, type ISODate } from './dates'
import { walkingMinutes } from './walking'

/**
 * Minutes towards the daily movement habit: logged workouts plus walking. A walk
 * may be logged as a workout and also appear in the step count, so only the
 * larger of those two is used.
 */
export function movementOn(a: Account, date: ISODate) {
  let walked = 0
  let other = 0
  for (const w of a.workouts) {
    if (w.date !== date) continue
    if (w.activity === 'walking') walked += w.minutes
    else other += w.minutes
  }
  return other + Math.max(walked, walkingMinutes(a.walking?.days[date]?.steps ?? 0))
}

export function ritualsOn(a: Account, date: ISODate) {
  const day = a.days[date]
  const j = a.journey
  if (!j) return { movement: false, water: false, sleep: false, habits: new Set<string>(), complete: false }
  const movement = movementOn(a, date) >= j.movementGoalMin
  const water = (day?.waterMl ?? 0) >= j.waterGoalMl
  const sleep = (day?.sleepHours ?? 0) >= j.sleepGoalHours
  const habits = new Set(day?.habitsDone ?? [])
  return { movement, water, sleep, habits, complete: movement && water && sleep && j.habits.every((h) => habits.has(h.id)) }
}

export const challengeEnd = (c: Challenge) => addDays(c.startDate, c.lengthDays - 1)

export function inChallenge(c: Challenge | null, date: ISODate) {
  if (!c) return false
  const offset = daysBetween(c.startDate, date)
  return offset >= 0 && offset < c.lengthDays
}

export function completedChallengeDays(a: Account): number {
  const c = a.challenge
  if (!c) return 0
  return Array.from({ length: c.lengthDays }, (_, i) => addDays(c.startDate, i)).filter((d) => ritualsOn(a, d).complete).length
}

export const BADGES = ['firstWorkout', 'firstDay', 'week', 'writer', 'thirty'] as const

export function earnedBadges(a: Account): Set<(typeof BADGES)[number]> {
  const days = completedChallengeDays(a)
  const rules = { firstWorkout: a.workouts.length > 0, firstDay: days >= 1, week: days >= 7, writer: a.journal.length > 0, thirty: days >= 30 }
  return new Set(BADGES.filter((b) => rules[b]))
}
