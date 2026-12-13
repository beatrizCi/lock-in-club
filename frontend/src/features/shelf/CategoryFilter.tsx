import { useTranslation } from 'react-i18next'
import { MEDIA_KINDS, type MediaKind } from '../../api'

export type Filter = MediaKind | 'all' | 'favourites'

export function CategoryFilter({ value, favourites, onChange }: { value: Filter; favourites: boolean; onChange: (f: Filter) => void }) {
  const { t } = useTranslation()
  const options: Filter[] = ['all', ...MEDIA_KINDS, ...(favourites ? ['favourites' as const] : [])]
  return (
    <div role="group" aria-label={t('shelf.filterLabel')} className="flex flex-wrap justify-center gap-x-4 gap-y-1">
      {options.map((f) => (
        <button key={f} type="button" aria-pressed={value === f} onClick={() => onChange(f)}
          className={`border-0 border-b bg-transparent px-0 py-1 text-[.72rem] ${value === f ? 'border-ink font-semibold text-ink' : 'border-transparent text-muted'}`}>
          {t(`shelf.filter.${f}`)}
        </button>
      ))}
    </div>
  )
}
