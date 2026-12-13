import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { api } from '../../api'
import { Card, Empty, RemoveButton, Select, TextField } from '../../components/ui'
import { EXERCISES, type ExerciseId } from '../../content/catalog'
import { today } from '../../lib/dates'
import { KG_PER_LB, useFormat } from '../../lib/format'
import { useAccount } from '../../state/session'

export function WeightLog({ tone }: { tone?: 'bare' }) {
  const { t } = useTranslation()
  const { account, run } = useAccount()
  const fmt = useFormat(account.preferences.units)
  const metric = account.preferences.units === 'metric'
  const [exercise, setExercise] = useState<ExerciseId | 'other'>('squat')
  const [customName, setCustomName] = useState('')
  const [weight, setWeight] = useState('')
  const [reps, setReps] = useState('')
  const [tried, setTried] = useState(false)
  const valid = Number(weight) > 0 && Number(reps) > 0 && (exercise !== 'other' || customName.trim() !== '')
  const nameOf = (s: { exercise: ExerciseId | null; customName: string }) => (s.exercise ? t(`exercises.${s.exercise}`) : s.customName)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setTried(true)
    if (!valid) return
    const ok = await run(api.addSet({
      date: today(),
      exercise: exercise === 'other' ? null : exercise,
      customName: exercise === 'other' ? customName.trim() : '',
      weightKg: metric ? Number(weight) : Number(weight) * KG_PER_LB,
      reps: Number(reps),
    }))
    if (ok) { setWeight(''); setReps(''); setTried(false) }
  }

  return (
    <Card title={t('dashboard.weights')} tone={tone}>
      <form noValidate onSubmit={submit} className="grid gap-3 @xl:grid-cols-4">
        <Select label={t('dashboard.exercise')} value={exercise} onChange={(e) => setExercise(e.target.value as ExerciseId | 'other')}>
          {EXERCISES.map((x) => <option key={x} value={x}>{t(`exercises.${x}`)}</option>)}
          <option value="other">{t('dashboard.otherExercise')}</option>
        </Select>
        <TextField label={t('dashboard.weight', { unit: metric ? 'kg' : 'lb' })} type="number" min={0} step={0.5} value={weight} onChange={(e) => setWeight(e.target.value)}
          error={tried && !(Number(weight) > 0) ? 'validation.number' : undefined} />
        <TextField label={t('dashboard.reps')} type="number" min={1} value={reps} onChange={(e) => setReps(e.target.value)}
          error={tried && !(Number(reps) > 0) ? 'validation.number' : undefined} />
        <button type="submit" className="btn btn-primary self-end">{t('common.add')}</button>
        {exercise === 'other' && (
          <div className="@xl:col-span-4">
            <TextField label={t('dashboard.exerciseName')} value={customName} onChange={(e) => setCustomName(e.target.value)}
              error={tried && !customName.trim() ? 'validation.required' : undefined} />
          </div>
        )}
      </form>
      <div className="mt-3">
        {account.sets.length === 0 ? <Empty>{t('dashboard.weightsEmpty')}</Empty> : (
          <ul className="m-0 max-h-48 list-none overflow-y-auto p-0 text-xs">
            {account.sets.map((s) => (
              <li key={s.id} className="flex items-center gap-2 border-b border-dashed border-line py-1.5">
                <span className="text-accent">{fmt.shortDate(s.date)}</span>
                <span className="min-w-0 break-words">{nameOf(s)} · {fmt.weight(s.weightKg)} × {fmt.number(s.reps)}</span>
                <RemoveButton name={nameOf(s)} onClick={() => run(api.removeSet(s.id))} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  )
}
