import { useTranslation } from 'react-i18next'
import type { Training } from '../../api'
import { WORKOUT_IDS, type WorkoutId } from '../../content/catalog'
import { SCHEDULE, SCHEDULE_DATES, UNSCHEDULED } from '../../content/workoutProgramme'
import type { ISODate } from '../../lib/dates'
import { useFormat } from '../../lib/format'

interface Props {
  training: Training
  onOpen: (id: WorkoutId, date: ISODate) => void
  onAssign: (date: ISODate, id: WorkoutId | '') => void
}

/** Week 1. A day that is not done is simply blank: nothing is marked as missed. */
export function WeeklySchedule({ training, onOpen, onAssign }: Props) {
  const { t } = useTranslation()
  const fmt = useFormat()

  return (
    <section className="min-w-0 text-[.76rem]">
      <h2 className="m-0 mb-2 text-[.8rem]">{t('workoutShelf.schedule')}</h2>
      <ol className="m-0 list-none p-0">
        {SCHEDULE_DATES.map((date) => {
          const fixed = SCHEDULE[date]
          const id = fixed ?? training.schedule[date]
          const done = !!id && training.sessions.some((s) => s.date === date && s.workoutId === id)
          const day = fmt.date(date, { weekday: 'short', day: 'numeric', month: 'short' })
          return (
            <li key={date} className="flex min-h-7 items-center gap-2">
              <span className="w-24 flex-none text-muted">{day}</span>
              {fixed ? (
                <button type="button" className="link min-w-0 flex-1 text-left" onClick={() => onOpen(fixed, date)}>{t(`workoutShelf.names.${fixed}`)}</button>
              ) : (
                <>
                  <select aria-label={t('workoutShelf.chooseFor', { date: day })} className="min-w-0 flex-1 border-0 bg-transparent p-0 text-[.76rem] text-ink"
                    value={id ?? ''} onChange={(e) => onAssign(date, e.target.value as WorkoutId | '')}>
                    <option value="">{t('workoutShelf.choose')}</option>
                    {WORKOUT_IDS.filter((w) => !UNSCHEDULED.includes(w)).map((w) => <option key={w} value={w}>{t(`workoutShelf.names.${w}`)}</option>)}
                  </select>
                  {id && <button type="button" className="link text-[.72rem]" aria-label={`${t('workoutShelf.openIt')}: ${day}`} onClick={() => onOpen(id, date)}>{t('workoutShelf.openIt')}</button>}
                </>
              )}
              <span className="w-12 flex-none text-right text-accent">{done && `✓ ${t('workoutShelf.done')}`}</span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
