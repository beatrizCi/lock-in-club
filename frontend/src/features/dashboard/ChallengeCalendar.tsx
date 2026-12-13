import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { daysBetween, fromISODate, toISODate, today } from '../../lib/dates'
import { useFormat } from '../../lib/format'
import { challengeEnd, inChallenge, ritualsOn } from '../../lib/progress'
import { useAccount } from '../../state/session'

/** A wavy rectangle, like the edge of a postage stamp. */
const scallop = (() => {
  const wave = (x: number, y: number, dx: number, dy: number, n: number) =>
    Array.from({ length: n }, (_, i) => {
      const bulge = i % 2 ? -2.6 : 2.6
      return `Q${x + dx * (i + 0.5) + (dy ? bulge : 0)} ${y + dy * (i + 0.5) + (dx ? bulge : 0)} ${x + dx * (i + 1)} ${y + dy * (i + 1)}`
    }).join('')
  return `M4 4${wave(4, 4, 9.2, 0, 10)}${wave(96, 4, 0, 9.5, 16)}${wave(96, 156, -9.2, 0, 10)}${wave(4, 156, 0, -9.5, 16)}Z`
})()

const line = 'border-[#9a937a]'
const arrow = 'border-0 bg-transparent px-1 text-[7cqw] leading-none text-[#b23a48]'

/**
 * The month as a printed wall calendar: artwork above; below, the month, a note
 * of its important dates and a ruled grid. Sizes are in `cqw` (hundredths of the
 * calendar's own width), so it scales like a print.
 */
export function ChallengeCalendar() {
  const { t } = useTranslation()
  const { account } = useAccount()
  const fmt = useFormat()
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1) })
  const year = month.getFullYear()
  const m = month.getMonth()
  const blanks = month.getDay()
  const count = new Date(year, m + 1, 0).getDate()
  const move = (by: number) => setMonth(new Date(year, m + by, 1))
  // 4 January 2026 was a Sunday, so these give Sunday…Saturday.
  const weekdays = Array.from({ length: 7 }, (_, i) => toISODate(new Date(2026, 0, 4 + i)))
  const cells = Array.from({ length: Math.ceil((blanks + count) / 7) * 7 }, (_, i) => {
    const day = i - blanks + 1
    return day >= 1 && day <= count ? toISODate(new Date(year, m, day)) : null
  })

  const c = account.challenge
  const marked = [
    ...(c ? [{ date: c.startDate, label: t('dashboard.noteStart') }, { date: challengeEnd(c), label: t('dashboard.noteEnd') }] : []),
    ...account.dates,
  ].filter((d) => d.date.startsWith(toISODate(month).slice(0, 7))).sort((a, b) => a.date.localeCompare(b.date))

  return (
    <section aria-labelledby="cal-title" className="@container font-hand">
      <div className="bg-[#f1ead8] p-[3cqw] text-[#6e6647] shadow-[0_10px_30px_rgb(10_20_50/.22)]">
        <h2 id="cal-title" className="sr-only">{t('dashboard.calendar')}</h2>
        <div className={`border ${line}`}>
          <img src={`${import.meta.env.BASE_URL}calendar-floral.jpg`} alt="" className="block aspect-[4/3] w-full object-cover" />

          <div className={`grid grid-cols-[1fr_3.6fr] border-t ${line}`}>
            <div className={`flex min-w-0 flex-col items-center gap-[1cqw] border-r px-[1cqw] pb-[1cqw] ${line}`}>
              <p aria-hidden="true" className="m-0 text-[14cqw] leading-none">{String(m + 1).padStart(2, '0')}</p>
              <p aria-live="polite" className="m-0 text-center text-[3.8cqw] leading-tight first-letter:uppercase">{fmt.date(toISODate(month), { month: 'long' })}<span className="sr-only"> {year}</span></p>
              <div className="flex">
                <button type="button" className={arrow} aria-label={t('a11y.previousMonth')} onClick={() => move(-1)}>‹</button>
                <button type="button" className={arrow} aria-label={t('a11y.nextMonth')} onClick={() => move(1)}>›</button>
              </div>
              <div className="relative min-h-[30cqw] w-full flex-1">
                <svg aria-hidden="true" viewBox="0 0 100 160" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none" stroke="#b23a48">
                  <path d={scallop} vectorEffect="non-scaling-stroke" />
                </svg>
                <div className="absolute inset-[2cqw] flex flex-col overflow-y-auto text-[2.9cqw] leading-tight">
                  <ul className="m-0 list-none p-0">
                    {marked.map((d, i) => <li key={i} className="break-words">• {fromISODate(d.date).getDate()}: {d.label}</li>)}
                  </ul>
                  <Link to="/goals" className="mt-[1cqw] text-[#b23a48]">+ {t('dashboard.addDate')}</Link>
                  {/* Ruled lines for the rest of the note. */}
                  <span aria-hidden="true" className="mt-[1cqw] min-h-[8cqw] flex-1 bg-[repeating-linear-gradient(transparent_0_calc(3.8cqw-1px),#9a937a_calc(3.8cqw-1px)_3.8cqw)]" />
                </div>
              </div>
              <p className="m-0 text-[6.5cqw] leading-none">{year}</p>
            </div>

            <div className="min-w-0">
              <div aria-hidden="true" className={`grid grid-cols-7 border-b text-center text-[3.8cqw] ${line}`}>
                {weekdays.map((d) => <span key={d} className={`border-r lowercase last:border-r-0 ${line}`}>{fmt.date(d, { weekday: 'short' }).replace('.', '')}</span>)}
              </div>
              <ol className="m-0 grid list-none grid-cols-7 p-0">
                {cells.map((iso, i) => {
                  const cell = `relative grid aspect-[5/6] place-items-center border-b ${line} ${i % 7 < 6 ? 'border-r' : ''} ${i >= cells.length - 7 ? '!border-b-0' : ''}`
                  if (!iso) return <li key={i} aria-hidden="true" className={cell} />
                  const done = ritualsOn(account, iso).complete
                  const inside = inChallenge(c, iso)
                  const note = marked.filter((d) => d.date === iso).map((d) => d.label)
                  const isToday = iso === today()
                  const number = c && inside ? daysBetween(c.startDate, iso) + 1 : null
                  const words = [fmt.date(iso, { day: 'numeric', month: 'long' }), isToday && t('dashboard.todayWord'), number && `${t('dashboard.challengeDay')} ${number}`, done && t('dashboard.completedDay'), ...note].filter(Boolean).join(', ')
                  return (
                    <li key={i} className={`${cell} ${note.length ? 'bg-[radial-gradient(circle,rgb(214_78_108/.5),transparent_68%)]' : ''}`}>
                      <span aria-hidden="true" className={`grid h-[7.4cqw] w-[7.4cqw] place-items-center rounded-full text-[4.6cqw] leading-none ${done ? 'bg-[#76704c] text-[#f1ead8]' : ''} ${isToday ? 'border-2 border-[#b23a48]' : ''}`}>
                        {fromISODate(iso).getDate()}
                      </span>
                      {number && <span aria-hidden="true" className="absolute bottom-0 right-[.6cqw] text-[2.6cqw] leading-tight text-[#b23a48]">{number}</span>}
                      <span className="sr-only">{words}</span>
                    </li>
                  )
                })}
              </ol>
            </div>
          </div>
        </div>
        <p className="m-0 mt-[2cqw] text-[3cqw] leading-tight">{t('dashboard.calendarKey')}</p>
      </div>
    </section>
  )
}
