import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { SetEntry } from '../../api'

interface RowProps { index: number; name: string; entry?: SetEntry; lastKg?: number; onSave: (entry: SetEntry) => void }

/** Typing is local; it is saved on leaving a field or ticking the set. */
function SetRow({ index, name, entry, lastKg, onSave }: RowProps) {
  const { t } = useTranslation()
  const [kg, setKg] = useState(String(entry?.kg || lastKg || ''))
  const [reps, setReps] = useState(String(entry?.reps || ''))
  const done = entry?.done ?? false
  const save = (next: boolean) => onSave({ kg: Number(kg) || 0, reps: Number(reps) || 0, done: next })
  const label = `${name}, ${t('workoutShelf.set', { number: index + 1 })}`

  return (
    <tr className={done ? 'text-accent' : ''}>
      <th scope="row" className="py-1 pr-2 text-left font-normal">{index + 1}</th>
      <td className="pr-2"><input type="number" min={0} step={0.5} inputMode="decimal" aria-label={`${label}: kg`} className="field !w-20 !py-1" value={kg} onChange={(e) => setKg(e.target.value)} onBlur={() => save(done)} /></td>
      <td className="pr-2"><input type="number" min={0} inputMode="numeric" aria-label={`${label}: ${t('workoutShelf.reps')}`} className="field !w-20 !py-1" value={reps} onChange={(e) => setReps(e.target.value)} onBlur={() => save(done)} /></td>
      <td className="text-center"><input type="checkbox" aria-label={`${label}: ${t('workoutShelf.done')}`} checked={done} onChange={(e) => save(e.target.checked)} /></td>
    </tr>
  )
}

export function SetTracker({ name, sets, entries, lastKg, onSave }: { name: string; sets: number; entries: SetEntry[]; lastKg?: number; onSave: (index: number, entry: SetEntry) => void }) {
  const { t } = useTranslation()
  return (
    <table className="border-collapse text-[.74rem] tabular-nums">
      <thead>
        <tr className="text-[.65rem] text-muted">
          {[t('workoutShelf.setHead'), 'kg', t('workoutShelf.reps'), t('workoutShelf.done')].map((h) => <th key={h} scope="col" className="pr-2 text-left font-normal">{h}</th>)}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: sets }, (_, i) => <SetRow key={i} index={i} name={name} entry={entries[i]} lastKg={lastKg} onSave={(entry) => onSave(i, entry)} />)}
      </tbody>
    </table>
  )
}
