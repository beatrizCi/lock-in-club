// The contract between the UI and the backend. The Go structs should use these
// field names as their JSON tags.
import type { Activity, CoverId, Equipment, ExerciseId, Level, PresetHabit, TrainingLocation, WorkoutId, RecoveryCheck } from '../content/catalog'
import type { Language } from '../i18n'
import type { ISODate } from '../lib/dates'

export interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  emailVerified: boolean
  language: Language
  createdAt: ISODate
  inviteCode: string
}

export interface Profile {
  displayName: string
  bio: string
  motivation: string
  photo: string | null // data URL in the mock; a media URL from the real API
  cover: CoverId | 'custom'
  coverImage: string | null
}

export interface Preferences {
  units: 'metric' | 'imperial'
  notifyDaily: boolean
  notifyWeekly: boolean
  notifyFriends: boolean
  showNameOnInvites: boolean
}

export type Habit = { id: string; preset: PresetHabit } | { id: string; label: string }

export interface Journey {
  why: string
  achieve: string
  motivates: string
  level: Level
  location: TrainingLocation
  equipment: Equipment[]
  activities: Activity[]
  waterGoalMl: number
  sleepGoalHours: number
  movementGoalMin: number
  habits: Habit[]
}

export interface Challenge {
  kind: 'december' | 'personal'
  startDate: ISODate
  lengthDays: number
}

export interface DayRecord {
  waterMl: number
  sleepHours: number
  habitsDone: string[]
  miniDone: boolean
}

export interface Workout { id: string; date: ISODate; activity: Activity; minutes: number; notes: string }
export interface ExerciseSet { id: string; date: ISODate; exercise: ExerciseId | null; customName: string; weightKg: number; reps: number }
export interface Goal { id: string; text: string; done: boolean }
export interface JournalEntry { id: string; date: ISODate; text: string }
export interface Reflection { proud: string; hard: string; next: string }
export interface Routine { id: string; name: string; activity: Activity; notes: string; favourite: boolean }
export interface ImportantDate { id: string; date: ISODate; label: string }

export const MEDIA_KINDS = ['music', 'book', 'film', 'concert'] as const
export type MediaKind = (typeof MEDIA_KINDS)[number]

interface MediaBase {
  id: string
  title: string // album, book, film or tour name
  cover: string | null // URL, or a data URL for uploads in the mock
  notes: string
  favourite: boolean
}

/** A discriminated union: check `kind` and TypeScript knows which fields exist. */
export type MediaItem =
  | (MediaBase & { kind: 'music'; artist: string; year: number | null; label: string; link: string })
  | (MediaBase & { kind: 'book'; author: string; year: number | null; status: 'toRead' | 'read' })
  | (MediaBase & { kind: 'film'; director: string; year: number | null; status: 'toWatch' | 'watched'; rating: number | null })
  | (MediaBase & { kind: 'concert'; artist: string; venue: string; city: string; date: ISODate | ''; status: 'upcoming' | 'attended' | 'wishlist' })

/**
 * Suggestions are public: visitors can send them without an account. The server
 * never says who sent one, only whether it was the person asking.
 */
export interface Suggestion { id: string; title: string; mine: boolean }

/** Where a step count came from. Only 'manual' exists until a device can really be connected. */
export type StepSource = 'manual' | 'appleHealth' | 'healthConnect' | 'wearable'

export interface StepDay { steps: number; goal: number; rest: boolean; source: StepSource }

/** Kept apart from workouts: recording steps never creates or completes a workout. */
export interface Walking {
  goal: number // used for days not recorded yet
  strideCm: number // only for estimating distance
  days: Record<ISODate, StepDay>
}

/** One exercise of a programme. `reps` is text, for prescriptions like "10 each side". */
export interface Exercise { id: string; name: string; sets: number; reps: string }
export interface SetEntry { kg: number; reps: number; done: boolean }
/** A workout that has been started but not finished. */
export interface ActiveSession { sets: Record<string, SetEntry[]>; checks: RecoveryCheck[] }
export interface CompletedSession { id: string; workoutId: WorkoutId; date: ISODate; minutes: number; setsDone: number; workoutLogId: string }

/** A member's own training records. The workouts themselves live in `content/`. */
export interface Training {
  favourites: WorkoutId[]
  difficulty: Partial<Record<WorkoutId, Level>>
  videos: Partial<Record<WorkoutId, string>>
  plans: Partial<Record<WorkoutId, Exercise[]>> // entered by the member where the programme has none
  notes: Record<string, string> // by exercise id, or workout id
  images: Record<string, string> // by exercise id; data URLs in the mock
  lastKg: Record<string, number>
  active: Partial<Record<WorkoutId, ActiveSession>>
  sessions: CompletedSession[]
  schedule: Record<ISODate, WorkoutId | ''>
}

/** A picture on the member's vision board. Private, like the journal. */
export interface VisionPin { id: string; image: string; caption: string }

/** Everything that belongs to the signed-in member, and to nobody else. */
export interface Account {
  user: User
  profile: Profile
  preferences: Preferences
  journey: Journey | null // null until onboarding is finished
  challenge: Challenge | null
  days: Record<ISODate, DayRecord>
  workouts: Workout[]
  sets: ExerciseSet[]
  goals: Goal[]
  journal: JournalEntry[]
  reflections: Record<ISODate, Reflection> // keyed by the week's Monday
  routines: Routine[]
  dates: ImportantDate[]
  solved?: string[] // puzzle ids
  collection?: MediaItem[] // the member's own shelf; private
  walking?: Walking
  training?: Training
  vision?: VisionPin[]
}

export interface RegisterInput {
  firstName: string
  lastName: string
  email: string
  password: string
  language: Language
  acceptedTerms: boolean
  inviteCode?: string
}

export interface OnboardingInput {
  firstName: string
  language: Language
  photo: string | null
  journey: Journey
  challenge: Challenge
}

export type ApiErrorCode = 'invalidCredentials' | 'emailTaken' | 'invalidToken' | 'wrongPassword' | 'unauthorized' | 'storage' | 'unknown'

export class ApiError extends Error {
  readonly code: ApiErrorCode
  constructor(code: ApiErrorCode) {
    super(code)
    this.code = code
  }
}

/**
 * No method accepts a user id. The server takes the identity from the session,
 * so one member can never ask for another member's records.
 */
export interface ApiClient {
  getSession(): Promise<Account | null>
  register(input: RegisterInput): Promise<Account>
  login(email: string, password: string): Promise<Account>
  logout(): Promise<void>
  verifyEmail(): Promise<Account>
  requestPasswordReset(email: string): Promise<{ simulatedToken: string | null }>
  resetPassword(token: string, password: string): Promise<void>
  changeEmail(email: string, currentPassword: string): Promise<Account>
  changePassword(currentPassword: string, newPassword: string): Promise<void>
  deleteAccount(): Promise<void>
  getInviter(code: string): Promise<{ firstName: string } | null>

  completeOnboarding(input: OnboardingInput): Promise<Account>
  updateUser(patch: Partial<Pick<User, 'firstName' | 'lastName' | 'language'>>): Promise<Account>
  updateProfile(patch: Partial<Profile>): Promise<Account>
  updatePreferences(patch: Partial<Preferences>): Promise<Account>

  updateDay(date: ISODate, patch: Partial<DayRecord>): Promise<Account>
  addWorkout(input: Omit<Workout, 'id'>): Promise<Account>
  updateWorkout(id: string, input: Omit<Workout, 'id'>): Promise<Account>
  removeWorkout(id: string): Promise<Account> // also removes the session that created it
  addSet(input: Omit<ExerciseSet, 'id'>): Promise<Account>
  removeSet(id: string): Promise<Account>
  addGoal(text: string): Promise<Account>
  setGoalDone(id: string, done: boolean): Promise<Account>
  removeGoal(id: string): Promise<Account>
  addJournalEntry(input: Omit<JournalEntry, 'id'>): Promise<Account>
  removeJournalEntry(id: string): Promise<Account>
  saveReflection(weekStart: ISODate, reflection: Reflection): Promise<Account>
  addRoutine(input: Omit<Routine, 'id' | 'favourite'>): Promise<Account>
  setRoutineFavourite(id: string, favourite: boolean): Promise<Account>
  removeRoutine(id: string): Promise<Account>
  addImportantDate(input: Omit<ImportantDate, 'id'>): Promise<Account>
  removeImportantDate(id: string): Promise<Account>
  markSolved(puzzleId: string): Promise<Account>

  setWorkoutFavourite(id: WorkoutId, favourite: boolean): Promise<Account>
  updateWorkoutSettings(id: WorkoutId, patch: { difficulty?: Level | ''; video?: string }): Promise<Account>
  addExercise(id: WorkoutId, exercise: Omit<Exercise, 'id'>): Promise<Account>
  removeExercise(id: WorkoutId, exerciseId: string): Promise<Account>
  saveExerciseNote(key: string, note: string): Promise<Account>
  saveExerciseImage(exerciseId: string, image: string): Promise<Account>
  saveSet(id: WorkoutId, exerciseId: string, index: number, entry: SetEntry): Promise<Account>
  setRecoveryCheck(id: WorkoutId, check: RecoveryCheck, done: boolean): Promise<Account>
  finishWorkout(id: WorkoutId, input: { date: ISODate; minutes: number }): Promise<Account>
  removeSession(sessionId: string): Promise<Account>
  scheduleWorkout(date: ISODate, id: WorkoutId | ''): Promise<Account>

  addVisionPin(input: Omit<VisionPin, 'id'>): Promise<Account>
  setVisionCaption(id: string, caption: string): Promise<Account>
  removeVisionPin(id: string): Promise<Account>

  addSteps(date: ISODate, steps: number): Promise<Account>
  saveStepDay(date: ISODate, patch: Partial<Pick<StepDay, 'steps' | 'rest'>>): Promise<Account>
  removeStepDay(date: ISODate): Promise<Account>
  updateWalking(patch: Partial<Pick<Walking, 'goal' | 'strideCm'>>): Promise<Account>

  saveMedia(item: MediaItem): Promise<Account> // adds when the id is new
  removeMedia(id: string): Promise<Account>
  moveMedia(id: string, delta: -1 | 1): Promise<Account>

  listSuggestions(): Promise<Suggestion[]>
  addSuggestion(title: string): Promise<Suggestion[]>
  removeSuggestion(id: string): Promise<Suggestion[]>
}
