import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { api, type VisionPin } from '../../api'
import { Card, Empty, RemoveButton, TextField } from '../../components/ui'
import { resizeImage } from '../../lib/image'
import { useAccount } from '../../state/session'

/** One pinned photo. The subtitle is editable in place and saved on leaving it. */
function Pin({ pin }: { pin: VisionPin }) {
  const { t } = useTranslation()
  const { run } = useAccount()
  const [caption, setCaption] = useState(pin.caption)
  const name = pin.caption || t('vision.picture')

  return (
    <li className="mb-3 break-inside-avoid bg-white p-2 shadow-[0_6px_16px_rgb(20_25_45/.18)]">
      <div className="relative">
        <img src={pin.image} alt={name} className="block w-full" />
        <span className="absolute right-1 top-1 flex rounded-full bg-white/90">
          <RemoveButton name={name} onClick={() => void run(api.removeVisionPin(pin.id))} />
        </span>
      </div>
      <input className="mt-1 w-full border-0 bg-transparent p-0 text-center text-[.76rem] text-ink placeholder:text-muted" maxLength={80}
        aria-label={t('vision.subtitleFor', { name })} placeholder={t('vision.subtitle')} value={caption}
        onChange={(e) => setCaption(e.target.value)} onBlur={() => caption !== pin.caption && void run(api.setVisionCaption(pin.id, caption.trim()))}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
    </li>
  )
}

export function VisionBoard() {
  const { t } = useTranslation()
  const { account, run, notify } = useAccount()
  const pins = account.vision ?? []
  const [image, setImage] = useState('')
  const [caption, setCaption] = useState('')
  const [picker, setPicker] = useState(0) // changing it empties the file input
  const [tried, setTried] = useState(false)

  async function choose(file: File | undefined) {
    if (!file) return
    try {
      setImage(await resizeImage(file, 600))
    } catch {
      notify('errors.unknown')
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setTried(true)
    if (!image) return
    if (await run(api.addVisionPin({ image, caption: caption.trim() }))) {
      setImage('')
      setCaption('')
      setPicker((n) => n + 1)
      setTried(false)
    }
  }

  return (
    <Card title={t('vision.title')}>
      <form noValidate onSubmit={submit} className="grid items-start gap-3 @3xl:grid-cols-[1fr_1fr_auto]">
        <TextField key={picker} label={t('vision.picture')} type="file" accept="image/*" onChange={(e) => void choose(e.target.files?.[0])}
          error={tried && !image ? 'validation.required' : undefined} />
        <TextField label={t('vision.subtitle')} maxLength={80} value={caption} onChange={(e) => setCaption(e.target.value)} />
        <button type="submit" className="btn btn-primary @3xl:mt-5">{t('common.add')}</button>
      </form>
      <div className="mt-4">
        {pins.length === 0 ? <Empty>{t('vision.empty')}</Empty> : (
          <ul className="m-0 list-none columns-2 gap-3 p-0 @3xl:columns-3">
            {pins.map((pin) => <Pin key={pin.id} pin={pin} />)}
          </ul>
        )}
      </div>
    </Card>
  )
}
