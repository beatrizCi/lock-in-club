import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { api } from '../../api'
import { Card, Check, Empty, RemoveButton, TextArea, TextField } from '../../components/ui'
import { today, weekStart } from '../../lib/dates'
import { useFormat } from '../../lib/format'
import { useAccount } from '../../state/session'

export function Goals() {
  const { t } = useTranslation()
  const { account, run } = useAccount()
  const [text, setText] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (text.trim() && (await run(api.addGoal(text.trim())))) setText('')
  }

  return (
    <Card title={t('dashboard.goals')}>
      {account.goals.length === 0 ? <Empty>{t('dashboard.goalsEmpty')}</Empty> : (
        <ul className="m-0 list-none p-0">
          {account.goals.map((g) => (
            <li key={g.id} className="flex items-start gap-1 py-0.5">
              <Check label={<span className={g.done ? 'line-through opacity-60' : ''}>{g.text}</span>} checked={g.done} onChange={(e) => run(api.setGoalDone(g.id, e.target.checked))} />
              <RemoveButton name={g.text} onClick={() => run(api.removeGoal(g.id))} />
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={submit} className="mt-3 flex flex-col gap-2">
        <TextField label={t('dashboard.goalLabel')} value={text} maxLength={120} onChange={(e) => setText(e.target.value)} />
        <button type="submit" className="btn btn-soft">{t('common.add')}</button>
      </form>
    </Card>
  )
}

export function Journal() {
  const { t } = useTranslation()
  const { account, run, notify } = useAccount()
  const fmt = useFormat()
  const [text, setText] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    if (await run(api.addJournalEntry({ date: today(), text: text.trim() }))) {
      notify('notifications.journal')
      setText('')
    }
  }

  return (
    <Card title={t('dashboard.journal')}>
      <form onSubmit={submit} className="flex flex-col items-start gap-2">
        <div className="w-full">
          <TextArea label={t('dashboard.journalPrompt')} value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        <button type="submit" className="btn btn-primary">{t('dashboard.journalSave')}</button>
      </form>
      <div className="mt-3">
        {account.journal.length === 0 ? <Empty>{t('dashboard.journalEmpty')}</Empty> : (
          <ul className="m-0 max-h-64 list-none space-y-2 overflow-y-auto p-0">
            {account.journal.map((j) => (
              <li key={j.id} className="border border-line bg-soft/60 p-2">
                <p className="m-0 flex items-center text-[.7rem] text-accent">{fmt.date(j.date)}<RemoveButton name={fmt.date(j.date)} onClick={() => run(api.removeJournalEntry(j.id))} /></p>
                <p className="m-0 whitespace-pre-wrap break-words text-sm leading-6">{j.text}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  )
}

export function WeeklyReflection() {
  const { t } = useTranslation()
  const { account, run, notify } = useAccount()
  const fmt = useFormat()
  const week = weekStart(today())
  const [form, setForm] = useState(account.reflections[week] ?? { proud: '', hard: '', next: '' })

  return (
    <Card title={t('dashboard.reflection')} tone="blush">
      <p className="mt-0 text-sm">{t('dashboard.weekOf', { date: fmt.date(week) })}</p>
      <form className="flex flex-col items-start gap-3"
        onSubmit={async (e) => { e.preventDefault(); if (await run(api.saveReflection(week, form))) notify('common.saved') }}>
        {([['proud', 'dashboard.proud'], ['hard', 'dashboard.hard'], ['next', 'dashboard.nextWeek']] as const).map(([key, label]) => (
          <div key={key} className="w-full"><TextArea rows={2} label={t(label)} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></div>
        ))}
        <button type="submit" className="btn btn-primary">{t('common.save')}</button>
      </form>
    </Card>
  )
}
