import { useMemo, useState } from 'react'
import { Check, Clock3, LoaderCircle, MapPin, UserRound, Users } from 'lucide-react'

const filters = [
  { label: 'All', value: 'all' },
  { label: 'Open', value: 'open' },
  { label: 'Claimed', value: 'claimed' },
  { label: 'Cleaned', value: 'cleaned' },
]

const statusStyles = {
  open: 'bg-amber-100 text-amber-900',
  claimed: 'bg-sky-100 text-sky-800',
  cleaned: 'bg-emerald-100 text-emerald-800',
}

function formatDate(dateString) {
  if (!dateString) return 'Recently'
  const date = new Date(dateString)
  return Number.isNaN(date.getTime())
    ? 'Recently'
    : new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(date)
}

export default function ReportList({ reports, onClaim, onDone }) {
  const [filter, setFilter] = useState('all')
  const [volunteerName, setVolunteerName] = useState(() => window.localStorage.getItem('saaf-volunteer-name') || '')
  const [busyId, setBusyId] = useState('')
  const [actionError, setActionError] = useState('')
  const filteredReports = useMemo(
    () => (filter === 'all' ? reports : reports.filter((report) => report.status === filter)),
    [filter, reports],
  )

  function updateVolunteerName(value) {
    setVolunteerName(value)
    window.localStorage.setItem('saaf-volunteer-name', value)
  }

  async function handleAction(report, status) {
    if (status === 'claimed' && !volunteerName.trim()) {
      setActionError('Enter your name before claiming a cleanup.')
      return
    }
    setActionError('')
    setBusyId(report.id)
    try {
      if (status === 'claimed') await onClaim(report.id, volunteerName.trim())
      else await onDone(report.id)
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not update this report. Please try again.')
    } finally {
      setBusyId('')
    }
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2" aria-label="Filter reports by status">
        {filters.map((item) => {
          const count = item.value === 'all' ? reports.length : reports.filter((report) => report.status === item.value).length
          const selected = filter === item.value
          return (
            <button
              aria-pressed={selected}
              className={`rounded-full px-3.5 py-2 text-xs font-bold transition ${
                selected ? 'bg-forest text-white' : 'border border-forest/10 bg-white text-slate-600 hover:border-leaf/40'
              }`}
              key={item.value}
              onClick={() => setFilter(item.value)}
              type="button"
            >
              {item.label} <span className={selected ? 'text-lime' : 'text-slate-400'}>{count}</span>
            </button>
          )
        })}
      </div>

      <label className="mb-4 flex items-center gap-2.5 rounded-2xl border border-forest/10 bg-white px-4 py-3">
        <UserRound className="shrink-0 text-leaf" size={17} />
        <input
          autoComplete="name"
          className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-slate-400"
          maxLength={80}
          onChange={(event) => updateVolunteerName(event.target.value)}
          placeholder="Your name to claim a cleanup"
          value={volunteerName}
        />
      </label>

      {actionError && <p className="mb-3 rounded-xl bg-rose-50 px-3 py-2.5 text-xs leading-5 text-rose-700" role="alert">{actionError}</p>}
      <div className="max-h-[680px] space-y-3 overflow-y-auto pr-1">
        {filteredReports.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-forest/15 bg-white/70 px-5 py-9 text-center">
            <Users className="mx-auto mb-3 text-leaf" size={24} />
            <p className="text-sm font-semibold text-forest">No {filter === 'all' ? '' : `${filter} `}reports yet</p>
            <p className="mt-1 text-xs text-slate-500">Reports from your community will show up here.</p>
          </div>
        ) : (
          filteredReports.map((report) => (
            <article className="overflow-hidden rounded-2xl border border-forest/10 bg-white transition hover:shadow-md" key={report.id}>
              <div className="flex gap-3 p-3 sm:gap-4 sm:p-4">
                {report.image_url ? (
                  <img alt="" className="h-24 w-24 shrink-0 rounded-xl object-cover sm:h-28 sm:w-28" loading="lazy" src={report.image_url} />
                ) : (
                  <div className="grid h-24 w-24 shrink-0 place-items-center rounded-xl bg-[#eef4ea] text-leaf sm:h-28 sm:w-28"><MapPin size={23} /></div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="line-clamp-2 text-sm font-bold leading-5 text-forest sm:text-base">{report.title}</h3>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${statusStyles[report.status] || 'bg-slate-100 text-slate-700'}`}>
                      {report.status || 'open'}
                    </span>
                  </div>
                  {report.description && <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{report.description}</p>}
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1"><MapPin size={12} /> {report.area_name || 'Karachi'}</span>
                    <span className="inline-flex items-center gap-1"><Clock3 size={12} /> {formatDate(report.created_at)}</span>
                    {report.claimed_by && <span className="inline-flex items-center gap-1"><UserRound size={12} /> {report.claimed_by}</span>}
                  </div>
                </div>
              </div>
              {report.recyclable_items && (
                <div className="border-t border-forest/5 bg-[#f8faf6] px-4 py-2 text-xs text-slate-600">
                  <strong className="text-leaf">♻ Recyclables:</strong> {report.recyclable_items}
                </div>
              )}
              {report.status !== 'cleaned' && (
                <div className="border-t border-forest/5 px-3 py-2.5 sm:px-4">
                  {report.status === 'open' ? (
                    <button
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-3 py-2.5 text-xs font-bold text-white transition hover:bg-leaf disabled:opacity-60"
                      disabled={busyId === report.id}
                      onClick={() => handleAction(report, 'claimed')}
                      type="button"
                    >
                      {busyId === report.id ? <LoaderCircle className="animate-spin" size={15} /> : <Users size={15} />}
                      Claim Clean-up
                    </button>
                  ) : (
                    <button
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-60"
                      disabled={busyId === report.id}
                      onClick={() => handleAction(report, 'cleaned')}
                      type="button"
                    >
                      {busyId === report.id ? <LoaderCircle className="animate-spin" size={15} /> : <Check size={15} />}
                      Mark as Done
                    </button>
                  )}
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  )
}
