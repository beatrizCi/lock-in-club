// Validators return translation keys. The Go API must validate again.
export const required = (v: string) => (v.trim() ? undefined : ('validation.required' as const))
export const email = (v: string) => (/^\S+@\S+\.\S+$/.test(v.trim()) ? undefined : ('validation.email' as const))
export const password = (v: string) => (v.length >= 8 ? undefined : ('validation.passwordLength' as const))
export const matches = (a: string, b: string) => (a === b ? undefined : ('validation.passwordMatch' as const))

/** Drops the passing fields; an empty object means the form is valid. */
export function collect<K extends string, V>(errors: Record<K, V | undefined>): Partial<Record<K, V>> {
  return Object.fromEntries(Object.entries(errors).filter(([, v]) => v)) as Partial<Record<K, V>>
}
export const isValid = (errors: object) => Object.keys(errors).length === 0

/** Moves focus to the first invalid field after React has painted the errors. */
export const focusInvalid = (form: HTMLFormElement) =>
  requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
