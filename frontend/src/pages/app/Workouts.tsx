import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { api } from '../../api'
import { Icon } from '../../components/art/Icons'
import { AppWindow } from '../../components/os/AppWindow'
import { Card, Choices, Empty, RemoveButton, Select, TextArea, TextField } from '../../components/ui'
import { ACTIVITIES, type Activity } from '../../content/catalog'
import { useAccount } from '../../state/session'

export function Workouts() {
  const { t } = useTranslation()
  const { account, run, notify } = useAccount()
  const [filter, setFilter] = useState<Activity | 'all'>('all')
  const [form, setForm] = useState<{ name: string; activity: Activity; notes: string }>({ name: '', activity: 'pilates', notes: '' })
  const [tried, setTried] = useState(false)
  const shown = account.routines.filter((r) => filter === 'all' || r.activity === filter)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setTried(true)
    if (!form.name.trim()) return
    if (await run(api.addRoutine({ ...form, name: form.name.trim() }))) {
      notify('notifications.routine')
      setForm({ ...form, name: '', notes: '' })
      setTried(false)
    }
  }

  return (
    <AppWindow title={t('workouts.title')} size="lg">
      <p className="mt-0 text-sm text-muted">{t('workouts.lead')}</p>
      <div className="grid gap-5 @3xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <Card title={t('workouts.mine')}>
            <Choices single legend={t('workouts.filter')} selected={[filter]} onChange={([x]) => setFilter(x)}
              options={[{ id: 'all' as const, label: t('workouts.all') }, ...ACTIVITIES.map((id) => ({ id, label: t(`activities.${id}`) }))]} />
            <div className="mt-4">
              {shown.length === 0 ? <Empty>{t(account.routines.length === 0 ? 'workouts.empty' : 'workouts.noMatch')}</Empty> : (
                <ul className="m-0 grid list-none gap-3 p-0 @xl:grid-cols-2">
                  {shown.map((r) => (
                    <li key={r.id} className="min-w-0 border border-line bg-soft/60 p-3">
                      <div className="flex items-start gap-1">
                        <h3 className="m-0 min-w-0 break-words text-xl">{r.name}</h3>
                        <button type="button" aria-pressed={r.favourite} aria-label={t(r.favourite ? 'workouts.unfavourite' : 'workouts.favourite', { name: r.name })}
                          className="ml-auto border-0 bg-transparent text-xl text-accent" onClick={() => run(api.setRoutineFavourite(r.id, !r.favourite))}>
                          {r.favourite ? '♥' : '♡'}
                        </button>
                        <RemoveButton name={r.name} onClick={() => run(api.removeRoutine(r.id))} />
                      </div>
                      <p className="m-0 text-[.7rem] text-accent">{t(`activities.${r.activity}`)}</p>
                      <p className="mb-0 mt-1 whitespace-pre-wrap break-words text-xs">{r.notes}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>
          <Card title={t('workouts.clubTitle')} tone="blush">
            <div className="flex flex-wrap items-center gap-4">
              <Icon name="library" className="w-20 flex-none" />
              <p className="m-0 min-w-40 flex-1 text-sm text-muted">{t('workouts.clubEmpty')}</p>
            </div>
          </Card>
        </div>
        <div className="min-w-0">
          <Card title={t('workouts.save')}>
            <form noValidate onSubmit={submit} className="flex flex-col gap-3">
              <TextField label={t('workouts.name')} value={form.name} maxLength={80} onChange={(e) => setForm({ ...form, name: e.target.value })}
                error={tried && !form.name.trim() ? 'validation.required' : undefined} />
              <Select label={t('dashboard.activity')} value={form.activity} onChange={(e) => setForm({ ...form, activity: e.target.value as Activity })}>
                {ACTIVITIES.map((a) => <option key={a} value={a}>{t(`activities.${a}`)}</option>)}
              </Select>
              <TextArea label={t('workouts.details')} rows={5} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              <button type="submit" className="btn btn-primary">{t('workouts.save')}</button>
            </form>
          </Card>
        </div>
      </div>
    </AppWindow>
  )
}
