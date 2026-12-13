// Stable ids only. Their visible names live in the translation files.
export const LEVELS = ['beginner', 'intermediate', 'advanced'] as const
export const LOCATIONS = ['home', 'gym'] as const
export const EQUIPMENT = ['none', 'mat', 'dumbbells', 'kettlebell', 'bands', 'barbell', 'machines', 'pilatesRing'] as const
export const ACTIVITIES = ['pilates', 'strength', 'walking', 'yoga', 'running', 'dance', 'cycling', 'swimming'] as const
/** What the workout log offers. `dance` stays valid for older records. */
export const LOG_ACTIVITIES = ['strength', 'pilates', 'walking', 'running', 'cycling', 'swimming', 'yoga', 'stretching', 'other'] as const
export const EXERCISES = ['squat', 'deadlift', 'hipThrust', 'lunge', 'benchPress', 'shoulderPress', 'row', 'latPulldown', 'bicepCurl', 'gluteBridge'] as const
export const PRESET_HABITS = ['journal', 'outdoors', 'read', 'stretch', 'noPhone', 'skincare'] as const
export const MINI_CHALLENGES = ['gratitude', 'bottle', 'call', 'corner', 'sky'] as const
export const COVERS = ['sky', 'dusk', 'meadow'] as const

export const WORKOUT_IDS = ['lowerA', 'expressCore', 'upperB', 'fullPilates', 'glutesC', 'band', 'reset'] as const
export const MUSCLES = ['lower', 'core', 'upper', 'full', 'glutes', 'abs'] as const
export const RECOVERY_CHECKS = ['walk', 'stretch'] as const

export const DECEMBER_CHALLENGE = { startDate: '2026-12-01', lengthDays: 30 } as const

export type Level = (typeof LEVELS)[number]
export type TrainingLocation = (typeof LOCATIONS)[number]
export type Equipment = (typeof EQUIPMENT)[number]
export type Activity = (typeof ACTIVITIES)[number] | (typeof LOG_ACTIVITIES)[number]
export type ExerciseId = (typeof EXERCISES)[number]
export type PresetHabit = (typeof PRESET_HABITS)[number]
export type CoverId = (typeof COVERS)[number]
export type WorkoutId = (typeof WORKOUT_IDS)[number]
export type MuscleId = (typeof MUSCLES)[number]
export type RecoveryCheck = (typeof RECOVERY_CHECKS)[number]
