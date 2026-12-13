import { useTranslation } from 'react-i18next'
import type { Training } from '../../api'
import { ShelfDetails } from '../../components/ShelfDetails'
import { LEVELS, type Level } from '../../content/catalog'
import type { WorkoutDefinition } from '../../content/workoutProgramme'
import { useFormat } from '../../lib/format'

interface Props {
  workout: WorkoutDefinition
  training: Training
  expanded: boolean
  onStart: () => void
  onFavourite: (favourite: boolean) => void
  onDifficulty: (level: Level | '') => void
}

export function WorkoutDetails({ workout, training, expanded, onStart, onFavourite, onDifficulty }: Props) {
  const { t } = useTranslation()
  const fmt = useFormat()
  const favourite = training.favourites.includes(workout.id)
  const muscles = workout.muscles.map((m) => t(`workoutShelf.muscles.${m}`)).join(', ')
  const line = [workout.minutes && fmt.minutes(workout.minutes), muscles || t('workoutShelf.noMuscles')].filter(Boolean).join(' · ')

  return (
    <ShelfDetails id={workout.id} label={t(`workoutShelf.kind.${workout.kind}`)} heading={t(`workoutShelf.names.${workout.id}`)} line={line}>
      <label className="mt-1 inline-flex items-center gap-1 text-[.72rem] text-muted">
        {t('workoutShelf.difficulty')}
        <select className="border-0 bg-transparent p-0 text-[.72rem] text-ink" value={training.difficulty[workout.id] ?? ''} onChange={(e) => onDifficulty(e.target.value as Level | '')}>
          <option value="">{t('workoutShelf.notSet')}</option>
          {LEVELS.map((l) => <option key={l} value={l}>{t(`levels.${l}`)}</option>)}
        </select>
      </label>
      <div className="mt-2 flex items-center justify-center gap-3">
        <button type="button" className="btn btn-primary !py-1.5" aria-expanded={expanded} onClick={onStart}>
          {t(training.active[workout.id] ? 'workoutShelf.resume' : 'workoutShelf.start')}
        </button>
        <button type="button" aria-pressed={favourite} onClick={() => onFavourite(!favourite)} className="border-0 bg-transparent px-1 text-[.72rem] text-muted hover:text-ink">
          {favourite ? '♥' : '♡'} {t('shelf.favourite')}
        </button>
      </div>
    </ShelfDetails>
  )
}
