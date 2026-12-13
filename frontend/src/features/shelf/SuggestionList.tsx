import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import type { Suggestion } from '../../api'
import { RemoveButton } from '../../components/ui'

export function SuggestionList({ items, onRemove }: { items: Suggestion[] | null; onRemove: (id: string) => void }) {
  const { t } = useTranslation()
  const id = useId()
  return (
    <section aria-labelledby={id} className="min-w-0">
      <h2 id={id} className="m-0 mb-1 text-[.8rem] font-semibold">
        {t('shelf.community')} <span className="font-normal text-muted">({items?.length ?? 0})</span>
      </h2>
      {items === null ? <p className="m-0 text-[.76rem] text-muted">{t('common.loading')}</p>
        : items.length === 0 ? <p className="m-0 text-[.76rem] text-muted">{t('shelf.noSuggestions')}</p>
        : (
          <ul className="m-0 max-h-36 list-none overflow-y-auto p-0">
            {items.map((s) => (
              <li key={s.id} className="flex min-h-6 items-center gap-2 text-[.76rem]">
                <span className="min-w-0 break-words">{s.title}</span>
                {s.mine && <RemoveButton name={s.title} onClick={() => onRemove(s.id)} />}
              </li>
            ))}
          </ul>
        )}
    </section>
  )
}
