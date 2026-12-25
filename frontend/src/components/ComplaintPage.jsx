import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, LoaderCircle, MapPin, Search, Send, ShieldCheck, Star, UserRound } from 'lucide-react'
import { loadLocalComplaints, resizeImage, saveLocalComplaints } from '../localStorage.js'
import { api } from '../api.js'

const categories = [
  'Garbage not collected',
  'Cleanup report ignored',
  'Volunteer no-show',
  'Repeated waste dumping',
  'Water or shade issue',
  'Other',
]

const dateLabel = (value) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(date)
}

export default function ComplaintPage() {
  const [complaints, setComplaints] = useState(() => loadLocalComplaints())
  const [area, setArea] = useState('')
  const [category, setCategory] = useState(categories[0])
  const [responsible, setResponsible] = useState('')
  const [reporter, setReporter] = useState('')
  const [details, setDetails] = useState('')
  const [rating, setRating] = useState(null)
  const [photo, setPhoto] = useState(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [backendConnected, setBackendConnected] = useState(false)

  useEffect(() => {
    let active = true
    async function loadComplaints() {
      try {
        const health = await api.health()
        if (!health.supabase) throw new Error('Backend Supabase is not configured')
        const backendComplaints = await api.complaints()
        if (!active) return
        setBackendConnected(true)
        setComplaints(backendComplaints)
        saveLocalComplaints(backendComplaints)
      } catch {
        if (active) setBackendConnected(false)
      }
    }
    loadComplaints()
    return () => {
      active = false
    }
  }, [])

  const unresolvedCount = complaints.filter((item) => item.status !== 'resolved').length
  const averageRating = complaints.length
    ? (
        complaints.reduce((sum, item) => sum + (Number(item.rating) || 0), 0) / complaints.length
      ).toFixed(1)
    : '—'

  const teamRatings = useMemo(() => {
    const ratings = new Map()
    complaints.forEach((complaint) => {
      const team = complaint.responsible?.trim()
      if (!team || !Number.isFinite(Number(complaint.rating))) return
      const record = ratings.get(team) || { total: 0, count: 0 }
      record.total += Number(complaint.rating)
      record.count += 1
      ratings.set(team, record)
    })
    return [...ratings.entries()]
      .map(([name, value]) => ({ name, average: value.total / value.count, count: value.count }))
      .sort((a, b) => a.average - b.average)
  }, [complaints])

  const visibleComplaints = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return complaints.filter((item) => {
      const statusMatches = filter === 'all' || item.status === filter
      const text = [item.category, item.area, item.responsible, item.details].filter(Boolean).join(' ').toLowerCase()
      return statusMatches && (!normalizedQuery || text.includes(normalizedQuery))
    })
  }, [complaints, filter, query])

  async function submitComplaint(event) {
    event.preventDefault()
    const form = event.currentTarget
    setError('')
    setSuccess('')
    if (!area.trim() || !responsible.trim() || !details.trim() || rating === null) {
      setError('Please add the area, responsible team/person, complaint details, and a rating.')
      return
    }

    setSubmitting(true)
    try {
      let evidenceImage = ''
      if (photo) {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(photo.type)) {
          throw new Error('Please attach a JPG, PNG, or WEBP image.')
        }
        if (photo.size > 10 * 1024 * 1024) throw new Error('Evidence photo must be smaller than 10 MB.')
        evidenceImage = await resizeImage(photo, 800, 0.68)
      }

      const complaint = {
        id: crypto.randomUUID(),
        area: area.trim(),
        category,
        responsible: responsible.trim(),
        reporter: reporter.trim() || 'Anonymous neighbor',
        details: details.trim(),
        rating,
        image_url: evidenceImage,
        status: 'open',
        created_at: new Date().toISOString(),
      }
      let savedComplaint = complaint
      if (backendConnected) {
        savedComplaint = await api.createComplaint({
          ...complaint,
          image_url: evidenceImage,
        })
      }
      const next = [savedComplaint, ...loadLocalComplaints()]
      saveLocalComplaints(next)
      setComplaints(next)
      setArea('')
      setCategory(categories[0])
      setResponsible('')
      setReporter('')
      setDetails('')
      setRating(null)
      setPhoto(null)
      form.reset()
      setSuccess(
        backendConnected
          ? `Complaint ${savedComplaint.id.slice(0, 8)} submitted.`
          : `Complaint ${complaint.id.slice(0, 8)} saved in this browser's demo mode.`,
      )
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Could not submit the complaint.')
    } finally {
      setSubmitting(false)
    }
  }

  async function updateStatus(id, status) {
    try {
      let updated = null
      if (backendConnected) updated = await api.updateComplaintStatus(id, status)
      const next = complaints.map((item) => (
        item.id === id ? (updated || { ...item, status }) : item
      ))
      saveLocalComplaints(next)
      setComplaints(next)
      setError('')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Could not update this complaint.')
    }
  }

  return (
    <section className="min-h-[75vh] py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7">
          <p className="section-kicker">Community accountability</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-forest sm:text-5xl">Complaint & rating desk</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Report an unresolved cleanup or service issue, name the responsible team, and share your rating.
          </p>
        </div>

        <div className="mb-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-forest p-4 text-white">
            <p className="text-xs text-white/65">Complaints filed</p>
            <p className="mt-1 text-3xl font-semibold">{complaints.length}</p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-xs text-amber-900/70">Open complaints</p>
            <p className="mt-1 text-3xl font-semibold text-amber-950">{unresolvedCount}</p>
          </div>
          <div className="rounded-2xl border border-forest/10 bg-white p-4">
            <p className="text-xs text-slate-500">Average service rating</p>
            <p className="mt-1 flex items-center gap-2 text-3xl font-semibold text-forest">
              {averageRating} {complaints.length > 0 && <Star className="fill-amber text-amber" size={20} />}
            </p>
          </div>
        </div>

        <div className="mb-5 flex gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm leading-6 text-sky-950">
          <ShieldCheck className="mt-0.5 shrink-0 text-sky-700" size={19} />
          <p><strong>Privacy & visibility:</strong> this demo saves complaints only in this browser. They are not sent to a city department or shared with other users. Keep reports factual and do not include phone numbers or private details.</p>
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[0.85fr_1.15fr]">
          <form className="rounded-3xl border border-forest/10 bg-white p-5 shadow-soft sm:p-7" onSubmit={submitComplaint}>
            <div>
              <label className="field-label" htmlFor="complaint-area">Area / neighborhood</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 text-leaf" size={16} />
                <input
                  className="field-input pl-9"
                  id="complaint-area"
                  maxLength={120}
                  onChange={(event) => setArea(event.target.value)}
                  placeholder="e.g. North Nazimabad"
                  required
                  value={area}
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="field-label" htmlFor="complaint-category">Complaint type</label>
              <select className="field-input" id="complaint-category" onChange={(event) => setCategory(event.target.value)} value={category}>
                {categories.map((item) => <option key={item}>{item}</option>)}
              </select>
            </div>

            <div className="mt-4">
              <label className="field-label" htmlFor="complaint-responsible">Responsible team or volunteer</label>
              <input
                className="field-input"
                id="complaint-responsible"
                maxLength={100}
                onChange={(event) => setResponsible(event.target.value)}
                placeholder="Name the cleanup team, service, or volunteer"
                required
                value={responsible}
              />
            </div>

            <div className="mt-4">
              <label className="field-label" htmlFor="complaint-reporter">Your name <span className="font-normal text-slate-400">(optional)</span></label>
              <input
                className="field-input"
                id="complaint-reporter"
                maxLength={80}
                onChange={(event) => setReporter(event.target.value)}
                placeholder="Leave blank to submit anonymously"
                value={reporter}
              />
            </div>

            <div className="mt-4">
              <label className="field-label" htmlFor="complaint-details">What happened?</label>
              <textarea
                className="field-input min-h-28 resize-y"
                id="complaint-details"
                maxLength={1200}
                onChange={(event) => setDetails(event.target.value)}
                placeholder="What work was expected, when, and what remains unresolved?"
                required
                value={details}
              />
            </div>

            <fieldset className="mt-4">
              <legend className="field-label">Rate this service <span className="font-normal text-slate-400">(required)</span></legend>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    aria-label={`${value} star${value > 1 ? 's' : ''}`}
                    aria-pressed={rating === value}
                    className={`grid h-10 w-10 place-items-center rounded-xl border transition ${rating === value ? 'border-amber bg-amber-50' : 'border-forest/10 bg-[#f8faf6] hover:border-amber'}`}
                    key={value}
                    onClick={() => setRating(value)}
                    type="button"
                  >
                    <Star className={value <= (rating || 0) ? 'fill-amber text-amber' : 'text-slate-300'} size={19} />
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-slate-500">{rating ? `${rating} of 5` : 'Choose 1 (poor) to 5 (excellent)'}</p>
            </fieldset>

            <div className="mt-4">
              <label className="field-label" htmlFor="complaint-photo">Evidence photo <span className="font-normal text-slate-400">(optional, max 10 MB)</span></label>
              <input
                accept="image/jpeg,image/png,image/webp"
                className="field-input"
                id="complaint-photo"
                onChange={(event) => setPhoto(event.target.files?.[0] || null)}
                type="file"
              />
            </div>

            {error && <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-700" role="alert">{error}</p>}
            {success && <p className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800" role="status"><CheckCircle2 className="shrink-0" size={17} /> {success}</p>}

            <button className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-5 py-3 text-sm font-bold text-white hover:bg-leaf disabled:opacity-60" disabled={submitting} type="submit">
              {submitting ? <LoaderCircle className="animate-spin" size={17} /> : <Send size={17} />}
              {submitting ? 'Submitting…' : 'Submit complaint'}
            </button>
          </form>

          <div>
            <div className="mb-4 rounded-3xl border border-forest/10 bg-white p-5">
              <div className="mb-3 flex items-center gap-2">
                <UserRound className="text-leaf" size={17} />
                <h2 className="font-bold text-forest">Service ratings by team</h2>
              </div>
              {teamRatings.length ? (
                <div className="space-y-3">
                  {teamRatings.slice(0, 4).map((team) => (
                    <div className="flex items-center justify-between gap-3" key={team.name}>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-forest">{team.name}</p>
                        <p className="text-xs text-slate-500">{team.count} {team.count === 1 ? 'rating' : 'ratings'}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-sm font-bold text-amber-900">
                        {team.average.toFixed(1)} <Star className="fill-amber text-amber" size={13} />
                      </span>
                    </div>
                  ))}
                </div>
              ) : <p className="text-sm text-slate-500">Team averages appear after the first rating.</p>}
            </div>

            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-forest">Complaint register</h2>
              <span className="text-xs text-slate-500">{visibleComplaints.length} shown</span>
            </div>
            <label className="mb-3 flex items-center gap-2 rounded-xl border border-forest/10 bg-white px-3 py-2.5">
              <Search className="text-slate-400" size={16} />
              <input
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search area, team, or issue"
                value={query}
              />
            </label>
            <div className="mb-3 flex gap-2">
              {[['all', 'All'], ['open', 'Open'], ['resolved', 'Resolved']].map(([value, label]) => (
                <button
                  aria-pressed={filter === value}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${filter === value ? 'bg-forest text-white' : 'border border-forest/10 bg-white text-slate-600'}`}
                  key={value}
                  onClick={() => setFilter(value)}
                  type="button"
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="max-h-[700px] space-y-3 overflow-y-auto pr-1">
              {visibleComplaints.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-forest/15 bg-white px-5 py-12 text-center">
                  <AlertTriangle className="mx-auto mb-3 text-amber" size={26} />
                  <p className="font-semibold text-forest">{complaints.length ? 'No matching complaints' : 'No complaints filed yet'}</p>
                  <p className="mt-1 text-sm text-slate-500">Use the form to document an unresolved local service issue.</p>
                </div>
              ) : visibleComplaints.map((complaint) => (
                <article className="overflow-hidden rounded-2xl border border-forest/10 bg-white" key={complaint.id}>
                  {complaint.image_url && <img alt="Complaint evidence" className="h-36 w-full object-cover" loading="lazy" src={complaint.image_url} />}
                  <div className="p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-forest">{complaint.category}</p>
                        <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500"><MapPin size={12} /> {complaint.area}</p>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${complaint.status === 'resolved' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                        {complaint.status === 'resolved' ? 'Resolved' : 'Open'}
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-semibold text-leaf">Responsible: {complaint.responsible || 'Not specified'}</p>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{complaint.details}</p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-forest/5 pt-3">
                      <div>
                        <span className="flex gap-0.5" aria-label={`Rating ${complaint.rating || 0} out of 5`}>
                          {[1, 2, 3, 4, 5].map((value) => (
                            <Star className={value <= (Number(complaint.rating) || 0) ? 'fill-amber text-amber' : 'text-slate-200'} key={value} size={14} />
                          ))}
                        </span>
                        <p className="mt-1 text-[10px] text-slate-400">{complaint.reporter || 'Anonymous neighbor'} · {dateLabel(complaint.created_at)}</p>
                      </div>
                      {complaint.status !== 'resolved' && (
                        <button
                          className="rounded-full border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-50"
                          onClick={() => updateStatus(complaint.id, 'resolved')}
                          type="button"
                        >
                          Mark resolved
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
