import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { ParseKeys } from 'i18next'

export function Card({ title, tone = 'plain', className = '', children }: { title?: string; tone?: 'plain' | 'blush' | 'bare'; className?: string; children: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={title ? id : undefined} className={`min-w-0 text-ink ${tone === 'bare' ? '' : `rounded-xl border p-4 ${tone === 'blush' ? 'border-transparent bg-soft' : 'border-line bg-surface'}`} ${className}`}>
      {title && <h2 id={id} className="label mb-3 mt-0">{title}</h2>}
      {children}
    </section>
  )
}

export const Empty = ({ children }: { children: ReactNode }) => (
  <p className="m-0 rounded-lg border border-dashed border-line px-3 py-5 text-center text-sm text-muted">{children}</p>
)

interface FieldShellProps { label: string; error?: ParseKeys; hint?: string }

function FieldShell({ label, error, hint, id, children }: FieldShellProps & { id: string; children: ReactNode }) {
  const { t } = useTranslation()
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="label">{label}</label>
      {children}
      {hint && !error && <p id={`${id}-note`} className="m-0 text-[.7rem] text-muted">{hint}</p>}
      {error && <p id={`${id}-note`} role="alert" className="error m-0 text-[.72rem] font-semibold">{t(error) as string}</p>}
    </div>
  )
}

const describe = (id: string, error?: string, hint?: string) => ({
  id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error || hint ? `${id}-note` : undefined,
})

export function TextField({ label, error, hint, ...props }: FieldShellProps & ComponentProps<'input'>) {
  const id = useId()
  return (
    <FieldShell {...{ label, error, hint, id }}>
      <input className="field" {...props} {...describe(id, error, hint)} />
    </FieldShell>
  )
}

export function PasswordField({ label, error, hint, ...props }: FieldShellProps & ComponentProps<'input'>) {
  const { t } = useTranslation()
  const id = useId()
  const [visible, setVisible] = useState(false)
  return (
    <FieldShell {...{ label, error, hint, id }}>
      <div className="relative">
        <input className="field !pr-11" {...props} {...describe(id, error, hint)} type={visible ? 'text' : 'password'} />
        <button type="button" onClick={() => setVisible(!visible)} aria-pressed={visible}
          aria-label={t(visible ? 'a11y.hidePassword' : 'a11y.showPassword')}
          className="absolute inset-y-0 right-0 w-11 border-0 bg-transparent text-accent">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="mx-auto w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" /><circle cx="12" cy="12" r="3" />
            {visible && <path d="M4 20L20 4" />}
          </svg>
        </button>
      </div>
    </FieldShell>
  )
}

export function TextArea({ label, error, hint, ...props }: FieldShellProps & ComponentProps<'textarea'>) {
  const id = useId()
  return (
    <FieldShell {...{ label, error, hint, id }}>
      <textarea className="field resize-y" rows={3} {...props} {...describe(id, error, hint)} />
    </FieldShell>
  )
}

export function Select({ label, error, hint, children, ...props }: FieldShellProps & ComponentProps<'select'>) {
  const id = useId()
  return (
    <FieldShell {...{ label, error, hint, id }}>
      <select className="field" {...props} {...describe(id, error, hint)}>{children}</select>
    </FieldShell>
  )
}

export function Check({ label, ...props }: { label: ReactNode } & ComponentProps<'input'>) {
  return (
    <label className="flex cursor-pointer items-start gap-2 text-[.8rem] leading-5">
      <input type="checkbox" className="mt-0.5" {...props} />
      <span className="min-w-0 break-words">{label}</span>
    </label>
  )
}

/** A group of toggleable pills backed by real checkboxes or radios. */
export function Choices<T extends string>({ legend, options, selected, onChange, single = false }: {
  legend: string
  options: readonly { id: T; label: string }[]
  selected: readonly T[]
  onChange: (next: T[]) => void
  single?: boolean
}) {
  const name = useId()
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="label mb-2 p-0">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = selected.includes(o.id)
          return (
            <label key={o.id} className={`cursor-pointer rounded-full border px-3 py-1.5 text-[.76rem] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${on ? 'border-ink bg-ink text-white' : 'border-line bg-surface'}`}>
              <input type={single ? 'radio' : 'checkbox'} name={name} checked={on} className="sr-only"
                onChange={() => onChange(single ? [o.id] : on ? selected.filter((s) => s !== o.id) : [...selected, o.id])} />
              {o.label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

export function RemoveButton({ name, onClick }: { name: string; onClick: () => void }) {
  const { t } = useTranslation()
  return (
    <button type="button" onClick={onClick} aria-label={t('common.removeItem', { name })}
      className="ml-auto h-6 w-6 flex-none rounded-full border-0 bg-transparent text-muted hover:bg-tint hover:text-accent">×</button>
  )
}

export function Dialog({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal()
    if (!open) ref.current?.close()
  }, [open])
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby={id}
      className="m-auto w-[min(92vw,26rem)] rounded-xl border-0 bg-surface p-5 text-ink shadow-2xl backdrop:bg-ink/60">
      <h2 id={id} className="mt-0 text-2xl">{title}</h2>
      {children}
    </dialog>
  )
}
