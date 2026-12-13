import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { api, type Account } from '../../api'
import { today, type ISODate } from '../../lib/dates'
import { useFormat } from '../../lib/format'
import { completionOn, datesIn, HABIT_COLUMNS, habitsOn, periodRange, SLEEP_TARGET_HOURS, WATER_TARGET_ML, type HabitColumn } from '../../lib/journal'
import { LIMITS, walkingOf } from '../../lib/walking'
import { HistoryPeriodFilter } from './HistoryPeriodFilter'
import { caption, cell, field, heading } from './styles'

const PERIODS = ['week', 'month'] as const

/**
 * A row per day. Ticking writes to the same day record the Rituals window uses.
 * Workout and steps are read from their own apps, so they cannot be ticked here.
 */
export function WeeklyHabitTracker({ account, change }: { account: Account; change: (call: Promise<Account>) => Promise<boolean> }) {
  const { t } = useTranslation()
  const fmt = useFormat()
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>('week')
  const [offset, setOffset] = useState(0)
  const walking = walkingOf(account)
  const [goal, setGoal] = useState(String(walking.goal))
  const range = periodRange(period, offset, today())
  const label = (c: HabitColumn) =>
    c === 'steps' ? t('journal.habit.steps', { goal: fmt.number(walking.goal) }) : c === 'water' ? t('journal.habit.water', { amount: fmt.number(WATER_TARGET_ML / 1000) }) : t(`journal.habit.${c}`)

  function toggle(date: ISODate, column: HabitColumn, on: boolean) {
    const habits = new Set(account.days[date]?.habitsDone ?? [])
    switch (column) {
      case 'water': return change(api.updateDay(date, { waterMl: on ? Math.max(WATER_TARGET_ML, account.journey?.waterGoalMl ?? 0) : 0 }))
      case 'sleep': return change(api.updateDay(date, { sleepHours: on ? Math.max(SLEEP_TARGET_HOURS, account.journey?.sleepGoalHours ?? 0) : 0 }))
      case 'mini': return change(api.updateDay(date, { miniDone: on }))
      case 'protein':
      case 'checkIn':
        if (on) habits.add(column)
        else habits.delete(column)
        return change(api.updateDay(date, { habitsDone: [...habits] }))
    }
  }

  function saveGoal(e: FormEvent) {
    e.preventDefault()
    const n = Number(goal)
    if (Number.isInteger(n) && n >= LIMITS.goal[0] && n <= LIMITS.goal[1]) void change(api.updateWalking({ goal: n }))
    else setGoal(String(walking.goal))
  }

  return (
    <section aria-labelledby="habits-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="habits-title" className={heading}>{t('journal.nav.habits')}</h2>
        <HistoryPeriodFilter periods={PERIODS} period={period} range={range} offset={offset} onOffset={setOffset} onPeriod={(p) => { setPeriod(p); setOffset(0) }} />
      </div>
      <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-labelledby="habits-title">
        <table className="w-full min-w-[38rem] border-collapse text-[.78rem]">
          <thead>
            <tr className="border-t border-[#e5dfda]">
              <th scope="col" className={`${cell} ${caption}`}>{t('common.date')}</th>
              {HABIT_COLUMNS.map((c) => <th key={c} scope="col" className={`${cell} ${caption} !text-center !normal-case !tracking-normal`}>{label(c)}</th>)}
              <th scope="col" className={`${cell} ${caption}`}>{t('journal.done')}</th>
            </tr>
          </thead>
          <tbody>
            {datesIn(range).map((date) => {
              const state = habitsOn(account, date)
              const share = completionOn(account, date)
              const day = fmt.date(date, { weekday: 'short', day: 'numeric' })
              const future = date > today()
              return (
                <tr key={date} className={date === today() ? 'bg-[#f5f0eb]' : future ? 'opacity-45' : ''}>
                  <th scope="row" className={`${cell} !py-1 whitespace-nowrap font-normal first-letter:uppercase`}>{day}</th>
                  {HABIT_COLUMNS.map((c) => (
                    <td key={c} className={`${cell} !p-0 text-center`}>
                      {/* The label makes the whole cell a touch target. */}
                      <label className="flex min-h-11 items-center justify-center">
                        <input type="checkbox" className="!accent-[#b9857d]" checked={state[c]} disabled={future || c === 'workout' || c === 'steps'}
                          aria-label={`${label(c)}, ${day}`} onChange={(e) => void toggle(date, c, e.target.checked)} />
                      </label>
                    </td>
                  ))}
                  <td className={`${cell} !py-1 tabular-nums text-[#8c8179]`}>
                    {fmt.number(share, { style: 'percent', maximumFractionDigits: 0 })}
                    <span className="mt-0.5 block h-0.5 w-10 bg-[#e5dfda]"><span className="block h-full bg-[#b9857d]" style={{ width: `${share * 100}%` }} /></span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="mb-0 mt-3 text-[.72rem] text-[#8c8179]">
        {t('journal.habitKey')} <Link to="/walking" className="text-[#b9857d]">{t('journal.nav.walking')}</Link>
      </p>
      <form noValidate onSubmit={saveGoal} className="mt-2 flex flex-wrap items-center gap-2 text-[.76rem]">
        <label className="flex items-center gap-2">{t('walking.goal')}
          <input type="number" step={500} min={LIMITS.goal[0]} max={LIMITS.goal[1]} className={`${field} !w-28 !py-1`} value={goal} onChange={(e) => setGoal(e.target.value)} />
        </label>
        <button type="submit" className="rounded-full border border-[#e5dfda] bg-transparent px-4 py-1">{t('common.save')}</button>
      </form>
    </section>
  )
}
