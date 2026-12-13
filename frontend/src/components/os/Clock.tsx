import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10_000)
    return () => clearInterval(timer)
  }, [])
  return now
}

export function Clock({ options }: { options: Intl.DateTimeFormatOptions }) {
  const { i18n } = useTranslation()
  const now = useNow()
  const locale = i18n.language === 'pt-BR' ? 'pt-BR' : 'en-US'
  return <time dateTime={now.toISOString()}>{new Intl.DateTimeFormat(locale, options).format(now)}</time>
}
