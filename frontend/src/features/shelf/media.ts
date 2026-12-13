import type { MediaItem } from '../../api'

/** The person or group behind a record, whatever its kind calls them. */
export function creatorOf(item: MediaItem): string {
  switch (item.kind) {
    case 'book': return item.author
    case 'film': return item.director
    case 'music':
    case 'concert': return item.artist
  }
}

/** Only real web addresses become links: stored data could hold `javascript:`. */
export function safeLink(value: string): URL | null {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null
  } catch {
    return null
  }
}
