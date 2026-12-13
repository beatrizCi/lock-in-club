import { useTranslation } from 'react-i18next'

export type Preview = 'desktop' | 'mobile'

/** Prototype-only tool. Remove it for production. */
export function PreviewBar({ value, onChange }: { value: Preview; onChange: (v: Preview) => void }) {
  const { t } = useTranslation()
  return (
    <div role="group" aria-label={t('a11y.previewSwitch')} className="fixed bottom-3 left-20 z-40 hidden items-center gap-1 rounded-full bg-surface p-1 text-[.72rem] text-ink shadow-lg lg:flex">
      <span className="px-2 text-muted">{t('preview.label')}</span>
      {(['desktop', 'mobile'] as const).map((v) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}
          className={`rounded-full border-0 px-3 py-1 ${value === v ? 'bg-ink text-white' : 'bg-transparent'}`}>
          {t(`preview.${v}`)}
        </button>
      ))}
    </div>
  )
}
