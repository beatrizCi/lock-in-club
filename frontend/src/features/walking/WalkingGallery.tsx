import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CoverShelf } from '../../components/CoverShelf'
import { ShelfCover } from '../../components/ShelfCover'
import { ShelfDetails } from '../../components/ShelfDetails'
import { WALKS, type Walk } from '../../content/walks'

/** The same shelf as My Shelf, holding photographs. */
export function WalkingGallery() {
  const { t } = useTranslation()
  const [picked, setPicked] = useState<string>(WALKS[0].id)
  const walk = WALKS.find((w) => w.id === picked) ?? WALKS[0]

  return (
    <section aria-label={t('walking.gallery')}>
      <CoverShelf<Walk> items={[...WALKS]} selectedId={walk.id} onSelect={setPicked} galleryLabel={t('walking.gallery')}
        label={(w) => t(`walking.walks.${w.id}.name`)}
        renderCover={(w) => (
          <ShelfCover>
            {/* A faded, warm print. */}
            <img src={`${import.meta.env.BASE_URL}walks/${w.id}.jpg`} alt="" draggable={false} className="h-full w-full object-cover contrast-[.92] saturate-[.7] sepia-[.28]" />
          </ShelfCover>
        )} />
      <ShelfDetails id={walk.id} label={t('walking.walk')} heading={t(`walking.walks.${walk.id}.name`)} line={t(`walking.walks.${walk.id}.line`)}>
        <a href={walk.source} target="_blank" rel="noreferrer" className="link mt-1 inline-block text-[.68rem]">{t('walking.photo')} ↗</a>
      </ShelfDetails>
    </section>
  )
}
