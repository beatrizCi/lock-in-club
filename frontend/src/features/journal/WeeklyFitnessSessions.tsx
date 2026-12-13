import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import type { Account } from '../../api'
import { SCHEDULE, WORKOUTS } from '../../content/workoutProgramme'
import { today } from '../../lib/dates'
import { useFormat } from '../../lib/format'
import { datesIn, periodRange } from '../../lib/journal'
import { trainingOf } from '../../lib/workouts'
import { heading } from './styles'

/** This week's plan, read from the Workout Shelf. Starting one opens it there. */
export function WeeklyFitnessSessions({ account }: { account: Account }) {
  const { t } = useTranslation()
  const fmt = useFormat()
  const navigate = useNavigate()
  const training = trainingOf(account)
  const rows = datesIn(periodRange('week', 0, today())).flatMap((date) => {
    const id = SCHEDULE[date] ?? training.schedule[date]
    const workout = WORKOUTS.find((w) => w.id === id)
    return workout ? [{ date, workout, done: training.sessions.find((s) => s.date === date && s.workoutId === id) }] : []
  })

  return (
    <section aria-labelledby="week-sessions">
      <h2 id="week-sessions" className={heading}>{t('journal.sessions')}</h2>
      {rows.length === 0 ? (
        <p className="mb-0 mt-2 text-[.82rem] text-[#8c8179]">{t('journal.noSessions')} <Link to="/workout-shelf" className="text-[#b9857d]">{t('journal.openShelf')}</Link></p>
      ) : (
        <ul className="m-0 mt-3 list-none border-t border-[#e5dfda] p-0">
          {rows.map(({ date, workout, done }) => (
            <li key={date} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-[#e5dfda] py-3 text-[.82rem]">
              <span className="w-24 flex-none first-letter:uppercase">{fmt.date(date, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
              <span className="min-w-40 flex-1">
                {t(`workoutShelf.names.${workout.id}`)}
                <span className="block text-[.72rem] text-[#8c8179]">
                  {[t(`workoutShelf.kind.${workout.kind}`), (done?.minutes ?? workout.minutes) && fmt.minutes(done?.minutes ?? workout.minutes!)].filter(Boolean).join(' · ')}
                </span>
              </span>
              <span className={done ? 'text-[#b9857d]' : 'text-[#8c8179]'}>{done ? `✓ ${t('workoutShelf.done')}` : t('journal.planned')}</span>
              <button type="button" className="rounded-full border border-[#e5dfda] bg-transparent px-4 py-1 text-[.76rem]" aria-label={`${t('workoutShelf.start')}: ${t(`workoutShelf.names.${workout.id}`)}`}
                onClick={() => void navigate('/workout-shelf', { state: { workout: workout.id, date } })}>{t('workoutShelf.start')}</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
