import { Award, Leaf, Navigation, PackageCheck, Route, Users } from 'lucide-react'

function titleCase(value) {
  return value.replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export default function CommunityPulse({ reports }) {
  const cleaned = reports.filter((report) => report.status === 'cleaned')
  const active = reports.filter((report) => report.status !== 'cleaned')
  const estimatedKg = cleaned.length * 18 + active.length * 7
  const bags = cleaned.length * 3 + active.length

  const areaGroups = reports.reduce((groups, report) => {
    const area = report.area_name?.trim() || 'Karachi'
    const current = groups.get(area) || []
    current.push(report)
    groups.set(area, current)
    return groups
  }, new Map())

  const missions = [...areaGroups.entries()]
    .map(([area, areaReports]) => ({
      area,
      reports: areaReports,
      openCount: areaReports.filter((report) => report.status === 'open').length,
      cleanedCount: areaReports.filter((report) => report.status === 'cleaned').length,
    }))
    .sort((a, b) => b.openCount - a.openCount || b.reports.length - a.reports.length)
    .slice(0, 3)

  const leaders = reports.reduce((scores, report) => {
    if (!report.claimed_by) return scores
    const name = report.claimed_by.trim()
    scores.set(name, (scores.get(name) || 0) + (report.status === 'cleaned' ? 3 : 1))
    return scores
  }, new Map())
  const leaderboard = [...leaders.entries()]
    .map(([name, points]) => ({ name, points }))
    .sort((a, b) => b.points - a.points)
    .slice(0, 3)

  const routeReports = active
    .filter((report) => Number.isFinite(Number(report.latitude)) && Number.isFinite(Number(report.longitude)))
    .slice(0, 8)
  const routeUrl = routeReports.length
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${routeReports[0].latitude},${routeReports[0].longitude}`)}&waypoints=${encodeURIComponent(
        routeReports.slice(1).map((report) => `${report.latitude},${report.longitude}`).join('|'),
      )}&travelmode=driving`
    : ''

  return (
    <section className="bg-[#eef3e8] py-12 sm:py-16" id="impact">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="section-kicker">Community intelligence</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-forest sm:text-4xl">Karachi action pulse</h2>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-leaf shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Live local activity
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-forest p-5 text-white">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-lime text-forest"><PackageCheck size={18} /></span>
            <p className="mt-5 text-3xl font-semibold">{cleaned.length}</p>
            <p className="mt-1 text-xs text-white/65">Verified cleanups</p>
          </div>
          <div className="rounded-2xl border border-forest/10 bg-white p-5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#e7f3e9] text-leaf"><Leaf size={18} /></span>
            <p className="mt-5 text-3xl font-semibold text-forest">{estimatedKg} kg</p>
            <p className="mt-1 text-xs text-slate-500">Estimated waste handled</p>
          </div>
          <div className="rounded-2xl border border-forest/10 bg-white p-5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-100 text-amber-800"><Users size={18} /></span>
            <p className="mt-5 text-3xl font-semibold text-forest">{leaderboard.length || '—'}</p>
            <p className="mt-1 text-xs text-slate-500">Active volunteer names</p>
          </div>
          <div className="rounded-2xl border border-forest/10 bg-white p-5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-sky-100 text-sky-700"><Route size={18} /></span>
            <p className="mt-5 text-3xl font-semibold text-forest">{bags}</p>
            <p className="mt-1 text-xs text-slate-500">Estimated bags collected</p>
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl border border-forest/10 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-leaf">Cleanup missions</p>
                <h3 className="mt-1 text-xl font-semibold text-forest">Group reports by neighborhood</h3>
              </div>
              {routeUrl ? (
                <a
                  className="inline-flex shrink-0 items-center gap-2 rounded-full bg-forest px-3.5 py-2.5 text-xs font-bold text-white hover:bg-leaf"
                  href={routeUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  <Navigation size={14} /> Smart route
                </a>
              ) : null}
            </div>
            <div className="mt-5 grid gap-2 sm:grid-cols-3">
              {missions.map((mission, index) => (
                <div className="rounded-2xl bg-[#f5f7f1] p-4" key={mission.area}>
                  <div className="flex items-center justify-between">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-xs font-bold text-leaf">{index + 1}</span>
                    {mission.openCount > 0 && <span className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-900">{mission.openCount} open</span>}
                  </div>
                  <p className="mt-3 text-sm font-bold text-forest">{titleCase(mission.area)}</p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {mission.reports.length} reports · {mission.cleanedCount} completed
                  </p>
                </div>
              ))}
              {missions.length === 0 && (
                <p className="col-span-3 rounded-2xl bg-[#f5f7f1] px-4 py-6 text-center text-sm text-slate-500">
                  Missions will appear as reports arrive.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-3xl bg-forest p-5 text-white sm:p-6">
            <div className="flex items-center gap-2 text-lime">
              <Award size={17} />
              <p className="text-xs font-bold uppercase tracking-[0.14em]">Area leaderboard</p>
            </div>
            <div className="mt-5 space-y-3">
              {leaderboard.map((leader, index) => (
                <div className="flex items-center gap-3" key={leader.name}>
                  <span className={`grid h-9 w-9 place-items-center rounded-full text-xs font-bold ${index === 0 ? 'bg-lime text-forest' : 'bg-white/10 text-white'}`}>
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{leader.name}</p>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-lime" style={{ width: `${Math.min(100, 35 + leader.points * 18)}%` }} />
                    </div>
                  </div>
                  <span className="text-xs font-bold text-lime">{leader.points} pts</span>
                </div>
              ))}
              {leaderboard.length === 0 && (
                <p className="rounded-2xl bg-white/5 px-4 py-5 text-center text-xs text-white/60">
                  Claim a cleanup to enter the leaderboard.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
