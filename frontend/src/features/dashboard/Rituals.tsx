import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { api, type DayRecord } from '../../api'
import { Card, Check } from '../../components/ui'
import { MINI_CHALLENGES } from '../../content/catalog'
import { addDays, daysBetween, today, weekStart } from '../../lib/dates'
import { ML_PER_FLOZ, useFormat } from '../../lib/format'
import { habitLabel } from '../../lib/habits'
import { movementOn, ritualsOn } from '../../lib/progress'
import { walkingMinutes } from '../../lib/walking'
import { useAccount } from '../../state/session'

function Meter({ label, value, max, text, met }: { label: string; value: number; max: number; text: string; met: string }) {
  return (
    <div>
      <p className="m-0 flex flex-wrap justify-between gap-x-2 text-xs">
        <strong>{label}</strong>
        <span>{text}{value >= max && <span className="ml-2 text-accent">✓ {met}</span>}</span>
      </p>
      <progress className="h-2 w-full" max={max} value={Math.min(value, max)} aria-label={label} />
    </div>
  )
}

export function TodayRituals() {
  const { t } = useTranslation()
  const { account, run, notify } = useAccount()
  const fmt = useFormat(account.preferences.units)
  const [busy, setBusy] = useState(false)
  const date = today()
  const journey = account.journey!
  const day = account.days[date]
  const done = ritualsOn(account, date)
  const water = day?.waterMl ?? 0
  const moved = movementOn(account, date)
  const fromSteps = walkingMinutes(account.walking?.days[date]?.steps ?? 0)
  const glass = account.preferences.units === 'metric' ? 250 : 8 * ML_PER_FLOZ

  async function update(patch: Partial<DayRecord>) {
    setBusy(true)
    const next = await api.updateDay(date, patch)
    await run(Promise.resolve(next))
    if (!done.complete && ritualsOn(next, date).complete) notify('notifications.dayComplete')
    setBusy(false)
  }

  return (
    <Card title={t('dashboard.today')} tone="blush">
      <div className="flex flex-col gap-4">
        <div>
          <Meter met={t('dashboard.goalMet')} label={t('dashboard.movement')} value={moved} max={journey.movementGoalMin}
            text={t('dashboard.ofGoal', { value: fmt.minutes(moved), goal: fmt.minutes(journey.movementGoalMin) })} />
          {fromSteps > 0 && <p className="m-0 text-[.7rem] text-muted">{t('walking.fromSteps', { minutes: fmt.minutes(fromSteps) })}</p>}
          {!done.movement && <p className="m-0 text-[.7rem] text-muted">{t('dashboard.movementHint')}</p>}
        </div>
        <div>
          <Meter met={t('dashboard.goalMet')} label={t('dashboard.water')} value={water} max={journey.waterGoalMl}
            text={t('dashboard.ofGoal', { value: fmt.water(water), goal: fmt.water(journey.waterGoalMl) })} />
          <div className="mt-1 flex flex-wrap gap-2">
            <button type="button" className="btn btn-soft" disabled={busy} onClick={() => update({ waterMl: water + glass })}>{t('dashboard.addWater', { amount: fmt.water(glass) })}</button>
            <button type="button" className="btn btn-ghost" disabled={busy || water === 0} onClick={() => update({ waterMl: Math.max(0, water - glass) })}>{t('dashboard.removeWater', { amount: fmt.water(glass) })}</button>
          </div>
        </div>
        <div>
          <Meter met={t('dashboard.goalMet')} label={t('dashboard.sleep')} value={day?.sleepHours ?? 0} max={journey.sleepGoalHours}
            text={t('dashboard.ofGoal', { value: fmt.hours(day?.sleepHours ?? 0), goal: fmt.hours(journey.sleepGoalHours) })} />
          <label className="mt-1 flex items-center gap-2 text-xs">
            {t('dashboard.sleepHours')}
            <input type="number" min={0} max={24} step={0.5} className="field !w-20" defaultValue={day?.sleepHours || ''}
              onBlur={(e) => { const h = Math.min(24, Math.max(0, Number(e.target.value))); if (h !== (day?.sleepHours ?? 0)) void update({ sleepHours: h }) }}
              onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} />
          </label>
        </div>
        {journey.habits.map((h) => (
          <Check key={h.id} label={habitLabel(t, h)} checked={done.habits.has(h.id)}
            onChange={(e) => update({ habitsDone: e.target.checked ? [...done.habits, h.id] : [...done.habits].filter((x) => x !== h.id) })} />
        ))}
      </div>
    </Card>
  )
}

export function WeekTable() {
  const { t } = useTranslation()
  const { account } = useAccount()
  const fmt = useFormat()
  const monday = weekStart(today())
  const week = Array.from({ length: 7 }, (_, i) => addDays(monday, i))
  const states = week.map((d) => ritualsOn(account, d))
  const rows = [
    ...(['movement', 'water', 'sleep'] as const).map((key) => ({ id: key, label: t(`dashboard.${key}`), met: states.map((s) => s[key]) })),
    ...account.journey!.habits.map((h) => ({ id: h.id, label: habitLabel(t, h), met: states.map((s) => s.habits.has(h.id)) })),
  ]

  return (
    <section aria-labelledby="week-title" className="min-w-0">
      <h2 id="week-title" className="mb-2 mt-0 !font-type !text-[.82rem] text-accent">{t('dashboard.week')}</h2>
      <div className="overflow-x-auto" tabIndex={0}>
        <table className="w-full min-w-[30rem] border-collapse text-[.68rem]">
          <thead>
            <tr className="bg-tint text-accent">
              <th scope="col" className="border border-line p-1.5 text-left font-normal">{t('dashboard.ritual')}</th>
              {week.map((d) => <th key={d} scope="col" className={`border border-line p-1.5 font-normal ${d === today() ? 'font-semibold underline' : ''}`}>{fmt.date(d, { weekday: 'short' })}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <th scope="row" className="max-w-32 break-words border border-line bg-tint p-1.5 text-left font-normal text-accent">{r.label}</th>
                {r.met.map((m, i) => (
                  <td key={week[i]} className="h-9 border border-line bg-surface text-center text-base text-accent">
                    {m && <><span aria-hidden="true">●</span><span className="sr-only">{t('dashboard.goalMet')}</span></>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export function MiniChallenge() {
  const { t } = useTranslation()
  const { account, run } = useAccount()
  const date = today()
  const count = MINI_CHALLENGES.length
  const id = MINI_CHALLENGES[((daysBetween('2026-01-01', date) % count) + count) % count]
  return (
    <Card title={t('mini.title')} className="!border-0 !bg-white/90">
      <p className="mt-0 text-sm leading-6">{t(`mini.items.${id}`)}</p>
      <Check label={t('mini.done')} checked={account.days[date]?.miniDone ?? false} onChange={(e) => run(api.updateDay(date, { miniDone: e.target.checked }))} />
    </Card>
  )
}
