import { useId, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'

/** `onAdd` resolves false if nothing was saved, and then the text is kept. */
export function SuggestionForm({ onAdd }: { onAdd: (title: string) => Promise<boolean> }) {
  const { t } = useTranslation()
  const id = useId()
  const [title, setTitle] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (title.trim() && (await onAdd(title.trim()))) setTitle('')
  }

  return (
    <form onSubmit={submit} className="min-w-0">
      <label htmlFor={id} className="mb-2 block text-[.8rem] font-semibold">{t('shelf.suggest')}</label>
      <div className="flex gap-2">
        <input id={id} className="field !rounded-md !py-1.5 !text-[.78rem]" maxLength={100} placeholder={t('shelf.placeholder')} value={title} onChange={(e) => setTitle(e.target.value)} />
        <button type="submit" className="btn btn-primary !rounded-md !px-3.5 !py-1.5 !text-[.7rem] uppercase tracking-widest">{t('common.add')}</button>
      </div>
      <p className="mb-0 mt-2 text-[.68rem] text-muted">{t('shelf.public')}</p>
    </form>
  )
}
