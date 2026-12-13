import { useTranslation } from 'react-i18next'
import type { MediaItem } from '../../api'
import { CoverShelf } from '../../components/CoverShelf'
import { creatorOf } from './media'
import { MediaCover } from './MediaCover'

export function MediaShelf({ items, selectedId, onSelect }: { items: MediaItem[]; selectedId: string; onSelect: (id: string) => void }) {
  const { t } = useTranslation()
  return (
    <CoverShelf items={items} selectedId={selectedId} onSelect={onSelect} galleryLabel={t('shelf.gallery')}
      label={(item) => `${item.title}, ${creatorOf(item)}`} renderCover={(item) => <MediaCover item={item} />} />
  )
}
