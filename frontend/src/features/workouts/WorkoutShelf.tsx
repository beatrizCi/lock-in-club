import { useTranslation } from 'react-i18next'
import { CoverShelf } from '../../components/CoverShelf'
import { ShelfCover } from '../../components/ShelfCover'
import type { WorkoutId } from '../../content/catalog'
import { WORKOUTS, type WorkoutDefinition } from '../../content/workoutProgramme'

/** A magazine cover: masthead, photograph, issue line. Nothing is printed over the picture. */
function WorkoutCover({ workout }: { workout: WorkoutDefinition }) {
  const { t } = useTranslation()
  return (
    <ShelfCover>
      <span className="flex h-full flex-col bg-[#f1e6cf]">
        <span className="flex-none px-1 py-1 text-center font-display text-[.85rem] font-bold uppercase leading-[.95] text-[#8f2f22] @3xl:text-[1.15rem]">
          {t(`workoutShelf.masthead.${workout.id}`)}
        </span>
        <img src={`${import.meta.env.BASE_URL}workouts/${workout.id}.webp`} alt="" draggable={false} className="min-h-0 w-full flex-1 object-cover" />
        <span className="flex-none bg-ink py-1 text-center text-[.55rem] uppercase tracking-[.14em] text-white @3xl:text-[.62rem]">
          {t(`workoutShelf.issue.${workout.id}`)}
        </span>
      </span>
    </ShelfCover>
  )
}

export function WorkoutShelf({ selectedId, onSelect }: { selectedId: WorkoutId; onSelect: (id: WorkoutId) => void }) {
  const { t } = useTranslation()
  return (
    <CoverShelf items={WORKOUTS} selectedId={selectedId} onSelect={(id) => onSelect(id as WorkoutId)} galleryLabel={t('workoutShelf.gallery')}
      label={(w) => t(`workoutShelf.names.${w.id}`)} renderCover={(w) => <WorkoutCover workout={w} />} />
  )
}
