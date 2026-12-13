// Fictional members. They have a set-up journal but no tracked progress.
import { DECEMBER_CHALLENGE } from '../../content/catalog'
import type { Account, Journey, User } from '../types'

export const DEMO_PASSWORD = 'demo-club-2026'
export const DEMO_MEMBERS = [
  { id: 'demo-clara', firstName: 'Clara', lastName: 'Bloom', email: 'clara@lockin.example', language: 'en', inviteCode: 'CLARA-ROSE' },
  { id: 'demo-marina', firstName: 'Marina', lastName: 'Flores', email: 'marina@lockin.example', language: 'pt-BR', inviteCode: 'MARINA-IPE' },
] as const

export function emptyAccount(user: User): Account {
  return {
    user,
    profile: { displayName: user.firstName, bio: '', motivation: '', photo: null, cover: 'sky', coverImage: null },
    preferences: { units: 'metric', notifyDaily: true, notifyWeekly: true, notifyFriends: false, showNameOnInvites: true },
    journey: null, challenge: null,
    days: {}, workouts: [], sets: [], goals: [], journal: [], reflections: {}, routines: [], dates: [],
  }
}

export function demoAccounts(): Account[] {
  const journey: Journey = {
    why: '', achieve: '', motivates: '',
    level: 'beginner', location: 'home', equipment: ['mat'], activities: ['pilates', 'walking'],
    waterGoalMl: 2000, sleepGoalHours: 8, movementGoalMin: 30,
    habits: [{ id: 'journal', preset: 'journal' }, { id: 'outdoors', preset: 'outdoors' }],
  }
  return DEMO_MEMBERS.map((m) => ({
    ...emptyAccount({ ...m, emailVerified: true, createdAt: '2026-11-28' }),
    journey,
    challenge: { kind: 'december', ...DECEMBER_CHALLENGE },
  }))
}
