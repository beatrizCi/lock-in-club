import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { api, type MediaItem, type Suggestion } from '../../api'
import { AppWindow } from '../../components/os/AppWindow'
import { TwoColumns } from '../../components/TwoColumns'
import { EXAMPLE_MEDIA } from '../../content/exampleMedia'
import { CategoryFilter, type Filter } from '../../features/shelf/CategoryFilter'
import { CollectionEditor } from '../../features/shelf/CollectionEditor'
import { MediaDetails } from '../../features/shelf/MediaDetails'
import { MediaShelf } from '../../features/shelf/MediaShelf'
import { SuggestionForm } from '../../features/shelf/SuggestionForm'
import { SuggestionList } from '../../features/shelf/SuggestionList'
import { errorKey, useSession } from '../../state/session'

const quiet = 'border-0 bg-transparent px-1 text-[.7rem] text-muted hover:text-ink disabled:!cursor-default disabled:opacity-30'

/** Visitors see the club's sample shelf. Members see, and edit, their own. */
export function Shelf({ closeTo }: { closeTo?: string }) {
  const { t } = useTranslation()
  const { account, run, notify } = useSession()
  const collection = account?.collection ?? EXAMPLE_MEDIA
  const [filter, setFilter] = useState<Filter>('all')
  const [picked, setPicked] = useState('')
  const [editing, setEditing] = useState<MediaItem | 'new' | null>(null)
  const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null)

  const items = collection.filter((i) => filter === 'all' || (filter === 'favourites' ? i.favourite : i.kind === filter))
  const selected = items.find((i) => i.id === picked) ?? items[0]
  const position = collection.findIndex((i) => i.id === selected?.id)

  useEffect(() => {
    void api.listSuggestions().then(setSuggestions, (e) => notify(errorKey(e)))
  }, [notify])

  const share = (call: Promise<Suggestion[]>) =>
    call.then((list) => { setSuggestions(list); return true }, (e) => { notify(errorKey(e)); return false })

  return (
    <AppWindow title={t('shelf.window')} closeTo={closeTo} size="xl" look="shelf">
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1">
        <CategoryFilter value={filter} favourites={!!account} onChange={setFilter} />
        {account && <button type="button" className={quiet} onClick={() => setEditing('new')}>+ {t('shelf.addItem')}</button>}
      </div>

      {selected ? (
        <>
          {/* The key gives each category its own row, starting in the right place. */}
          <MediaShelf key={filter} items={items} selectedId={selected.id} onSelect={setPicked} />
          <div className="min-h-24">
            <MediaDetails item={selected}>
              {account && (
                <div className="mt-2 flex items-center justify-center gap-3">
                  <button type="button" className={quiet} aria-pressed={selected.favourite}
                    onClick={() => void run(api.saveMedia({ ...selected, favourite: !selected.favourite }))}>
                    {selected.favourite ? '♥' : '♡'} {t('shelf.favourite')}
                  </button>
                  <button type="button" className={quiet} onClick={() => setEditing(selected)}>{t('shelf.edit')}</button>
                  {/* Order is that of the whole collection, so only offer it unfiltered. */}
                  {filter === 'all' && ([[-1, '←', 'shelf.moveLeft'], [1, '→', 'shelf.moveRight']] as const).map(([delta, arrow, label]) => (
                    <button key={delta} type="button" className={quiet} aria-label={t(label)} title={t(label)}
                      disabled={position + delta < 0 || position + delta >= collection.length}
                      onClick={() => void run(api.moveMedia(selected.id, delta))}>{arrow}</button>
                  ))}
                </div>
              )}
            </MediaDetails>
          </div>
        </>
      ) : (
        <p className="my-16 text-center text-sm text-muted">{t('shelf.empty')}</p>
      )}

      <TwoColumns>
        <SuggestionForm onAdd={(title) => share(api.addSuggestion(title))} />
        <SuggestionList items={suggestions} onRemove={(id) => void share(api.removeSuggestion(id))} />
      </TwoColumns>

      {editing && (
        <CollectionEditor item={editing === 'new' ? null : editing} onClose={() => setEditing(null)}
          onSave={async (item) => {
            const ok = await run(api.saveMedia(item))
            if (ok) { setFilter('all'); setPicked(item.id) }
            return ok
          }}
          onRemove={(id) => run(api.removeMedia(id))} />
      )}
    </AppWindow>
  )
}
