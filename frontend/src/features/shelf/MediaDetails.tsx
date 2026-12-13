import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { MediaItem } from '../../api'
import { ShelfDetails } from '../../components/ShelfDetails'
import { useFormat } from '../../lib/format'
import { safeLink } from './media'

/** What the centred cover is. `children` holds the owner's quiet controls. */
export function MediaDetails({ item, children }: { item: MediaItem; children?: ReactNode }) {
  const { t } = useTranslation()
  const { date } = useFormat()
  const link = item.kind === 'music' ? safeLink(item.link) : null

  // `switch` on the discriminant: each branch knows exactly which fields it has.
  function describe(): { heading: string; facts: (string | number | null)[] } {
    switch (item.kind) {
      case 'music':
        return { heading: item.artist, facts: [item.title, item.year, item.label] }
      case 'book':
        return { heading: item.title, facts: [item.author, item.year, t(`shelf.status.${item.status}`)] }
      case 'film':
        return { heading: item.title, facts: [item.director, item.year, item.rating ? t('shelf.rating', { rating: item.rating }) : t('shelf.unrated'), t(`shelf.status.${item.status}`)] }
      case 'concert':
        return { heading: item.artist, facts: [item.title, item.venue, item.city, item.date && date(item.date, { day: 'numeric', month: 'short', year: 'numeric' }), t(`shelf.status.${item.status}`)] }
    }
  }
  const { heading, facts } = describe()

  return (
    <ShelfDetails id={item.id} label={t(`shelf.kind.${item.kind}`)} heading={heading} line={facts.filter(Boolean).join(' · ')}>
      {item.notes && <p className="mx-auto mb-0 mt-1 max-w-md text-[.76rem] italic">{item.notes}</p>}
      {link && (
        <a href={link.href} target="_blank" rel="noreferrer" className="link mt-1 inline-block text-[.72rem]">
          {t(link.hostname.endsWith('spotify.com') ? 'shelf.spotify' : link.hostname === 'music.apple.com' ? 'shelf.apple' : 'shelf.listen')} ↗
        </a>
      )}
      {children}
    </ShelfDetails>
  )
}
