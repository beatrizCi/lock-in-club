import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Account } from '../../api'
import { addDays, fromISODate, today } from '../../lib/dates'
import { useFormat } from '../../lib/format'
import { completionOn, datesIn, periodRange, workoutsIn } from '../../lib/journal'
import { walkingOf, walkingStats } from '../../lib/walking'
import { arrow, caption, heading } from './styles'

/** Small type and thin lines on purpose: this is a diary page, not a dashboard. */
export function FitnessProgress({ account }: { account: Account }) {
  const { t } = useTranslation()
  const fmt = useFormat()
  const [offset, setOffset] = useState(0)
  const month = periodRange('month', offset, today())
  const week = workoutsIn(account.workouts, periodRange('week', 0, today()))
  const activeDays = new Set(week.map((w) => w.date)).size
  const trained = new Set(account.workouts.map((w) => w.date))
  const recent = datesIn({ from: addDays(today(), -13), to: today() })

  const lines = [
    ['journal.stats.workouts', fmt.number(account.workouts.length)],
    ['journal.stats.minutes', fmt.number(account.workouts.reduce((sum, w) => sum + w.minutes, 0))],
    ['journal.stats.steps', fmt.number(walkingStats(walkingOf(account)).average)],
    ['journal.stats.consistency', t('journal.daysOfSeven', { days: activeDays })],
  ] as const

  return (
    <section aria-labelledby="progress-title">
      <h2 id="progress-title" className={heading}>{t('journal.nav.progress')}</h2>
      <dl className="m-0 mt-3 border-t border-[#e5dfda] text-[.82rem]">
        {lines.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 border-b border-[#e5dfda] py-2">
            <dt className="text-[#8c8179]">{t(label)}</dt>
            <dd className="m-0 tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid items-start gap-8 @3xl:grid-cols-2">
        <div>
          <div className="flex items-center justify-between">
            <h3 className={`${caption} m-0`}>{t('journal.calendar')}</h3>
            <div className="flex items-center text-[.76rem]">
              <button type="button" className={arrow} aria-label={t('a11y.previousMonth')} onClick={() => setOffset(offset - 1)}>‹</button>
              <span aria-live="polite" className="first-letter:uppercase">{fmt.date(month.from, { month: 'long', year: 'numeric' })}</span>
              <button type="button" className={arrow} aria-label={t('a11y.nextMonth')} disabled={offset >= 0} onClick={() => setOffset(offset + 1)}>›</button>
            </div>
          </div>
          <ol className="m-0 mt-2 grid list-none grid-cols-7 justify-items-center gap-y-1 p-0 text-[.72rem]">
            {Array.from({ length: (fromISODate(month.from).getDay() + 6) % 7 }, (_, i) => <li key={`b${i}`} aria-hidden="true" />)}
            {datesIn(month).map((date) => (
              <li key={date} className={`grid h-7 w-7 place-items-center rounded-full tabular-nums ${trained.has(date) ? 'bg-[#f3e6e2] font-semibold' : ''} ${date === today() ? 'border border-[#b9857d]' : ''}`}>
                <span aria-hidden="true">{fromISODate(date).getDate()}</span>
                <span className="sr-only">{fmt.date(date, { day: 'numeric', month: 'long' })}{trained.has(date) && `, ${t('journal.workedOut')}`}</span>
              </li>
            ))}
          </ol>
        </div>

        <div>
          <h3 className={`${caption} m-0`}>{t('journal.habitHistory')}</h3>
          <ol className="m-0 mt-3 flex h-24 list-none items-end gap-1 border-b border-[#e5dfda] p-0">
            {recent.map((date) => {
              const share = completionOn(account, date)
              const words = `${fmt.date(date, { day: 'numeric', month: 'short' })}: ${fmt.number(share, { style: 'percent', maximumFractionDigits: 0 })}`
              return (
                <li key={date} title={words} className="flex h-full flex-1 items-end justify-center">
                  <span aria-hidden="true" className="w-2 rounded-t-[3px] bg-[#b9857d]" style={{ height: `${share * 100}%` }} />
                  <span className="sr-only">{words}</span>
                </li>
              )
            })}
          </ol>
          <p className="m-0 mt-1 flex justify-between text-[.66rem] text-[#8c8179]">
            <span>{fmt.date(recent[0], { day: 'numeric', month: 'short' })}</span><span>{t('journal.today')}</span>
          </p>
        </div>
      </div>
    </section>
  )
}
