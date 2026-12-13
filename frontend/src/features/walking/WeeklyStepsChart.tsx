import { useTranslation } from 'react-i18next'
import type { Walking } from '../../api'
import { addDays, today, weekStart, type ISODate } from '../../lib/dates'
import { useFormat } from '../../lib/format'
import { dayOf } from '../../lib/walking'

const arrow = 'border-0 bg-transparent px-2 text-lg text-accent disabled:!cursor-default disabled:opacity-30'

/** One series, so no legend: a bar per day and a dashed mark at that day's goal. */
export function WeeklyStepsChart({ walking, selected, onSelect }: { walking: Walking; selected: ISODate; onSelect: (d: ISODate) => void }) {
  const { t } = useTranslation()
  const fmt = useFormat()
  const monday = weekStart(selected)
  const week = Array.from({ length: 7 }, (_, i) => addDays(monday, i))
  const days = week.map((date) => ({ date, ...dayOf(walking, date) }))
  const top = Math.max(...days.map((d) => Math.max(d.steps, d.goal))) * 1.12
  const pct = (n: number) => `${(n / top) * 100}%`
  const shift = (by: number) => onSelect([addDays(selected, by), today()].sort()[0])

  return (
    <section className="min-w-0">
      <div className="flex items-center justify-between">
        <h2 className="m-0 text-[.8rem]">{t('walking.week', { date: fmt.date(monday, { day: 'numeric', month: 'short' }) })}</h2>
        <div>
          <button type="button" className={arrow} aria-label={t('walking.prevWeek')} onClick={() => shift(-7)}>‹</button>
          <button type="button" className={arrow} aria-label={t('walking.nextWeek')} disabled={addDays(monday, 7) > today()} onClick={() => shift(7)}>›</button>
        </div>
      </div>
      <ol className="m-0 mt-2 grid list-none grid-cols-7 p-0">
        {days.map((d, i) => {
          const name = fmt.date(d.date, { weekday: 'long', day: 'numeric', month: 'long' })
          const value = t('walking.ofGoal', { steps: fmt.number(d.steps), goal: fmt.number(d.goal) })
          return (
            <li key={d.date} className="min-w-0">
              <button type="button" disabled={d.date > today()} aria-pressed={d.date === selected} aria-label={`${name}: ${value}`} onClick={() => onSelect(d.date)}
                className="group block w-full border-0 bg-transparent p-0 disabled:!cursor-default">
                <span className="relative block h-32 border-b border-muted/40">
                  <span className="absolute inset-x-0 border-t border-dashed border-muted/60" style={{ bottom: pct(d.goal) }} />
                  <span className={`absolute bottom-0 left-1/2 w-5 max-w-[70%] -translate-x-1/2 rounded-t-[4px] bg-accent ${d.date === selected ? '' : 'opacity-70 group-hover:opacity-100'}`}
                    style={{ height: pct(d.steps) }} />
                  {/* Tooltip on hover or keyboard focus; kept inside the chart at both ends. */}
                  <span aria-hidden="true" className={`pointer-events-none absolute -top-1 z-10 whitespace-nowrap rounded bg-ink px-2 py-1 text-[.65rem] text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 ${i < 2 ? 'left-0' : i > 4 ? 'right-0' : 'left-1/2 -translate-x-1/2'}`}>
                    {value}
                  </span>
                </span>
                <span className={`mt-1 block text-[.65rem] ${d.date === selected ? 'font-semibold text-ink' : 'text-muted'}`}>{fmt.date(d.date, { weekday: 'short' })}</span>
              </button>
            </li>
          )
        })}
      </ol>
      <p className="mb-0 mt-2 text-[.65rem] text-muted">{t('walking.goalLine')}</p>
      <details>
        <summary className="text-[.68rem] text-muted">{t('walking.table')}</summary>
        <table className="mt-1 w-full border-collapse text-[.72rem] tabular-nums">
          <thead><tr>{(['common.date', 'walking.stepsHead', 'walking.goalHead'] as const).map((k) => <th key={k} scope="col" className="border-b border-line py-1 text-left">{t(k)}</th>)}</tr></thead>
          <tbody>
            {days.map((d) => (
              <tr key={d.date}>
                <th scope="row" className="py-0.5 text-left font-normal">{fmt.date(d.date, { weekday: 'short', day: 'numeric' })}</th>
                <td>{fmt.number(d.steps)}</td><td>{fmt.number(d.goal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  )
}
