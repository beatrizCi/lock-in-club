// A stand-in for the Go REST API. It is NOT security: everything here runs in
// the browser and anyone can edit it. Passwords are checked for shape and then
// thrown away; they are never written to storage.
import { WORKOUTS } from '../../content/workoutProgramme'
import { today } from '../../lib/dates'
import { planFor, trainingOf } from '../../lib/workouts'
import { dayOf, LIMITS, walkingOf } from '../../lib/walking'
import { readStorage, writeStorage } from '../../lib/storage'
import { ApiError, type Account, type ApiClient, type DayRecord, type MediaItem, type StepDay, type Suggestion, type Training, type Walking } from '../types'
import { EXAMPLE_MEDIA } from '../../content/exampleMedia'
import { DEMO_PASSWORD, demoAccounts, emptyAccount } from './seed'

const DB_KEY = 'lockinclub.mock.v1'
const SESSION_KEY = 'lockinclub.mock.session' // real app: an HttpOnly cookie
const DEMO_IDS = new Set(demoAccounts().map((a) => a.user.id))
const resetTokens = new Map<string, string>()

// Stored under `shelf`, the name the first version of the prototype used.
type StoredSuggestion = { id: string; title: string; ownerId: string | null }
interface Database { accounts: Account[]; shelf?: StoredSuggestion[] }

function load(): Database {
  const raw = readStorage(DB_KEY)
  if (raw) {
    try {
      return JSON.parse(raw) as Database
    } catch {
      // Unreadable data: start again with the demo members.
    }
  }
  return { accounts: demoAccounts() }
}

function save(db: Database) {
  writeStorage(DB_KEY, JSON.stringify(db))
}

const delay = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms))
const newId = () => Math.random().toString(36).slice(2, 10)
const normalise = (email: string) => email.trim().toLowerCase()
const findByEmail = (db: Database, email: string) => db.accounts.find((a) => a.user.email === normalise(email))

function sessionAccount(db: Database): Account {
  const account = db.accounts.find((a) => a.user.id === readStorage(SESSION_KEY))
  if (!account) throw new ApiError('unauthorized')
  return account
}

/** Changes only the signed-in member's records, then returns a fresh copy. */
async function mutate(change: (account: Account) => void): Promise<Account> {
  await delay(40)
  const db = load()
  const account = sessionAccount(db)
  change(account)
  save(db)
  return structuredClone(account)
}

// Visitors have no session: they may read and add suggestions, but not remove them.
const visitorId = () => readStorage(SESSION_KEY) || null
const suggestionsFor = (db: Database): Suggestion[] => {
  const me = visitorId()
  return (db.shelf ?? []).map(({ id, title, ownerId }) => ({ id, title, mine: me !== null && ownerId === me }))
}

async function changeSuggestions(change: (list: StoredSuggestion[]) => StoredSuggestion[]) {
  await delay(40)
  const db = load()
  db.shelf = change(db.shelf ?? [])
  // Suggestions have no account to roll back to, so tell the visitor if nothing was kept.
  if (!writeStorage(DB_KEY, JSON.stringify(db))) throw new ApiError('storage')
  return suggestionsFor(db)
}

/** Like `mutate`, for the collection. Uploaded covers can fill localStorage, so a failed write is reported. */
async function changeCollection(change: (items: MediaItem[]) => MediaItem[]): Promise<Account> {
  await delay(40)
  const db = load()
  const account = sessionAccount(db)
  account.collection = change(account.collection ?? structuredClone(EXAMPLE_MEDIA))
  if (!writeStorage(DB_KEY, JSON.stringify(db))) throw new ApiError('storage')
  return structuredClone(account)
}

function move<T extends { id: string }>(items: T[], id: string, delta: number) {
  const from = items.findIndex((i) => i.id === id)
  const to = from + delta
  if (from < 0 || to < 0 || to >= items.length) return items
  const next = [...items]
  ;[next[from], next[to]] = [next[to], next[from]]
  return next
}

// Demo members have a published password. Members created in the prototype have
// no stored password, so any password of the right length is accepted.
const passwordMatches = (account: Account, password: string) =>
  DEMO_IDS.has(account.user.id) ? password === DEMO_PASSWORD : password.length >= 8

const clamp = (n: number, [min, max]: readonly [number, number]) => Math.min(max, Math.max(min, Math.round(n) || 0))

/** The server will repeat these checks: a future date or an absurd count is refused or capped. */
function changeSteps(date: string, change: (day: StepDay) => StepDay) {
  return mutate((a) => {
    if (date > today()) throw new ApiError('unknown')
    const walking: Walking = walkingOf(a)
    const next = change(dayOf(walking, date))
    a.walking = { ...walking, days: { ...walking.days, [date]: { ...next, steps: clamp(next.steps, LIMITS.steps), source: 'manual' } } }
  })
}

/** Like `mutate`, for training records. Exercise photos can fill localStorage, so a failed write is reported. */
async function changeTraining(change: (training: Training, account: Account) => void): Promise<Account> {
  await delay(40)
  const db = load()
  const account = sessionAccount(db)
  account.training = structuredClone(trainingOf(account))
  change(account.training, account)
  if (!writeStorage(DB_KEY, JSON.stringify(db))) throw new ApiError('storage')
  return structuredClone(account)
}

/** Pictures can fill localStorage, so a failed write is reported. */
async function changeVision(change: (account: Account) => void): Promise<Account> {
  await delay(40)
  const db = load()
  const account = sessionAccount(db)
  change(account)
  if (!writeStorage(DB_KEY, JSON.stringify(db))) throw new ApiError('storage')
  return structuredClone(account)
}

const EMPTY_DAY: DayRecord = { waterMl: 0, sleepHours: 0, habitsDone: [], miniDone: false }
const without = <T extends { id: string }>(items: T[], id: string) => items.filter((i) => i.id !== id)

export const mockClient: ApiClient = {
  async getSession() {
    const id = readStorage(SESSION_KEY)
    return load().accounts.find((a) => a.user.id === id) ?? null
  },

  async register(input) {
    await delay(700)
    const db = load()
    if (findByEmail(db, input.email)) throw new ApiError('emailTaken')
    const id = newId()
    const account = emptyAccount({
      id,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      email: normalise(input.email),
      emailVerified: false,
      language: input.language,
      createdAt: today(),
      inviteCode: `CLUB-${id.toUpperCase()}`,
    })
    db.accounts.push(account)
    save(db)
    writeStorage(SESSION_KEY, id)
    return account
  },

  async login(email, password) {
    await delay(700)
    const account = findByEmail(load(), email)
    if (!account || !passwordMatches(account, password)) throw new ApiError('invalidCredentials')
    writeStorage(SESSION_KEY, account.user.id)
    return account
  },

  async logout() {
    await delay()
    writeStorage(SESSION_KEY, '')
  },

  verifyEmail: () => mutate((a) => { a.user.emailVerified = true }),

  async requestPasswordReset(email) {
    await delay(600)
    const account = findByEmail(load(), email)
    if (!account || DEMO_IDS.has(account.user.id)) return { simulatedToken: null }
    const token = newId()
    resetTokens.set(token, account.user.id)
    return { simulatedToken: token }
  },

  async resetPassword(token) {
    await delay(600)
    if (!resetTokens.delete(token)) throw new ApiError('invalidToken')
  },

  async changeEmail(email, currentPassword) {
    await delay(500)
    const db = load()
    const account = sessionAccount(db)
    if (!passwordMatches(account, currentPassword)) throw new ApiError('wrongPassword')
    const owner = findByEmail(db, email)
    if (owner && owner !== account) throw new ApiError('emailTaken')
    account.user.email = normalise(email)
    account.user.emailVerified = false
    save(db)
    return structuredClone(account)
  },

  async changePassword(currentPassword) {
    await delay(500)
    if (!passwordMatches(sessionAccount(load()), currentPassword)) throw new ApiError('wrongPassword')
  },

  async deleteAccount() {
    await delay(500)
    const db = load()
    const { user } = sessionAccount(db)
    db.accounts = db.accounts.filter((a) => a.user.id !== user.id)
    db.shelf = db.shelf?.filter((r) => r.ownerId !== user.id)
    save(db)
    writeStorage(SESSION_KEY, '')
  },

  async getInviter(code) {
    const inviter = load().accounts.find((a) => a.user.inviteCode === code)
    // Only the first name leaves the account, and only if the member allows it.
    return inviter?.preferences.showNameOnInvites ? { firstName: inviter.user.firstName } : null
  },

  setWorkoutFavourite: (id, favourite) => changeTraining((tr) => {
    tr.favourites = favourite ? [...new Set([...tr.favourites, id])] : tr.favourites.filter((f) => f !== id)
  }),
  updateWorkoutSettings: (id, { difficulty, video }) => changeTraining((tr) => {
    if (difficulty !== undefined) tr.difficulty[id] = difficulty || undefined
    if (video !== undefined) tr.videos[id] = video || undefined
  }),
  addExercise: (id, exercise) => changeTraining((tr) => {
    tr.plans[id] = [...(tr.plans[id] ?? []), { ...exercise, id: newId(), sets: clamp(exercise.sets, [1, 10]) }]
  }),
  removeExercise: (id, exerciseId) => changeTraining((tr) => {
    tr.plans[id] = without(tr.plans[id] ?? [], exerciseId)
    delete tr.images[exerciseId]
  }),
  saveExerciseNote: (key, note) => changeTraining((tr) => { tr.notes[key] = note.slice(0, 500) }),
  saveExerciseImage: (exerciseId, image) => changeTraining((tr) => { tr.images[exerciseId] = image }),
  saveSet: (id, exerciseId, index, entry) => changeTraining((tr) => {
    const active = (tr.active[id] ??= { sets: {}, checks: [] })
    const sets = (active.sets[exerciseId] ??= [])
    while (sets.length < index) sets.push({ kg: 0, reps: 0, done: false })
    sets[index] = { kg: Math.max(0, entry.kg || 0), reps: clamp(entry.reps, [0, 1000]), done: entry.done }
    if (sets[index].kg > 0) tr.lastKg[exerciseId] = sets[index].kg
  }),
  setRecoveryCheck: (id, check, done) => changeTraining((tr) => {
    const active = (tr.active[id] ??= { sets: {}, checks: [] })
    active.checks = done ? [...new Set([...active.checks, check])] : active.checks.filter((c) => c !== check)
  }),
  finishWorkout: (id, { date, minutes }) => changeTraining((tr, a) => {
    const workout = WORKOUTS.find((w) => w.id === id)
    if (!workout || date > today()) throw new ApiError('unknown')
    const active = tr.active[id]
    let setsDone = 0
    // Completed sets also go into the weight log, so weights have one history.
    for (const exercise of planFor(tr, workout)) {
      for (const set of active?.sets[exercise.id] ?? []) {
        if (!set.done) continue
        setsDone += 1
        if (set.reps > 0) a.sets.unshift({ id: newId(), date, exercise: null, customName: exercise.name, weightKg: set.kg, reps: set.reps })
      }
    }
    // Finishing the same workout again on the same day replaces the record.
    for (const old of tr.sessions.filter((s) => s.workoutId === id && s.date === date)) {
      a.workouts = without(a.workouts, old.workoutLogId)
      tr.sessions = without(tr.sessions, old.id)
    }
    const workoutLogId = newId()
    const activity = workout.kind === 'gym' ? 'strength' : workout.kind === 'pilates' ? 'pilates' : 'walking'
    a.workouts.unshift({ id: workoutLogId, date, activity, minutes: clamp(minutes, [1, 600]), notes: '' })
    tr.sessions.unshift({ id: newId(), workoutId: id, date, minutes: clamp(minutes, [1, 600]), setsDone, workoutLogId })
    delete tr.active[id]
  }),
  removeSession: (sessionId) => changeTraining((tr, a) => {
    const session = tr.sessions.find((s) => s.id === sessionId)
    if (session) a.workouts = without(a.workouts, session.workoutLogId)
    tr.sessions = without(tr.sessions, sessionId)
  }),
  scheduleWorkout: (date, id) => changeTraining((tr) => { tr.schedule[date] = id }),

  addVisionPin: (input) => changeVision((a) => { a.vision = [{ ...input, id: newId() }, ...(a.vision ?? [])] }),
  setVisionCaption: (id, caption) => changeVision((a) => { a.vision = a.vision?.map((v) => (v.id === id ? { ...v, caption: caption.slice(0, 80) } : v)) }),
  removeVisionPin: (id) => changeVision((a) => { a.vision = without(a.vision ?? [], id) }),

  addSteps: (date, steps) => changeSteps(date, (d) => ({ ...d, steps: d.steps + steps })),
  saveStepDay: (date, patch) => changeSteps(date, (d) => ({ ...d, ...patch })),
  removeStepDay: (date) => mutate((a) => { if (a.walking) delete a.walking.days[date] }),
  updateWalking: (patch) => mutate((a) => {
    const walking = walkingOf(a)
    const goal = clamp(patch.goal ?? walking.goal, LIMITS.goal)
    const strideCm = clamp(patch.strideCm ?? walking.strideCm, LIMITS.strideCm)
    // A new goal applies from today. Earlier days keep the goal they had.
    const current = walking.days[today()]
    const days = current ? { ...walking.days, [today()]: { ...current, goal } } : walking.days
    a.walking = { goal, strideCm, days }
  }),

  saveMedia: (item) => changeCollection((items) =>
    items.some((i) => i.id === item.id) ? items.map((i) => (i.id === item.id ? item : i)) : [item, ...items]),
  removeMedia: (id) => changeCollection((items) => without(items, id)),
  moveMedia: (id, delta) => changeCollection((items) => move(items, id, delta)),

  async listSuggestions() {
    await delay(40)
    return suggestionsFor(load())
  },
  addSuggestion: (title) => changeSuggestions((list) => [{ id: newId(), title: title.trim().slice(0, 100), ownerId: visitorId() }, ...list]),
  // Members can only take down what they added themselves.
  removeSuggestion: (id) => changeSuggestions((list) => list.filter((r) => r.id !== id || r.ownerId === null || r.ownerId !== visitorId())),

  markSolved: (puzzleId) => mutate((a) => { a.solved = [...new Set([...(a.solved ?? []), puzzleId])] }),
  completeOnboarding: (input) => mutate((a) => {
    a.user.firstName = input.firstName.trim()
    a.user.language = input.language
    a.profile.displayName = a.user.firstName
    a.profile.photo = input.photo
    a.profile.motivation = input.journey.motivates
    a.journey = input.journey
    a.challenge = input.challenge
    if (input.journey.achieve.trim()) a.goals.push({ id: newId(), text: input.journey.achieve.trim(), done: false })
  }),
  updateUser: (patch) => mutate((a) => { Object.assign(a.user, patch) }),
  updateProfile: (patch) => mutate((a) => { Object.assign(a.profile, patch) }),
  updatePreferences: (patch) => mutate((a) => { Object.assign(a.preferences, patch) }),

  updateDay: (date, patch) => mutate((a) => { a.days[date] = { ...EMPTY_DAY, ...a.days[date], ...patch } }),
  addWorkout: (input) => mutate((a) => { a.workouts.unshift({ ...input, id: newId() }) }),
  // A workout made by finishing a session is one record in two places: keep them in step.
  updateWorkout: (id, input) => mutate((a) => {
    a.workouts = a.workouts.map((w) => (w.id === id ? { ...input, id } : w))
    if (a.training) a.training.sessions = a.training.sessions.map((s) => (s.workoutLogId === id ? { ...s, date: input.date, minutes: input.minutes } : s))
  }),
  removeWorkout: (id) => mutate((a) => {
    a.workouts = without(a.workouts, id)
    if (a.training) a.training.sessions = a.training.sessions.filter((s) => s.workoutLogId !== id)
  }),
  addSet: (input) => mutate((a) => { a.sets.unshift({ ...input, id: newId() }) }),
  removeSet: (id) => mutate((a) => { a.sets = without(a.sets, id) }),
  addGoal: (text) => mutate((a) => { a.goals.push({ id: newId(), text, done: false }) }),
  setGoalDone: (id, done) => mutate((a) => { a.goals = a.goals.map((g) => (g.id === id ? { ...g, done } : g)) }),
  removeGoal: (id) => mutate((a) => { a.goals = without(a.goals, id) }),
  addJournalEntry: (input) => mutate((a) => { a.journal.unshift({ ...input, id: newId() }) }),
  removeJournalEntry: (id) => mutate((a) => { a.journal = without(a.journal, id) }),
  saveReflection: (week, reflection) => mutate((a) => { a.reflections[week] = reflection }),
  addRoutine: (input) => mutate((a) => { a.routines.unshift({ ...input, id: newId(), favourite: false }) }),
  setRoutineFavourite: (id, favourite) => mutate((a) => { a.routines = a.routines.map((r) => (r.id === id ? { ...r, favourite } : r)) }),
  removeRoutine: (id) => mutate((a) => { a.routines = without(a.routines, id) }),
  addImportantDate: (input) => mutate((a) => { a.dates.push({ ...input, id: newId() }); a.dates.sort((x, y) => x.date.localeCompare(y.date)) }),
  removeImportantDate: (id) => mutate((a) => { a.dates = without(a.dates, id) }),
}
