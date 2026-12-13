// Pure logic behind the fitness journal: periods, habit rows and session rows.
import type { Account, Workout } from '../api/types'
import { addDays, fromISODate, toISODate, weekStart, type ISODate } from './dates'
import { dayOf, reached, walkingOf } from './walking'

export type Period = 'week' | 'month' | 'all'
export interface Range { from: ISODate; to: ISODate }

/** The week (Monday first) or month `offset` periods away from today. */
export function periodRange(period: 'week' | 'month', offset: number, now: ISODate): Range {
  if (period === 'week') {
    const from = addDays(weekStart(now), offset * 7)
    return { from, to: addDays(from, 6) }
  }
  const d = fromISODate(now)
  return {
    from: toISODate(new Date(d.getFullYear(), d.getMonth() + offset, 1)),
    to: toISODate(new Date(d.getFullYear(), d.getMonth() + offset + 1, 0)),
  }
}

export const datesIn = ({ from, to }: Range) => {
  const dates: ISODate[] = []
  for (let d = from; d <= to; d = addDays(d, 1)) dates.push(d)
  return dates
}

/** Newest first. `range` is null for "All". */
export const workoutsIn = (workouts: Workout[], range: Range | null) =>
  workouts.filter((w) => !range || (w.date >= range.from && w.date <= range.to)).sort((a, b) => b.date.localeCompare(a.date))

export const HABIT_COLUMNS = ['workout', 'steps', 'water', 'protein', 'sleep', 'mini', 'checkIn'] as const
export type HabitColumn = (typeof HABIT_COLUMNS)[number]

export const WATER_TARGET_ML = 2000
export const SLEEP_TARGET_HOURS = 7

/**
 * One day of the habit tracker, read from records other apps already keep.
 * Nothing here is stored a second time.
 */
export function habitsOn(a: Account, date: ISODate): Record<HabitColumn, boolean> {
  const day = a.days[date]
  return {
    workout: a.workouts.some((w) => w.date === date),
    steps: reached(dayOf(walkingOf(a), date)),
    water: (day?.waterMl ?? 0) >= WATER_TARGET_ML,
    protein: day?.habitsDone.includes('protein') ?? false,
    sleep: (day?.sleepHours ?? 0) >= SLEEP_TARGET_HOURS,
    mini: day?.miniDone ?? false,
    checkIn: day?.habitsDone.includes('checkIn') ?? false,
  }
}

export const completionOn = (a: Account, date: ISODate) => Object.values(habitsOn(a, date)).filter(Boolean).length / HABIT_COLUMNS.length
