import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Walking } from '../../api'
import { fromISODate, toISODate, today, type ISODate } from '../../lib/dates'
import { useFormat } from '../../lib/format'
import { dayOf, reached } from '../../lib/walking'

/** A month of goals. Days without one are left plain: nothing is marked as failed. */
export function WalkingCalendar({ walking, selected, onSelect }: { walking: Walking; selected: ISODate; onSelect: (d: ISODate) => void }) {
  const { t } = useTranslation()
  const fmt = useFormat()
  const [month, setMonth] = useState(selected.slice(0, 7))
  const [seen, setSeen] = useState(selected)
  // Follow the selected date when it is changed elsewhere.
  if (seen !== selected) {
    setSeen(selected)
    setMonth(selected.slice(0, 7))
  }
  const first = fromISODate(`${month}-01`)
  const year = first.getFullYear()
  const m = first.getMonth()
  const count = new Date(year, m + 1, 0).getDate()
  const move = (by: number) => setMonth(toISODate(new Date(year, m + by, 1)).slice(0, 7))
  // 4 January 2026 was a Sunday, so these give Sunday…Saturday.
  const weekdays = Array.from({ length: 7 }, (_, i) => toISODate(new Date(2026, 0, 4 + i)))
  const arrow = 'border-0 bg-transparent px-2 text-lg text-accent'

  return (
    <section className="min-w-0">
      <div className="flex items-center justify-between">
        <h2 aria-live="polite" className="m-0 text-[.8rem] first-letter:uppercase">{fmt.date(`${month}-01`, { month: 'long', year: 'numeric' })}</h2>
        <div>
          <button type="button" className={arrow} aria-label={t('a11y.previousMonth')} onClick={() => move(-1)}>‹</button>
          <button type="button" className={arrow} aria-label={t('a11y.nextMonth')} onClick={() => move(1)}>›</button>
        </div>
      </div>
      <div aria-hidden="true" className="mt-2 grid grid-cols-7 text-center text-[.6rem] text-muted">
        {weekdays.map((d) => <span key={d}>{fmt.date(d, { weekday: 'narrow' })}</span>)}
      </div>
      <ol className="m-0 grid list-none grid-cols-7 justify-items-center gap-y-1 p-0">
        {Array.from({ length: first.getDay() }, (_, i) => <li key={`b${i}`} aria-hidden="true" />)}
        {Array.from({ length: count }, (_, i) => {
          const iso = toISODate(new Date(year, m, i + 1))
          const day = dayOf(walking, iso)
          const done = reached(day)
          const words = [fmt.date(iso, { day: 'numeric', month: 'long' }), iso === today() && t('dashboard.todayWord'), done && t('walking.reached'), day.rest && t('walking.restDay')].filter(Boolean).join(', ')
          return (
            <li key={iso}>
              <button type="button" disabled={iso > today()} aria-pressed={iso === selected} aria-label={words} onClick={() => onSelect(iso)}
                className={`grid h-7 w-7 place-items-center rounded-full border p-0 text-[.7rem] tabular-nums disabled:!cursor-default disabled:opacity-35 ${done ? 'bg-accent font-bold text-white' : 'bg-transparent'} ${iso === selected ? 'border-2 border-ink' : day.rest ? 'border-dashed border-muted' : 'border-transparent'}`}>
                {i + 1}
              </button>
            </li>
          )
        })}
      </ol>
      <p className="mb-0 mt-2 text-[.65rem] text-muted">{t('walking.calendarKey')}</p>
    </section>
  )
}
