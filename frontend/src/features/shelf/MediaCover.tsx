import { useState } from 'react'
import type { MediaItem } from '../../api'
import { ShelfCover } from '../../components/ShelfCover'

/** Cover art, or the title set in type when there is no picture (or it will not load). */
export function MediaCover({ item }: { item: MediaItem }) {
  const [failed, setFailed] = useState<string | null>(null)
  return (
    <ShelfCover>
      {/* The title sits underneath, so a slow or missing picture is never a blank box. */}
      <span className="absolute inset-0 grid place-items-center p-2 text-center text-xs font-semibold text-white">{item.title}</span>
      {item.cover && failed !== item.cover && (
        <img src={item.cover} alt="" draggable={false} referrerPolicy="no-referrer" onError={() => setFailed(item.cover)} className="relative h-full w-full object-cover" />
      )}
    </ShelfCover>
  )
}
