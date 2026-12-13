// The workouts of the 30 Day Hard programme: what every member sees. What a
// member does with them is stored separately, in their account.
//
// TO ADD THE PROGRAMME: fill in `exercises` and `videoUrl` below, and SCHEDULE.
// They are empty on purpose: nothing here is made up. Example of an exercise:
//   { id: 'lowerA-1', name: '…', sets: 3, reps: '12' }
// Keep each id stable, because members' weights and notes are filed under it.
import type { Exercise } from '../api/types'
import type { ISODate } from '../lib/dates'
import type { MuscleId, WorkoutId } from './catalog'

export interface WorkoutDefinition {
  id: WorkoutId
  kind: 'gym' | 'pilates' | 'recovery'
  minutes: number | null // null when the programme gives no duration
  muscles: MuscleId[]
  exercises: Exercise[]
  videoUrl: string | null
}

const empty = { exercises: [] as Exercise[], videoUrl: null }

export const WORKOUTS: WorkoutDefinition[] = [
  { ...empty, id: 'lowerA', kind: 'gym', minutes: null, muscles: ['lower'] },
  { ...empty, id: 'expressCore', kind: 'pilates', minutes: 15, muscles: ['core'] },
  { ...empty, id: 'upperB', kind: 'gym', minutes: null, muscles: ['upper', 'core'] },
  { ...empty, id: 'fullPilates', kind: 'pilates', minutes: 25, muscles: ['full'] },
  { ...empty, id: 'glutesC', kind: 'gym', minutes: null, muscles: ['glutes', 'abs'] },
  { ...empty, id: 'band', kind: 'pilates', minutes: 40, muscles: [] },
  { ...empty, id: 'reset', kind: 'recovery', minutes: null, muscles: [] },
]

/** Week 1 of the plan. */
export const SCHEDULE_DATES: ISODate[] = ['2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08']

/** Which workout falls on which date, e.g. { '2026-12-02': 'lowerA' }. Until filled in, members choose. */
export const SCHEDULE: Partial<Record<ISODate, WorkoutId>> = {}

/** In the library, but not part of the Week 1 plan. */
export const UNSCHEDULED: WorkoutId[] = ['glutesC']
