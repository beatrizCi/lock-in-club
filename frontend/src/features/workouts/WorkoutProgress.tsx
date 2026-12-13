import { useTranslation } from 'react-i18next'
import { api, type Account } from '../../api'
import { RemoveButton } from '../../components/ui'
import { SCHEDULE, SCHEDULE_DATES } from '../../content/workoutProgramme'
import { useFormat } from '../../lib/format'
import { completedChallengeDays } from '../../lib/progress'
import { trainedThisWeek, trainingOf } from '../../lib/workouts'
import { useAccount } from '../../state/session'
import { WalkingToday } from '../walking/WalkingToday'

export function WorkoutProgress({ change }: { change: (call: Promise<Account>) => Promise<boolean> }) {
  const { t } = useTranslation()
  const { account } = useAccount()
  const fmt = useFormat()
  const training = trainingOf(account)
  const week = trainedThisWeek(training)
  const trained = week.filter((d) => d.trained).length
  const planned = SCHEDULE_DATES.map((d) => ({ date: d, id: training.schedule[d] ?? SCHEDULE[d] })).filter((p) => p.id)
  const done = planned.filter((p) => training.sessions.some((s) => s.date === p.date && s.workoutId === p.id)).length
  const challenge = account.challenge

  return (
    <section className="min-w-0 text-[.76rem]">
      <h2 className="m-0 mb-2 text-[.8rem]">{t('workoutShelf.myProgress')}</h2>
      <p className="m-0">{t('workoutShelf.sessionsDone')}: <strong>{fmt.number(training.sessions.length)}</strong></p>
      <p className="mb-1 mt-2">{t('workoutShelf.consistency', { days: trained })}</p>
      <div aria-hidden="true" className="flex gap-1.5">
        {week.map((d) => <span key={d.date} title={fmt.date(d.date, { weekday: 'long' })} className={`h-3 w-3 rounded-full ${d.trained ? 'bg-accent' : 'bg-line'}`} />)}
      </div>
      {planned.length > 0 && (
        <>
          <p className="mb-1 mt-3">{t('workoutShelf.weekOne', { done, total: planned.length })}</p>
          <progress className="h-1 w-full" max={planned.length} value={done} aria-label={t('workoutShelf.schedule')} />
        </>
      )}
      {challenge && (
        <>
          <p className="mb-1 mt-3">{t('workoutShelf.challenge', { done: completedChallengeDays(account), total: challenge.lengthDays })}</p>
          <progress className="h-1 w-full" max={challenge.lengthDays} value={completedChallengeDays(account)} aria-label={t('apps.challenge')} />
        </>
      )}
      <div className="mt-4"><WalkingToday tone="bare" /></div>
      {training.sessions.length > 0 && (
        <>
          <h3 className="label mb-1 mt-4">{t('workoutShelf.history')}</h3>
          <ul className="m-0 max-h-36 list-none overflow-y-auto p-0">
            {[...training.sessions].sort((a, b) => b.date.localeCompare(a.date)).map((s) => (
              <li key={s.id} className="flex items-center gap-2 py-0.5">
                <span className="text-muted">{fmt.shortDate(s.date)}</span>
                <span className="min-w-0 break-words">{t(`workoutShelf.names.${s.workoutId}`)} · {fmt.minutes(s.minutes)}{s.setsDone > 0 && ` · ${t('workoutShelf.setsDone', { sets: s.setsDone })}`}</span>
                <RemoveButton name={t(`workoutShelf.names.${s.workoutId}`)} onClick={() => void change(api.removeSession(s.id))} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
