import { motion } from 'motion/react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { api, type Account } from '../../api'
import { Check, TextArea, TextField } from '../../components/ui'
import { RECOVERY_CHECKS } from '../../content/catalog'
import type { WorkoutDefinition } from '../../content/workoutProgramme'
import { today, type ISODate } from '../../lib/dates'
import { useFormat } from '../../lib/format'
import { dayOf, walkingOf } from '../../lib/walking'
import { isYouTube, planFor, trainingOf } from '../../lib/workouts'
import { useAccount } from '../../state/session'
import { ExerciseLogger } from './ExerciseLogger'
import { ExercisePlanForm } from './ExercisePlanForm'
import { RestTimer } from './RestTimer'

interface Props {
  workout: WorkoutDefinition
  date: ISODate // the day this session is for; editable before finishing
  change: (call: Promise<Account>) => Promise<boolean>
  onClose: () => void
  onFinished: () => void
}

export function WorkoutSession({ workout, date, change, onClose, onFinished }: Props) {
  const { t } = useTranslation()
  const { account } = useAccount()
  const fmt = useFormat()
  const training = trainingOf(account)
  const active = training.active[workout.id]
  const plan = planFor(training, workout)
  const video = workout.videoUrl ?? training.videos[workout.id]
  const own = workout.exercises.length === 0
  const top = useRef<HTMLDivElement>(null)
  const [day, setDay] = useState(date)
  const [minutes, setMinutes] = useState(workout.minutes ? String(workout.minutes) : '')
  const [link, setLink] = useState('')
  const [note, setNote] = useState(training.notes[workout.id] ?? '')
  const [problem, setProblem] = useState<'workoutShelf.badMinutes' | 'workoutShelf.nothingDone' | 'workoutShelf.badLink' | null>(null)

  // Bring the opened session into view by scrolling the window, not the page.
  useEffect(() => {
    const body = top.current?.closest('[data-window-body]')
    if (body) body.scrollTo({ top: body.scrollTop + top.current!.getBoundingClientRect().top - body.getBoundingClientRect().top - 8, behavior: 'smooth' })
  }, [])

  const anySet = plan.some((e) => active?.sets[e.id]?.some((s) => s.done))

  async function finish(e: FormEvent) {
    e.preventDefault()
    const n = Number(minutes)
    if (!Number.isInteger(n) || n < 1 || n > 600) return setProblem('workoutShelf.badMinutes')
    // Something must be ticked, when there is something to tick.
    if ((workout.kind === 'gym' && plan.length > 0 && !anySet) || (workout.kind === 'recovery' && !active?.checks.length)) return setProblem('workoutShelf.nothingDone')
    setProblem(null)
    if (await change(api.finishWorkout(workout.id, { date: day, minutes: n }))) onFinished()
  }

  async function saveLink(e: FormEvent) {
    e.preventDefault()
    if (!isYouTube(link)) return setProblem('workoutShelf.badLink')
    setProblem(null)
    if (await change(api.updateWorkoutSettings(workout.id, { video: link }))) setLink('')
  }

  return (
    <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} aria-label={t('workoutShelf.session', { name: t(`workoutShelf.names.${workout.id}`) })}
      className="mt-5 border-t border-[#dddcd6] pt-4">
      <div ref={top} className="flex items-center justify-between">
        <h3 className="m-0 text-[.95rem]">{t('workoutShelf.session', { name: t(`workoutShelf.names.${workout.id}`) })}</h3>
        <button type="button" className="link text-xs" onClick={onClose}>{t('common.close')}</button>
      </div>

      {workout.kind === 'pilates' && (
        <div className="mt-3 text-[.8rem]">
          {video && isYouTube(video) ? (
            <p className="m-0 flex flex-wrap gap-3">
              <a href={video} target="_blank" rel="noreferrer" className="btn btn-primary">{t('workoutShelf.watch')} ↗</a>
              {!workout.videoUrl && <button type="button" className="link text-xs" onClick={() => void change(api.updateWorkoutSettings(workout.id, { video: '' }))}>{t('workoutShelf.changeLink')}</button>}
            </p>
          ) : (
            <form noValidate onSubmit={saveLink} className="flex flex-wrap items-end gap-2">
              <div className="min-w-60 flex-1"><TextField label={t('workoutShelf.videoLink')} type="url" value={link} onChange={(e) => setLink(e.target.value)} hint={t('workoutShelf.videoMissing')} /></div>
              <button type="submit" className="btn btn-soft">{t('common.save')}</button>
            </form>
          )}
        </div>
      )}

      {workout.kind === 'recovery' && (
        <fieldset className="m-0 mt-3 flex flex-col gap-2 border-0 p-0">
          <legend className="label mb-2 p-0">{t('workoutShelf.checklist')}</legend>
          {RECOVERY_CHECKS.map((c) => (
            <Check key={c} label={t(`workoutShelf.checks.${c}`)} checked={active?.checks.includes(c) ?? false}
              onChange={(e) => void change(api.setRecoveryCheck(workout.id, c, e.target.checked))} />
          ))}
          <p className="m-0 text-[.72rem] text-muted">
            {t('walking.ofGoal', { steps: fmt.number(dayOf(walkingOf(account), today()).steps), goal: fmt.number(dayOf(walkingOf(account), today()).goal) })} ·{' '}
            <Link to="/walking" className="link">{t('walking.open')}</Link>
          </p>
        </fieldset>
      )}

      {workout.kind === 'gym' && (
        <>
          <div className="mt-3"><RestTimer /></div>
          {plan.length === 0 && <p className="mb-0 mt-4 text-center text-[.8rem] text-muted">{t('workoutShelf.noExercises')}</p>}
          <ul className="m-0 list-none p-0">
            {plan.map((ex) => (
              // The session count in the key empties the fields after finishing.
              <ExerciseLogger key={`${ex.id}-${training.sessions.length}`} exercise={ex} entries={active?.sets[ex.id] ?? []} note={training.notes[ex.id] ?? ''}
                image={training.images[ex.id]} lastKg={training.lastKg[ex.id]}
                onSet={(i, entry) => void change(api.saveSet(workout.id, ex.id, i, entry))}
                onNote={(text) => void change(api.saveExerciseNote(ex.id, text))}
                onImage={(image) => void change(api.saveExerciseImage(ex.id, image))}
                onRemove={own ? () => void change(api.removeExercise(workout.id, ex.id)) : undefined} />
            ))}
          </ul>
          {own && <ExercisePlanForm onAdd={(exercise) => change(api.addExercise(workout.id, exercise))} />}
        </>
      )}

      {workout.kind !== 'gym' && (
        <div className="mt-3">
          <TextArea label={t('workoutShelf.notes')} rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)}
            onBlur={() => note !== (training.notes[workout.id] ?? '') && void change(api.saveExerciseNote(workout.id, note))} />
        </div>
      )}

      <form noValidate onSubmit={finish} className="mt-4 flex flex-wrap items-end justify-center gap-3">
        <TextField label={t('common.date')} type="date" max={today()} value={day} onChange={(e) => e.target.value && setDay(e.target.value)} />
        <div className="w-28"><TextField label={t('dashboard.minutes')} type="number" min={1} max={600} value={minutes} onChange={(e) => setMinutes(e.target.value)} /></div>
        <button type="submit" className="btn btn-primary">{t('workoutShelf.finish')}</button>
      </form>
      {problem && <p role="alert" className="error mb-0 mt-2 text-center text-[.74rem] font-semibold">{t(problem)}</p>}
    </motion.section>
  )
}
