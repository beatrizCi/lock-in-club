import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { api, type Challenge, type Habit, type Journey } from '../../api'
import { Mark } from '../../components/art/Icons'
import { Screen } from '../../components/os/Screen'
import { Avatar, PhotoInput } from '../../components/PhotoInput'
import { Choices, RemoveButton, Select, TextArea, TextField } from '../../components/ui'
import { ACTIVITIES, DECEMBER_CHALLENGE, EQUIPMENT, LEVELS, LOCATIONS, PRESET_HABITS } from '../../content/catalog'
import { LANGUAGE_NAMES, LANGUAGES, type Language } from '../../i18n'
import { addDays, today } from '../../lib/dates'
import { useFormat } from '../../lib/format'
import { habitLabel } from '../../lib/habits'
import * as v from '../../lib/validate'
import { useAccount } from '../../state/session'

const STEPS = ['about', 'intention', 'movement', 'rituals', 'challenge'] as const

export function Onboarding() {
  const { t } = useTranslation()
  const { account, run, language, setLanguage } = useAccount()
  const fmt = useFormat()
  const [step, setStep] = useState(0)
  const [firstName, setFirstName] = useState(account.user.firstName)
  const [photo, setPhoto] = useState<string | null>(null)
  const [journey, setJourney] = useState<Journey>({
    why: '', achieve: '', motivates: '', level: 'beginner', location: 'home', equipment: [], activities: [],
    waterGoalMl: 2000, sleepGoalHours: 8, movementGoalMin: 30, habits: [],
  })
  const [custom, setCustom] = useState('')
  const [kind, setKind] = useState<Challenge['kind']>('december')
  const [startDate, setStartDate] = useState(today())
  const [showErrors, setShowErrors] = useState(false)
  const [busy, setBusy] = useState(false)

  const set = <K extends keyof Journey>(key: K, value: Journey[K]) => setJourney((j) => ({ ...j, [key]: value }))
  const name = STEPS[step]
  const stepValid =
    name === 'about' ? firstName.trim() !== '' :
    name === 'rituals' ? journey.waterGoalMl > 0 && journey.sleepGoalHours > 0 && journey.movementGoalMin > 0 :
    name === 'challenge' ? kind === 'december' || startDate !== '' : true

  const presetOn = PRESET_HABITS.filter((p) => journey.habits.some((h) => h.id === p))
  const customHabits = journey.habits.filter((h): h is Extract<Habit, { label: string }> => 'label' in h)

  function addCustom() {
    if (!custom.trim()) return
    set('habits', [...journey.habits, { id: `custom-${Date.now()}`, label: custom.trim() }])
    setCustom('')
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setShowErrors(true)
    if (!stepValid) return v.focusInvalid(e.currentTarget)
    setShowErrors(false)
    if (step < STEPS.length - 1) return setStep(step + 1)
    setBusy(true)
    const challenge: Challenge = kind === 'december'
      ? { kind, ...DECEMBER_CHALLENGE }
      : { kind, startDate, lengthDays: DECEMBER_CHALLENGE.lengthDays }
    const ok = await run(api.completeOnboarding({ firstName, language, photo, journey, challenge }))
    if (!ok) setBusy(false)
  }

  const goal = (key: 'waterGoalMl' | 'sleepGoalHours' | 'movementGoalMin', label: string, show: (n: number) => string, stepSize: number) => (
    <TextField label={label} type="number" inputMode="decimal" min={0} step={stepSize} value={journey[key] || ''}
      hint={journey[key] ? show(journey[key]) : undefined}
      error={showErrors && !(journey[key] > 0) ? 'validation.number' : undefined}
      onChange={(e) => set(key, Number(e.target.value))} />
  )

  return (
    <Screen>
      <div id="content" className="m-auto w-full max-w-xl px-4 py-6">
        {/* The key replays the entrance animation on every step. */}
        <form key={step} noValidate onSubmit={submit} className="window-in flex flex-col gap-5 rounded-xl bg-surface p-6 text-ink shadow-2xl">
          <div>
            <p className="m-0 text-xs text-muted">{t('onboarding.progress', { current: step + 1, total: STEPS.length })}</p>
            <progress className="h-1.5 w-full" max={STEPS.length} value={step + 1} aria-label={t('onboarding.progress', { current: step + 1, total: STEPS.length })} />
            <h1 className="mb-0 mt-2 text-4xl italic">{t(`onboarding.${name}Title`)}</h1>
            <p className="m-0 text-sm text-muted">{t(`onboarding.${name}Lead`)}</p>
          </div>

          {name === 'about' && (
            <>
              <TextField label={t('auth.firstName')} autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)}
                error={showErrors ? v.required(firstName) : undefined} />
              <div className="flex flex-wrap items-center gap-4">
                <Avatar photo={photo} name={firstName || '?'} />
                <PhotoInput label={`${t('profile.uploadPhoto')} (${t('common.optional')})`} onPick={setPhoto} />
              </div>
              <Select label={t('auth.preferredLanguage')} value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
                {LANGUAGES.map((l) => <option key={l} value={l}>{LANGUAGE_NAMES[l]}</option>)}
              </Select>
            </>
          )}

          {name === 'intention' && (['why', 'achieve', 'motivates'] as const).map((key) => (
            <TextArea key={key} label={t(`onboarding.${key}`)} value={journey[key]} onChange={(e) => set(key, e.target.value)} />
          ))}

          {name === 'movement' && (
            <>
              <Choices single legend={t('onboarding.level')} selected={[journey.level]} onChange={([x]) => set('level', x)}
                options={LEVELS.map((id) => ({ id, label: t(`levels.${id}`) }))} />
              <Choices single legend={t('onboarding.location')} selected={[journey.location]} onChange={([x]) => set('location', x)}
                options={LOCATIONS.map((id) => ({ id, label: t(`locations.${id}`) }))} />
              <Choices legend={t('onboarding.equipment')} selected={journey.equipment} onChange={(x) => set('equipment', x)}
                options={EQUIPMENT.map((id) => ({ id, label: t(`equipment.${id}`) }))} />
              <Choices legend={t('onboarding.activitiesLabel')} selected={journey.activities} onChange={(x) => set('activities', x)}
                options={ACTIVITIES.map((id) => ({ id, label: t(`activities.${id}`) }))} />
            </>
          )}

          {name === 'rituals' && (
            <>
              <div className="grid gap-4 @xl:grid-cols-3">
                {goal('waterGoalMl', t('dashboard.water'), fmt.water, 50)}
                {goal('sleepGoalHours', t('dashboard.sleep'), fmt.hours, 0.5)}
                {goal('movementGoalMin', t('dashboard.movement'), fmt.minutes, 5)}
              </div>
              <Choices legend={t('onboarding.habits')} selected={presetOn} options={PRESET_HABITS.map((id) => ({ id, label: t(`habits.${id}`) }))}
                onChange={(ids) => set('habits', [...ids.map((p) => ({ id: p, preset: p })), ...customHabits])} />
              <div className="flex items-end gap-2">
                <div className="min-w-0 flex-1">
                  <TextField label={t('onboarding.customHabit')} value={custom} maxLength={60} onChange={(e) => setCustom(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustom() } }} />
                </div>
                <button type="button" className="btn btn-soft" onClick={addCustom}>{t('common.add')}</button>
              </div>
              {customHabits.length > 0 && (
                <ul className="m-0 list-none p-0 text-sm">
                  {customHabits.map((h) => (
                    <li key={h.id} className="flex items-center gap-2">• {habitLabel(t, h)}
                      <RemoveButton name={h.label} onClick={() => set('habits', journey.habits.filter((x) => x.id !== h.id))} />
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          {name === 'challenge' && (
            <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
              <legend className="sr-only">{t('onboarding.challengeTitle')}</legend>
              {(['december', 'personal'] as const).map((k) => (
                <label key={k} className={`flex cursor-pointer gap-3 rounded-xl border-2 p-4 ${kind === k ? 'border-accent bg-tint' : 'border-line'}`}>
                  <input type="radio" name="challenge" checked={kind === k} onChange={() => setKind(k)} />
                  <span>
                    <strong className="block font-semibold text-base">{t(`onboarding.${k}`)}</strong>
                    <span className="text-xs text-muted">
                      {k === 'december'
                        ? t('onboarding.decemberText', { start: fmt.date(DECEMBER_CHALLENGE.startDate), end: fmt.date(addDays(DECEMBER_CHALLENGE.startDate, DECEMBER_CHALLENGE.lengthDays - 1)) })
                        : t('onboarding.personalText')}
                    </span>
                  </span>
                </label>
              ))}
              {kind === 'personal' && (
                <TextField label={t('onboarding.startDate')} type="date" min={today()} value={startDate} onChange={(e) => setStartDate(e.target.value)}
                  error={showErrors && !startDate ? 'validation.date' : undefined} />
              )}
            </fieldset>
          )}

          <div className="flex justify-between gap-3">
            <button type="button" className={`btn btn-ghost ${step === 0 ? 'invisible' : ''}`} onClick={() => setStep(step - 1)}>{t('common.back')}</button>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {t(busy ? 'onboarding.saving' : step === STEPS.length - 1 ? 'onboarding.finish' : 'common.next')}
            </button>
          </div>
        </form>
      </div>
    </Screen>
  )
}

export function Welcome() {
  const { t } = useTranslation()
  const { account } = useAccount()
  const { date } = useFormat()
  return (
    <Screen>
      <div id="content" className="window-in m-auto max-w-xl px-5 py-10 text-center">
        <Avatar photo={account.profile.photo} name={account.user.firstName} className="mx-auto h-28 w-28 text-5xl" />
        <h1 className="font-display text-5xl uppercase leading-none">{t('onboarding.welcomeTitle', { name: account.user.firstName })}</h1>
        {account.challenge && <p>{t('onboarding.welcomeText', { date: date(account.challenge.startDate) })}</p>}
        <Link to="/dashboard" className="btn btn-glass mt-3">{t('onboarding.welcomeButton')}</Link>
        <Mark className="mx-auto mt-10 w-10 opacity-70" />
      </div>
    </Screen>
  )
}
