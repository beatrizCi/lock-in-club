import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { api } from '../../api'
import { Cover } from '../../components/Cover'
import { AppWindow } from '../../components/os/AppWindow'
import { Avatar, PhotoInput } from '../../components/PhotoInput'
import { Card, Choices, Empty, TextArea, TextField } from '../../components/ui'
import { COVERS } from '../../content/catalog'
import { useFormat } from '../../lib/format'
import { BADGES, completedChallengeDays, earnedBadges } from '../../lib/progress'
import { useAccount } from '../../state/session'

export function Profile() {
  const { t } = useTranslation()
  const { account, run, notify } = useAccount()
  const fmt = useFormat()
  const { profile, user, journey, challenge } = account
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(profile)
  const earned = earnedBadges(account)
  const goals = account.goals.filter((g) => !g.done)
  const favourites = account.routines.filter((r) => r.favourite)

  async function save(e: FormEvent) {
    e.preventDefault()
    const patch = { ...draft, displayName: draft.displayName.trim() || user.firstName }
    if (await run(api.updateProfile(patch))) { setEditing(false); notify('common.saved') }
  }

  return (
    <AppWindow title={t('profile.title')} size="lg">
      <Cover cover={profile.cover} image={profile.coverImage} className="h-40" />
      <div className="relative -mt-10 flex flex-wrap items-end gap-4 px-3">
        <Avatar photo={profile.photo} name={profile.displayName} className="h-28 w-28 text-5xl" />
        <div className="min-w-0 flex-1">
          <p className="m-0 break-words font-display text-4xl">{profile.displayName}</p>
          <p className="m-0 text-xs text-muted">{t('profile.since', { date: fmt.date(user.createdAt) })}</p>
        </div>
        <button type="button" className="btn btn-primary" aria-expanded={editing} onClick={() => { setDraft(profile); setEditing(!editing) }}>
          {t(editing ? 'common.cancel' : 'profile.edit')}
        </button>
      </div>
      <p className="text-[.7rem] text-muted">🔒 {t('profile.private')}</p>

      {editing && (
        <Card title={t('profile.edit')} tone="blush" className="mb-5">
          <form onSubmit={save} className="flex flex-col gap-4">
            <TextField label={t('profile.displayName')} maxLength={40} value={draft.displayName} onChange={(e) => setDraft({ ...draft, displayName: e.target.value })} />
            <TextArea label={t('profile.bio')} maxLength={280} value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} />
            <TextArea label={t('profile.motivation')} maxLength={280} value={draft.motivation} onChange={(e) => setDraft({ ...draft, motivation: e.target.value })} />
            <div className="flex flex-wrap items-center gap-3">
              <Avatar photo={draft.photo} name={draft.displayName || user.firstName} />
              <PhotoInput label={t('profile.uploadPhoto')} onPick={(photo) => setDraft((d) => ({ ...d, photo }))} />
              {draft.photo && <button type="button" className="link text-xs" onClick={() => setDraft({ ...draft, photo: null })}>{t('profile.removePhoto')}</button>}
            </div>
            <Choices single legend={t('profile.cover')} selected={[draft.cover]} onChange={([cover]) => setDraft({ ...draft, cover })}
              options={COVERS.map((id) => ({ id: id as typeof draft.cover, label: t(`profile.covers.${id}`) }))} />
            <PhotoInput label={t('profile.uploadCover')} maxSide={1200} onPick={(coverImage) => setDraft((d) => ({ ...d, coverImage, cover: 'custom' }))} />
            <Cover cover={draft.cover} image={draft.coverImage} className="h-20" />
            <button type="submit" className="btn btn-primary self-start">{t('common.save')}</button>
          </form>
        </Card>
      )}

      <div className="grid items-start gap-5 @3xl:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-4">
          <Card><p className="m-0 whitespace-pre-wrap break-words text-sm leading-7">{profile.bio || t('profile.noBio')}</p></Card>
          <Card title={t('profile.motivation')} tone="blush"><p className="m-0 break-words font-semibold text-base">{profile.motivation || t('profile.noMotivation')}</p></Card>
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <Card title={t('profile.challenge')}>
            {challenge ? (
              <><p className="m-0 font-semibold text-base">{t('profile.challengeName')}</p><p className="m-0 text-xs">{t('profile.start', { date: fmt.date(challenge.startDate) })}</p></>
            ) : <Empty>{t('profile.noChallenge')}</Empty>}
            <dl className="mb-0 grid grid-cols-2 gap-2 text-center">
              {[[t('profile.completedWorkouts'), account.workouts.length], [t('profile.completedDays'), completedChallengeDays(account)]].map(([label, n]) => (
                <div key={label} className="flex flex-col-reverse bg-soft p-2"><dt className="text-[.65rem]">{label}</dt><dd className="m-0 font-display text-4xl text-accent">{fmt.number(Number(n))}</dd></div>
              ))}
            </dl>
          </Card>
          <Card title={t('profile.goals')}>
            {goals.length === 0 ? <Empty>{t('profile.noGoals')}</Empty> : <ul className="m-0 list-none p-0 text-xs">{goals.map((g) => <li key={g.id} className="break-words py-1">• {g.text}</li>)}</ul>}
            {journey && <p className="mb-0 text-[.7rem] text-muted">{[t(`levels.${journey.level}`), t(`locations.${journey.location}`), ...journey.activities.map((a) => t(`activities.${a}`))].join(' · ')}</p>}
          </Card>
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <Card title={t('profile.achievements')}>
            <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 text-center">
              {BADGES.map((b) => {
                const got = earned.has(b)
                return (
                  <li key={b} className={`rounded-full border-2 px-2 py-3 text-[.66rem] ${got ? 'border-accent bg-tint' : 'border-dashed border-line text-muted'}`}>
                    <span aria-hidden="true" className="block text-xl">{got ? '★' : '☆'}</span>
                    {t(`profile.badges.${b}`)}
                    <span className="sr-only">, {t(got ? 'profile.earned' : 'profile.locked')}</span>
                  </li>
                )
              })}
            </ul>
          </Card>
          <Card title={t('profile.favourites')}>
            {favourites.length === 0 ? <Empty>{t('profile.noFavourites')}</Empty> : <ul className="m-0 list-none p-0 text-xs">{favourites.map((r) => <li key={r.id} className="break-words py-1">♥ {r.name}</li>)}</ul>}
          </Card>
        </div>
      </div>
    </AppWindow>
  )
}
