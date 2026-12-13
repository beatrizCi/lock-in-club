import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { MEDIA_KINDS, type MediaItem, type MediaKind } from '../../api'
import { Check, Dialog, Select, TextArea, TextField } from '../../components/ui'
import { resizeImage } from '../../lib/image'
import { useSession } from '../../state/session'
import { creatorOf, safeLink } from './media'

const STATUSES = { book: ['toRead', 'read'], film: ['toWatch', 'watched'], concert: ['wishlist', 'upcoming', 'attended'] } as const

/** Every field of every kind, as the text the inputs hold. */
function toDraft(item: MediaItem | null) {
  return {
    kind: (item?.kind ?? 'music') as MediaKind,
    title: item?.title ?? '',
    creator: item ? creatorOf(item) : '',
    year: item && 'year' in item && item.year ? String(item.year) : '',
    label: item?.kind === 'music' ? item.label : '',
    link: item?.kind === 'music' ? item.link : '',
    venue: item?.kind === 'concert' ? item.venue : '',
    city: item?.kind === 'concert' ? item.city : '',
    date: item?.kind === 'concert' ? item.date : '',
    status: item && item.kind !== 'music' ? (item.status as string) : '',
    rating: item?.kind === 'film' && item.rating ? String(item.rating) : '',
    notes: item?.notes ?? '',
    cover: item?.cover ?? '',
    favourite: item?.favourite ?? false,
  }
}

function toItem(d: ReturnType<typeof toDraft>, id: string): MediaItem {
  const base = { id, title: d.title.trim(), cover: d.cover.trim() || null, notes: d.notes.trim(), favourite: d.favourite }
  const year = Number.parseInt(d.year, 10) || null
  const creator = d.creator.trim()
  // Falls back to the first status when the kind was just changed.
  const status = <T extends string>(allowed: readonly T[]): T => allowed.find((s) => s === d.status) ?? allowed[0]
  switch (d.kind) {
    case 'music': return { ...base, kind: 'music', artist: creator, year, label: d.label.trim(), link: d.link.trim() }
    case 'book': return { ...base, kind: 'book', author: creator, year, status: status(STATUSES.book) }
    case 'film': return { ...base, kind: 'film', director: creator, year, status: status(STATUSES.film), rating: Number(d.rating) || null }
    case 'concert': return { ...base, kind: 'concert', artist: creator, venue: d.venue.trim(), city: d.city.trim(), date: d.date, status: status(STATUSES.concert) }
  }
}

interface Props {
  item: MediaItem | null // null adds a new one
  onClose: () => void
  onSave: (item: MediaItem) => Promise<boolean>
  onRemove: (id: string) => Promise<boolean>
}

export function CollectionEditor({ item, onClose, onSave, onRemove }: Props) {
  const { t } = useTranslation()
  const { notify } = useSession()
  const [draft, setDraft] = useState(() => toDraft(item))
  const [tried, setTried] = useState(false)
  const [sure, setSure] = useState(false)
  const uploaded = draft.cover.startsWith('data:')

  const field = (key: Exclude<keyof typeof draft, 'favourite' | 'kind'>) => ({
    value: draft[key],
    onChange: (e: { target: { value: string } }) => setDraft((d) => ({ ...d, [key]: e.target.value })),
  })
  const missing = (value: string) => (tried && !value.trim() ? 'validation.required' as const : undefined)

  async function upload(file: File | undefined) {
    if (!file) return
    try {
      const cover = await resizeImage(file, 500)
      setDraft((d) => ({ ...d, cover }))
    } catch {
      notify('errors.unknown')
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setTried(true)
    if (!draft.title.trim() || !draft.creator.trim()) return
    if (await onSave(toItem(draft, item?.id ?? crypto.randomUUID()))) onClose()
  }

  return (
    <Dialog open title={t(item ? 'shelf.editor.edit' : 'shelf.editor.add')} onClose={onClose}>
      <form noValidate onSubmit={submit} className="flex flex-col gap-3">
        {!item && (
          <Select label={t('shelf.editor.kind')} value={draft.kind} onChange={(e) => setDraft({ ...draft, kind: e.target.value as MediaKind, status: '' })}>
            {MEDIA_KINDS.map((k) => <option key={k} value={k}>{t(`shelf.filter.${k}`)}</option>)}
          </Select>
        )}
        <TextField label={t(`shelf.editor.title.${draft.kind}`)} maxLength={100} {...field('title')} error={missing(draft.title)} />
        <TextField label={t(`shelf.editor.creator.${draft.kind}`)} maxLength={80} {...field('creator')} error={missing(draft.creator)} />
        {draft.kind !== 'concert' && <TextField label={t('shelf.editor.year')} type="number" min={1000} max={2100} {...field('year')} />}
        {draft.kind === 'music' && (
          <>
            <TextField label={t('shelf.editor.label')} maxLength={80} {...field('label')} />
            <TextField label={t('shelf.editor.link')} type="url" {...field('link')} error={draft.link && !safeLink(draft.link) ? 'shelf.editor.badLink' : undefined} />
          </>
        )}
        {draft.kind === 'concert' && (
          <>
            <TextField label={t('shelf.editor.venue')} maxLength={80} {...field('venue')} />
            <TextField label={t('shelf.editor.city')} maxLength={60} {...field('city')} />
            <TextField label={t('shelf.editor.date')} type="date" {...field('date')} />
          </>
        )}
        {draft.kind !== 'music' && (
          <Select label={t('shelf.editor.status')} {...field('status')}>
            {STATUSES[draft.kind].map((s) => <option key={s} value={s}>{t(`shelf.status.${s}`)}</option>)}
          </Select>
        )}
        {draft.kind === 'film' && (
          <Select label={t('shelf.editor.rating')} {...field('rating')}>
            <option value="">{t('shelf.unrated')}</option>
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{t('shelf.rating', { rating: n })}</option>)}
          </Select>
        )}
        <TextField label={t('shelf.editor.upload')} type="file" accept="image/*" onChange={(e) => void upload(e.target.files?.[0])} />
        {uploaded ? (
          <button type="button" className="link self-start text-xs" onClick={() => setDraft({ ...draft, cover: '' })}>{t('shelf.editor.clearCover')}</button>
        ) : (
          <TextField label={t('shelf.editor.coverUrl')} type="url" {...field('cover')} />
        )}
        <TextArea label={t('shelf.editor.notes')} maxLength={240} {...field('notes')} />
        <Check label={t('shelf.editor.favourite')} checked={draft.favourite} onChange={(e) => setDraft({ ...draft, favourite: e.target.checked })} />

        <div className="flex flex-wrap items-center gap-2">
          <button type="submit" className="btn btn-primary">{t('common.save')}</button>
          <button type="button" className="btn btn-ghost" onClick={onClose}>{t('common.cancel')}</button>
          {item && (
            <button type="button" className="link error ml-auto text-xs" onClick={() => (sure ? void onRemove(item.id).then((ok) => ok && onClose()) : setSure(true))}>
              {t(sure ? 'shelf.editor.confirmRemove' : 'common.remove')}
            </button>
          )}
        </div>
      </form>
    </Dialog>
  )
}
