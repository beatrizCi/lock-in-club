import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { api, type Account, type Workout } from '../../api'
import { Dialog } from '../../components/ui'
import { today } from '../../lib/dates'
import { periodRange, workoutsIn, type Period } from '../../lib/journal'
import { ritualsOn } from '../../lib/progress'
import { errorKey, useAccount } from '../../state/session'
import { FitnessBanner } from './FitnessBanner'
import { FitnessProgress } from './FitnessProgress'
import { FitnessSidebar, type View } from './FitnessSidebar'
import { HistoryPeriodFilter } from './HistoryPeriodFilter'
import { heading } from './styles'
import { WeeklyFitnessSessions } from './WeeklyFitnessSessions'
import { WeeklyHabitTracker } from './WeeklyHabitTracker'
import { WorkoutHistoryTable } from './WorkoutHistoryTable'
import { WorkoutLogForm } from './WorkoutLogForm'

const PERIODS = ['week', 'month', 'all'] as const

/** The journal holds only what is on screen (view, filter); the records live in the session. */
export function FitnessJournal() {
  const { t } = useTranslation()
  const { account, run, notify } = useAccount()
  const [view, setView] = useState<View>('log')
  const [period, setPeriod] = useState<Period>('week')
  const [offset, setOffset] = useState(0)
  const [editing, setEditing] = useState<Workout | null>(null)
  const range = period === 'all' ? null : periodRange(period, offset, today())
  const shown = workoutsIn(account.workouts, range)
  const preferred = account.journey?.activities[0] ?? 'strength'

  async function change(call: Promise<Account>) {
    try {
      const next = await call
      await run(Promise.resolve(next))
      if (!ritualsOn(account, today()).complete && ritualsOn(next, today()).complete) notify('notifications.dayComplete')
      return true
    } catch (e) {
      notify(errorKey(e))
      return false
    }
  }

  async function add(input: Omit<Workout, 'id'>) {
    const ok = await change(api.addWorkout(input))
    if (ok) {
      notify('notifications.workout')
      // Show the period the new record belongs to.
      setPeriod('week')
      setOffset(0)
      if (input.date < periodRange('week', 0, today()).from) setPeriod('all')
    }
    return ok
  }

  const history = (
    <section aria-labelledby="history-title">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 id="history-title" className={heading}>{t('journal.nav.history')}</h2>
        <HistoryPeriodFilter periods={PERIODS} period={period} range={range} offset={offset} onOffset={setOffset} onPeriod={(p) => { setPeriod(p); setOffset(0) }} />
      </div>
      {account.workouts.length === 0 ? (
        <div className="border-y border-[#e5dfda] py-10 text-center">
          <p className="m-0 font-serif text-2xl">{t('journal.emptyTitle')}</p>
          <p className="m-0 mt-1 text-[.82rem] text-[#8c8179]">{t('journal.emptyText')}</p>
        </div>
      ) : shown.length === 0 ? (
        <p className="m-0 border-y border-[#e5dfda] py-8 text-center text-[.82rem] text-[#8c8179]">{t('journal.nothingHere')}</p>
      ) : (
        <WorkoutHistoryTable account={account} workouts={shown} onEdit={setEditing} onDelete={(id) => void change(api.removeWorkout(id))} />
      )}
    </section>
  )

  return (
    <div className="flex min-h-full flex-col font-clean text-[#222]">
      <FitnessBanner />
      <div className="flex flex-1 flex-col @3xl:flex-row">
        <FitnessSidebar view={view} onView={setView} />
        <div className="flex min-w-0 flex-1 flex-col gap-8 p-4 @3xl:p-7">
          {view === 'log' && (
            <>
              <section aria-labelledby="log-title">
                <h2 id="log-title" className={`${heading} mb-3`}>{t('journal.logTitle')}</h2>
                <div className="rounded-xl bg-[#f3e6e2]/70 p-4 @3xl:p-5">
                  <WorkoutLogForm defaultActivity={preferred} submitLabel={t('journal.add')} onSave={add} />
                </div>
              </section>
              {history}
              <WeeklyFitnessSessions account={account} />
            </>
          )}
          {view === 'history' && history}
          {view === 'habits' && <WeeklyHabitTracker account={account} change={change} />}
          {view === 'progress' && <FitnessProgress account={account} />}
        </div>
      </div>

      {editing && (
        <Dialog open title={t('journal.editWorkout')} onClose={() => setEditing(null)}>
          <WorkoutLogForm stacked initial={editing} defaultActivity={preferred} submitLabel={t('common.save')}
            onSave={async (input) => {
              const ok = await change(api.updateWorkout(editing.id, input))
              if (ok) setEditing(null)
              return ok
            }} />
          <button type="button" className="link mt-3 text-xs" onClick={() => setEditing(null)}>{t('common.cancel')}</button>
        </Dialog>
      )}
    </div>
  )
}
