import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

/** The quiet "three dots" menu on a history row. */
export function RowMenu({ name, onEdit, onDelete }: { name: string; onEdit: () => void; onDelete: () => void }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [sure, setSure] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const outside = (e: Event) => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  const item = 'w-full border-0 bg-transparent px-3 py-1.5 text-left text-[.78rem] hover:bg-[#f5f0eb]'
  return (
    // Escape closes the menu only, not the window behind it.
    <div ref={root} className="relative flex justify-end" onKeyDown={(e) => { if (open && e.key === 'Escape') { e.stopPropagation(); setOpen(false) } }}>
      <button type="button" aria-expanded={open} aria-label={t('journal.actionsFor', { name })} onClick={() => { setOpen(!open); setSure(false) }}
        className="border-0 bg-transparent px-2 tracking-widest text-[#222]">•••</button>
      {open && (
        <div className="absolute right-0 top-full z-10 w-36 rounded-lg border border-[#e5dfda] bg-white py-1 shadow-lg">
          <button type="button" className={item} onClick={() => { setOpen(false); onEdit() }}>{t('shelf.edit')}</button>
          <button type="button" className={`${item} error`} onClick={() => (sure ? (setOpen(false), onDelete()) : setSure(true))}>{t(sure ? 'journal.confirmDelete' : 'journal.delete')}</button>
        </div>
      )}
    </div>
  )
}
