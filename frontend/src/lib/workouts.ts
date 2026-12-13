// Pure helpers for the Workout Shelf.
import type { Account, Exercise, Training } from '../api/types'
import type { WorkoutDefinition } from '../content/workoutProgramme'
import { addDays, weekStart, today, type ISODate } from './dates'

export const trainingOf = (a: Account): Training =>
  a.training ?? { favourites: [], difficulty: {}, videos: {}, plans: {}, notes: {}, images: {}, lastKg: {}, active: {}, sessions: [], schedule: {} }

/** The programme wins; a member's own list is only used where it is empty. */
export const planFor = (training: Training, workout: WorkoutDefinition): Exercise[] =>
  workout.exercises.length ? workout.exercises : (training.plans[workout.id] ?? [])

/** Which days of the current week (Monday first) have at least one session. */
export function trainedThisWeek(training: Training, now: ISODate = today()) {
  const monday = weekStart(now)
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i)).map((date) => ({ date, trained: training.sessions.some((s) => s.date === date) }))
}

export function isYouTube(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'].includes(url.hostname)
  } catch {
    return false
  }
}
