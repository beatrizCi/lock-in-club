import { useTranslation } from 'react-i18next'

const light = 'block h-3 w-3 rounded-full text-[9px] font-bold leading-3 text-transparent group-hover/controls:text-black/60'

/** Close, minimise and maximise. The last two stay grey until you point at them. */
export function WindowControls({ coloured = false, maximised, onClose, onMinimise, onMaximise }: { coloured?: boolean; maximised: boolean; onClose: () => void; onMinimise: () => void; onMaximise: () => void }) {
  const { t } = useTranslation()
  const button = 'grid h-6 w-5 place-items-center border-0 bg-transparent p-0'
  return (
    <div className="group/controls absolute left-2.5 flex">
      <button type="button" className={button} onClick={onClose} aria-label={t('a11y.closeWindow')}>
        <span aria-hidden="true" className={`${light} bg-[#ff5f57]`}>×</span>
      </button>
      <button type="button" className={button} onClick={onMinimise} aria-label={t('a11y.minimiseWindow')}>
        <span aria-hidden="true" className={`${light} ${coloured ? 'bg-[#febc2e]' : 'bg-[#cfcfd2] group-hover/controls:bg-[#febc2e]'}`}>−</span>
      </button>
      {/* Phones already fill the screen. */}
      <button type="button" className={`${button} !hidden @3xl:!grid`} onClick={onMaximise} aria-label={t(maximised ? 'a11y.restoreWindow' : 'a11y.maximiseWindow')}>
        <span aria-hidden="true" className={`${light} ${coloured ? 'bg-[#8cc57e]' : 'bg-[#cfcfd2] group-hover/controls:bg-[#28c840]'}`}>+</span>
      </button>
    </div>
  )
}
