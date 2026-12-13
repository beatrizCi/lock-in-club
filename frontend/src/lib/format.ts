// All dates and numbers go through Intl, using the active language.
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { fromISODate, type ISODate } from './dates'

export const KG_PER_LB = 0.45359237
export const ML_PER_FLOZ = 29.5735295625

export function useFormat(units: 'metric' | 'imperial' = 'metric') {
  const { i18n } = useTranslation()
  const locale = i18n.language === 'pt-BR' ? 'pt-BR' : 'en-US'

  return useMemo(() => {
    const date = (s: ISODate, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) =>
      new Intl.DateTimeFormat(locale, options).format(fromISODate(s))
    const number = (n: number, options?: Intl.NumberFormatOptions) => new Intl.NumberFormat(locale, options).format(n)
    const unit = (n: number, u: string, digits = 1) =>
      number(n, { style: 'unit', unit: u, maximumFractionDigits: digits })
    return {
      locale,
      date,
      shortDate: (s: ISODate) => date(s, { day: '2-digit', month: '2-digit' }),
      number,
      water: (ml: number) => (units === 'metric' ? unit(ml, 'milliliter', 0) : unit(ml / ML_PER_FLOZ, 'fluid-ounce', 0)),
      weight: (kg: number) => (units === 'metric' ? unit(kg, 'kilogram') : unit(kg / KG_PER_LB, 'pound')),
      hours: (h: number) => unit(h, 'hour'),
      minutes: (m: number) => unit(m, 'minute', 0),
      distance: (km: number) => (units === 'metric' ? unit(km, 'kilometer', 2) : unit(km / 1.609344, 'mile', 2)),
    }
  }, [locale, units])
}
