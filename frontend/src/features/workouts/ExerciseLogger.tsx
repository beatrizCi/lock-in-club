import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Exercise, SetEntry } from '../../api'
import { RemoveButton } from '../../components/ui'
import { resizeImage } from '../../lib/image'
import { useSession } from '../../state/session'
import { SetTracker } from './SetTracker'

interface Props {
  exercise: Exercise
  entries: SetEntry[]
  note: string
  image?: string
  lastKg?: number
  onSet: (index: number, entry: SetEntry) => void
  onNote: (note: string) => void
  onImage: (image: string) => void
  onRemove?: () => void // only for exercises the member added
}

export function ExerciseLogger({ exercise, entries, note, image, lastKg, onSet, onNote, onImage, onRemove }: Props) {
  const { t } = useTranslation()
  const { notify } = useSession()
  const [draft, setDraft] = useState(note)

  async function upload(file: File | undefined) {
    if (!file) return
    try {
      onImage(await resizeImage(file, 400))
    } catch {
      notify('errors.unknown')
    }
  }

  return (
    <li className="flex flex-col gap-3 border-b border-[#dddcd6] py-4 @3xl:flex-row">
      <label className="grid h-24 w-24 flex-none cursor-pointer place-items-center overflow-hidden rounded-md border border-dashed border-line text-center text-[.65rem] text-muted has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent">
        {image ? <img src={image} alt={t('workoutShelf.reference', { name: exercise.name })} className="h-full w-full object-cover" /> : <span className="px-2">{t('workoutShelf.addPhoto')}</span>}
        <input type="file" accept="image/*" className="sr-only" aria-label={t('workoutShelf.photoFor', { name: exercise.name })} onChange={(e) => void upload(e.target.files?.[0])} />
      </label>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h4 className="m-0 min-w-0 break-words text-[.85rem]">{exercise.name}</h4>
          <span className="text-[.72rem] text-muted">{exercise.sets} × {exercise.reps}</span>
          {onRemove && <RemoveButton name={exercise.name} onClick={onRemove} />}
        </div>
        <div className="mt-2 flex flex-wrap gap-4">
          <SetTracker name={exercise.name} sets={exercise.sets} entries={entries} lastKg={lastKg} onSave={onSet} />
          <textarea className="field min-w-40 flex-1 !text-[.76rem]" rows={3} maxLength={500} aria-label={t('workoutShelf.notesFor', { name: exercise.name })}
            placeholder={t('workoutShelf.notes')} value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={() => draft !== note && onNote(draft)} />
        </div>
      </div>
    </li>
  )
}
