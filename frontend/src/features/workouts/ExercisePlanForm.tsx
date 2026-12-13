import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { Exercise } from '../../api'
import { TextField } from '../../components/ui'

/** For copying the programme in by hand, until it is part of the app. */
export function ExercisePlanForm({ onAdd }: { onAdd: (exercise: Omit<Exercise, 'id'>) => Promise<boolean> }) {
  const { t } = useTranslation()
  const [form, setForm] = useState({ name: '', sets: '', reps: '' })
  const [tried, setTried] = useState(false)
  const sets = Number(form.sets)
  const badSets = !Number.isInteger(sets) || sets < 1 || sets > 10

  async function submit(e: FormEvent) {
    e.preventDefault()
    setTried(true)
    if (!form.name.trim() || !form.reps.trim() || badSets) return
    if (await onAdd({ name: form.name.trim(), sets, reps: form.reps.trim() })) {
      setForm({ name: '', sets: '', reps: '' })
      setTried(false)
    }
  }

  return (
    <form noValidate onSubmit={submit} className="mt-4 grid items-start gap-2 @3xl:grid-cols-[1fr_6rem_8rem_auto]">
      <TextField label={t('workoutShelf.exercise')} maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
        error={tried && !form.name.trim() ? 'validation.required' : undefined} />
      <TextField label={t('workoutShelf.sets')} type="number" min={1} max={10} value={form.sets} onChange={(e) => setForm({ ...form, sets: e.target.value })}
        error={tried && badSets ? 'workoutShelf.badSets' : undefined} />
      <TextField label={t('workoutShelf.reps')} maxLength={30} value={form.reps} onChange={(e) => setForm({ ...form, reps: e.target.value })}
        error={tried && !form.reps.trim() ? 'validation.required' : undefined} />
      <button type="submit" className="btn btn-soft @3xl:mt-5">{t('workoutShelf.addExercise')}</button>
    </form>
  )
}
