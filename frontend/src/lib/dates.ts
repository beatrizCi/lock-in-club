// Calendar days travel as "YYYY-MM-DD" strings in local time. Never use
// toISOString() for this: it converts to UTC and can shift the day.
export type ISODate = string

export function toISODate(d: Date): ISODate {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function fromISODate(s: ISODate): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const today = (): ISODate => toISODate(new Date())

export function addDays(s: ISODate, n: number): ISODate {
  const d = fromISODate(s)
  d.setDate(d.getDate() + n)
  return toISODate(d)
}

export function daysBetween(from: ISODate, to: ISODate): number {
  return Math.round((fromISODate(to).getTime() - fromISODate(from).getTime()) / 86_400_000)
}

/** Monday of the week that contains the given day. */
export function weekStart(s: ISODate): ISODate {
  return addDays(s, -((fromISODate(s).getDay() + 6) % 7))
}
