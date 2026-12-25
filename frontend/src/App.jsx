import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ArrowDown, Leaf, LoaderCircle, MapPin } from 'lucide-react'
import Navbar from './components/Navbar.jsx'
import HeatBanner from './components/HeatBanner.jsx'
import ReportForm from './components/ReportForm.jsx'
import ReportList from './components/ReportList.jsx'
import CommunityPulse from './components/CommunityPulse.jsx'
import ComplaintPage from './components/ComplaintPage.jsx'
import InstructionsPage from './components/InstructionsPage.jsx'
import AuthPage from './components/AuthPage.jsx'
import BudgetPage from './components/BudgetPage.jsx'
import GuideBot from './components/GuideBot.jsx'
import { loadLocalReports, saveLocalReports } from './localStorage.js'
import { api } from './api.js'

const KarachiMap = lazy(() => import('./components/KarachiMap.jsx'))

const coolingPoints = [
  { id: 'cp-water-naya', name: 'Naya Nazimabad Community Water Stop', type: 'water', latitude: 24.9648, longitude: 67.0520, address: 'Naya Nazimabad, Karachi' },
  { id: 'cp-shade-naya', name: 'Naya Nazimabad Park Shade', type: 'shade', latitude: 24.9670, longitude: 67.0491, address: 'Community park, Naya Nazimabad' },
  { id: 'cp-water-north', name: 'North Nazimabad Water Point', type: 'water', latitude: 24.9360, longitude: 67.0450, address: 'North Nazimabad, Karachi' },
  { id: 'cp-shade-hyderi', name: 'Hyderi Market Shaded Rest', type: 'shade', latitude: 24.9430, longitude: 67.0390, address: 'Hyderi, North Nazimabad' },
  { id: 'cp-water-fba', name: 'Federal B Area Water Stop', type: 'water', latitude: 24.9168, longitude: 67.0655, address: 'Federal B Area, Karachi' },
  { id: 'cp-shade-central', name: 'Karachi Central Park Shade', type: 'shade', latitude: 24.8925, longitude: 67.0630, address: 'Karachi Central, Karachi' },
]

function PageHeading({ kicker, title, text }) {
  return (
    <div className="mb-7">
      <p className="section-kicker">{kicker}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-forest sm:text-5xl">{title}</h1>
      {text && <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">{text}</p>}
    </div>
  )
}

function MapPanel({ reports, points = coolingPoints }) {
  return (
    <div className="min-h-[380px] overflow-hidden rounded-3xl border border-forest/10 bg-white p-2 shadow-soft sm:min-h-[520px]">
      <Suspense
        fallback={
          <div className="grid h-full min-h-[370px] place-items-center text-sm text-slate-500 sm:min-h-[504px]">
            <LoaderCircle className="animate-spin text-leaf" size={18} />
          </div>
        }
      >
        <KarachiMap reports={reports} coolingPoints={points} />
      </Suspense>
    </div>
  )
}

function HomePage({ reports }) {
  return (
    <>
      <section className="relative overflow-hidden bg-forest text-white">
        <div className="hero-grid absolute inset-0 opacity-30" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-lime">
              <span className="h-2 w-2 rounded-full bg-lime" />
              A cleaner, cooler Karachi
            </span>
            <h1 className="mt-6 max-w-2xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">
              Small actions.<br /><span className="text-lime">Big neighborhood</span> change.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/70 sm:text-lg">
              Spot a waste pile, bring neighbors together, and make room for a cleaner, cooler city.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="inline-flex items-center gap-2 rounded-full bg-lime px-5 py-3 text-sm font-bold text-forest transition hover:bg-white" to="/report">
                Report a pile <ArrowDown size={16} />
              </Link>
              <Link className="rounded-full border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10" to="/board">
                Join a cleanup
              </Link>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-lg">
            <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-white/10 p-3 shadow-2xl backdrop-blur">
              <div className="hero-photo flex min-h-[300px] items-end rounded-[1.5rem] p-6 sm:min-h-[380px]">
                <div className="max-w-xs rounded-2xl border border-white/25 bg-forest/75 p-4 backdrop-blur-md">
                  <div className="flex items-center gap-2 text-lime"><MapPin size={16} /><span className="text-xs font-bold uppercase tracking-wider">Your block, your impact</span></div>
                  <p className="mt-2 text-xl font-semibold">Clean streets start with one report.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <CommunityPulse reports={reports} />
    </>
  )
}

function ReportPage({ onReportCreated }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <PageHeading kicker="See it. Share it. Solve it." title="Report a garbage pile" text="Add a photo and location so nearby volunteers can find the spot and plan a cleanup." />
      <ReportForm onReportCreated={onReportCreated} />
    </section>
  )
}

function BoardPage({ reports, onClaim, onDone, points }) {
  return (
    <section className="min-h-[75vh] border-y border-forest/5 bg-white/55 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <PageHeading kicker="Neighbors in action" title="Volunteer clean-up board" text="Find a nearby report, claim a cleanup, and keep everyone in the loop." />
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            {reports.length ? (
              <ReportList reports={reports} onClaim={onClaim} onDone={onDone} />
            ) : (
              <div className="rounded-2xl border border-dashed border-forest/15 bg-white px-6 py-10 text-center">
                <Leaf className="mx-auto mb-3 text-leaf" size={26} />
                <h2 className="font-semibold text-forest">The board is clear—for now.</h2>
              </div>
            )}
          </div>
          <MapPanel reports={reports} points={points} />
        </div>
      </div>
    </section>
  )
}

function CoolingPage({ reports, points }) {
  return (
    <section className="min-h-[75vh] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <PageHeading kicker="Look after each other" title="Water and shade points" text="Find cool places around Karachi and plan a safer route during heat." />
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <MapPanel reports={reports} points={points} />
          <div className="grid content-start gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {points.map((point) => (
              <article className="rounded-2xl border border-forest/10 bg-white p-5" key={point.id}>
                <span className="text-2xl">{point.type === 'water' ? '💧' : '⛱'}</span>
                <h2 className="mt-3 font-bold text-forest">{point.name}</h2>
                <p className="mt-1 text-sm text-slate-500">{point.address}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const [reports, setReports] = useState(() => loadLocalReports())
  const [coolingPointsLoaded, setCoolingPointsLoaded] = useState(coolingPoints)
  const [backendStatus, setBackendStatus] = useState('checking')
  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  useEffect(() => {
    let active = true
    async function loadBackendData() {
      try {
        const health = await api.health()
        if (!health.supabase) {
          if (active) setBackendStatus('offline')
          return
        }
        const [backendReports, backendCoolingPoints] = await Promise.all([
          api.reports(),
          api.coolingPoints(),
        ])
        if (!active) return
        setBackendStatus('connected')
        setReports(backendReports)
        setCoolingPointsLoaded(backendCoolingPoints)
        saveLocalReports(backendReports)
      } catch (error) {
        if (active) setBackendStatus('offline')
      }
    }
    loadBackendData()
    return () => {
      active = false
    }
  }, [])

  const addReport = useCallback((report) => {
    setReports((current) => {
      const next = [report, ...current]
      saveLocalReports(next)
      return next
    })
  }, [])

  const changeReportStatus = useCallback(async (id, status, volunteerName) => {
    if (backendStatus === 'connected') {
      const updated = await api.updateReportStatus(id, status, volunteerName)
      setReports((current) => {
        const next = current.map((report) => (report.id === id ? updated : report))
        saveLocalReports(next)
        return next
      })
      return
    }
    setReports((current) => {
      const next = current.map((report) => (
        report.id === id
          ? { ...report, status, claimed_by: status === 'claimed' ? volunteerName : report.claimed_by }
          : report
      ))
      saveLocalReports(next)
      return next
    })
  }, [])

  return (
    <div className="min-h-screen bg-sand text-ink">
      <Navbar />
      <main>
        <HeatBanner />
        <Routes>
          <Route path="/" element={<HomePage reports={reports} />} />
          <Route path="/report" element={<ReportPage onReportCreated={addReport} />} />
          <Route path="/board" element={<BoardPage reports={reports} points={coolingPointsLoaded} onClaim={(id, name) => changeReportStatus(id, 'claimed', name)} onDone={(id) => changeReportStatus(id, 'cleaned')} />} />
          <Route path="/cooling" element={<CoolingPage reports={reports} points={coolingPointsLoaded} />} />
          <Route path="/impact" element={<div className="min-h-[75vh]"><CommunityPulse reports={reports} /></div>} />
          <Route path="/budget" element={<BudgetPage />} />
          <Route path="/complaints" element={<ComplaintPage />} />
          <Route path="/instructions" element={<InstructionsPage />} />
          <Route path="/login" element={<AuthPage initialMode="login" />} />
          <Route path="/signup" element={<AuthPage initialMode="signup" />} />
          <Route path="*" element={<Navigate replace to="/" />} />
        </Routes>
      </main>
      <footer className="bg-forest px-4 py-8 text-center text-sm text-white/60">
        <p><span className="font-semibold text-white">Saaf Karachi</span> · Clean and Cool, one neighborhood at a time.</p>
      </footer>
      <GuideBot />
    </div>
  )
}
