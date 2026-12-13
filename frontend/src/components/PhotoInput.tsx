import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { resizeImage } from '../lib/image'

export function Avatar({ photo, name, className = 'h-20 w-20 text-3xl' }: { photo: string | null; name: string; className?: string }) {
  return photo
    ? <img src={photo} alt="" className={`flex-none rounded-full border-2 border-white/70 object-cover ${className}`} />
    : <span aria-hidden="true" className={`grid flex-none place-items-center rounded-full border-2 border-white/70 bg-tint font-display font-bold text-accent ${className}`}>{name.charAt(0).toUpperCase()}</span>
}

export function PhotoInput({ label, maxSide = 256, onPick }: { label: string; maxSide?: number; onPick: (dataUrl: string) => void }) {
  const { t } = useTranslation()
  const [failed, setFailed] = useState(false)
  return (
    <div>
      <label className="btn btn-ghost cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent">
        {label}
        <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only"
          onChange={async (e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (!file) return
            try {
              onPick(await resizeImage(file, maxSide))
              setFailed(false)
            } catch {
              setFailed(true)
            }
          }} />
      </label>
      {failed && <p role="alert" className="error m-0 mt-1 text-xs">{t('errors.image')}</p>}
    </div>
  )
}
