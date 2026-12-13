import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'
import { api, type Account } from '../../api'
import { AppWindow } from '../../components/os/AppWindow'
import { TwoColumns } from '../../components/TwoColumns'
import type { WorkoutId } from '../../content/catalog'
import { WORKOUTS } from '../../content/workoutProgramme'
import { WeightLog } from '../../features/dashboard/Training'
import { WeeklySchedule } from '../../features/workouts/WeeklySchedule'
import { WorkoutDetails } from '../../features/workouts/WorkoutDetails'
import { WorkoutProgress } from '../../features/workouts/WorkoutProgress'
import { WorkoutSession } from '../../features/workouts/WorkoutSession'
import { WorkoutShelf } from '../../features/workouts/WorkoutShelf'
import { today } from '../../lib/dates'
import { ritualsOn } from '../../lib/progress'
import { trainingOf } from '../../lib/workouts'
import { errorKey, useAccount } from '../../state/session'

export function WorkoutShelfApp() {
  const { t } = useTranslation()
  const { account, run, notify } = useAccount()
  const training = trainingOf(account)
  // The fitness journal can send us here with a session to start.
  const asked = useLocation().state as { workout?: WorkoutId; date?: string } | null
  const [selected, setSelected] = useState<WorkoutId>(asked?.workout ?? WORKOUTS[0].id)
  const [open, setOpen] = useState<{ id: WorkoutId; date: string } | null>(
    asked?.workout ? { id: asked.workout, date: asked.date && asked.date < today() ? asked.date : today() } : null)
  // Changing this redraws the shelf already centred on a workout picked elsewhere.
  const [jump, setJump] = useState(0)
  const workout = WORKOUTS.find((w) => w.id === selected)!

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

  return (
    <AppWindow title={t('workoutShelf.window')} size="xl" look="shelf">
      <WorkoutShelf key={jump} selectedId={selected} onSelect={setSelected} />
      <WorkoutDetails workout={workout} training={training} expanded={open?.id === selected}
        onStart={() => setOpen({ id: selected, date: today() })}
        onFavourite={(favourite) => void change(api.setWorkoutFavourite(selected, favourite))}
        onDifficulty={(difficulty) => void change(api.updateWorkoutSettings(selected, { difficulty }))} />

      {/* Scrolling to another cover tucks the session away; scrolling back shows it again. */}
      {open?.id === selected && (
        <WorkoutSession key={`${open.id}-${open.date}`} workout={workout} date={open.date} change={change}
          onClose={() => setOpen(null)} onFinished={() => { setOpen(null); notify('notifications.workout') }} />
      )}

      <TwoColumns>
        <WorkoutProgress change={change} />
        <WeeklySchedule training={training}
          onAssign={(date, id) => void change(api.scheduleWorkout(date, id))}
          onOpen={(id, date) => { setSelected(id); setJump((n) => n + 1); setOpen({ id, date: date > today() ? today() : date }) }} />
      </TwoColumns>

      {/* The weight log, which used to be its own app. */}
      <div className="mt-5 border-t border-[#dddcd6] pt-5"><WeightLog tone="bare" /></div>
    </AppWindow>
  )
}
