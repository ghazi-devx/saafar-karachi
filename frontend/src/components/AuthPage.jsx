import { useState } from 'react'
import { CheckCircle2, KeyRound, LoaderCircle, LogIn, ShieldCheck, UserPlus } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api.js'

export const AUTH_STORAGE_KEY = 'saaf-karachi-auth'
export const DEMO_ACCOUNTS_STORAGE_KEY = 'saaf-karachi-demo-accounts'

export function loadSavedAuth() {
  try {
    return JSON.parse(window.localStorage.getItem(AUTH_STORAGE_KEY) || 'null')
  } catch {
    return null
  }
}

function validateNameEmailPassword(name, email, password, mode) {
  if (mode === 'signup' && (!name.trim() || name.trim().length < 2)) {
    return 'Enter a name with at least 2 characters.'
  }
  if (!email.trim()) return 'Email address is required.'
  if (!/^[^\s@]+@[^\s@]+\.com$/i.test(email.trim())) {
    return 'Email must contain @ and end with .com.'
  }
  if (typeof password !== 'string' || password.length !== 9) {
    return 'Password must be exactly 9 characters.'
  }
  return ''
}

async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

function loadDemoAccounts() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(DEMO_ACCOUNTS_STORAGE_KEY) || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export default function AuthPage({ initialMode = 'signup' }) {
  const navigate = useNavigate()
  const [mode, setMode] = useState(initialMode)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    const validationError = validateNameEmailPassword(name, email, password, mode)
    if (validationError) {
      setError(validationError)
      return
    }

    setLoading(true)
    try {
      let health = null
      try {
        health = await api.health()
      } catch {
        health = { auth: false }
      }

      if (!health.auth) {
        const normalizedEmail = email.trim().toLowerCase()
        const passwordHash = await hashPassword(password)
        const accounts = loadDemoAccounts()

        if (mode === 'signup') {
          if (accounts.some((account) => account.email === normalizedEmail)) {
            throw new Error('This email already has a demo account on this browser.')
          }
          const account = {
            id: `demo-${crypto.randomUUID()}`,
            name: name.trim(),
            email: normalizedEmail,
            passwordHash,
            mode: 'demo',
          }
          const nextAccounts = [account, ...accounts]
          window.localStorage.setItem(DEMO_ACCOUNTS_STORAGE_KEY, JSON.stringify(nextAccounts))
          const auth = {
            user: { id: account.id, name: account.name, email: account.email },
            session: null,
            demo: true,
          }
          window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth))
          window.dispatchEvent(new Event('saaf-auth-change'))
          setSuccess('Demo account created. Add Supabase keys to enable cloud accounts.')
          window.setTimeout(() => navigate('/'), 700)
          return
        }

        const account = accounts.find((item) => item.email === normalizedEmail)
        if (!account || account.passwordHash !== passwordHash) {
          throw new Error('Incorrect demo email or password.')
        }
        const auth = {
          user: { id: account.id, name: account.name, email: account.email },
          session: null,
          demo: true,
        }
        window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth))
        window.dispatchEvent(new Event('saaf-auth-change'))
        setSuccess(`Welcome, ${account.name}.`)
        window.setTimeout(() => navigate('/'), 500)
        return
      }

      const result = mode === 'signup'
        ? await api.signup(name, email, password)
        : await api.login(email, password)

      if (mode === 'signup' && result.confirmationRequired) {
        setSuccess('Account created. Check email to confirm it, then log in.')
        setPassword('')
        return
      }

      const auth = { user: result.user, session: result.session }
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth))
      window.dispatchEvent(new Event('saaf-auth-change'))
      setSuccess(`Welcome, ${result.user.name}.`)
      window.setTimeout(() => navigate('/'), 500)
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Could not complete authentication.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="relative min-h-[75vh] overflow-hidden bg-[#edf3e8] py-8 sm:py-14">
      <div className="auth-grid absolute inset-0 opacity-50" />
      <div className="relative mx-auto grid max-w-5xl gap-5 px-4 sm:px-6 lg:grid-cols-[0.88fr_1.12fr] lg:px-8">
        <div className="relative hidden overflow-hidden rounded-[2rem] bg-forest p-8 text-white lg:flex lg:min-h-[620px] lg:flex-col lg:justify-between">
          <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full border-[34px] border-lime/10" />
          <div className="absolute -bottom-14 -left-10 h-44 w-44 rounded-full bg-leaf/20 blur-2xl" />
          <div>
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-lime text-forest shadow-lg shadow-lime/10">
              {mode === 'signup' ? <UserPlus size={23} /> : <LogIn size={23} />}
            </span>
            <p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-lime">
              {mode === 'signup' ? 'Join the neighborhood network' : 'Continue your clean journey'}
            </p>
            <h1 className="mt-3 text-4xl font-semibold leading-[1.08]">
              {mode === 'signup' ? 'Clean streets start with one good step.' : 'Welcome back, Karachi.'}
            </h1>
            <p className="mt-5 max-w-sm leading-7 text-white/65">
              {mode === 'signup'
                ? 'Create an account to report waste, organize cleanups, and hold unresolved service issues accountable.'
                : 'Log in to claim cleanups, update reports, and track your neighborhood impact.'}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              ['1', 'Report'],
              ['2', 'Volunteer'],
              ['3', 'Improve'],
            ].map(([number, label]) => (
              <div className="rounded-xl border border-white/10 bg-white/5 p-3" key={number}>
                <p className="text-xs font-bold text-lime">{number}</p>
                <p className="mt-1 text-xs text-white/70">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] border border-forest/10 bg-white p-5 shadow-[0_24px_70px_rgba(18,56,46,0.12)] sm:p-8 lg:min-h-[620px]">
          <div className="mb-7">
            <div className="mb-5 flex items-center justify-between lg:hidden">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-lime text-forest">
                {mode === 'signup' ? <UserPlus size={20} /> : <LogIn size={20} />}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-leaf">Saaf Karachi</span>
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-leaf">{mode === 'signup' ? 'New member' : 'Member login'}</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-forest">{mode === 'signup' ? 'Create account' : 'Log in to your account'}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {mode === 'signup' ? 'Your name and email help personalize community activity.' : 'Enter the email and password you registered with.'}
            </p>
          </div>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <div>
                <label className="field-label" htmlFor="auth-name">Full name</label>
                <div className="relative">
                  <input
                    autoComplete="name"
                    className="field-input"
                    id="auth-name"
                    maxLength={80}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your name"
                    required
                    value={name}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="field-label" htmlFor="auth-email">Email address</label>
              <div className="relative">
                <input
                  autoCapitalize="none"
                  autoComplete="email"
                  className="field-input"
                  id="auth-email"
                  inputMode="email"
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@example.com"
                  required
                  type="email"
                  value={email}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="field-label" htmlFor="auth-password">Password</label>
                <span className={`text-[11px] ${password.length === 9 ? 'text-leaf' : 'text-slate-400'}`}>{password.length}/9</span>
              </div>
              <div className="relative">
                <input
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  className="field-input"
                  id="auth-password"
                  maxLength={9}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Exactly 9 characters"
                  required
                  type="password"
                  value={password}
                />
              </div>
              <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-500"><KeyRound size={12} /> Password must contain exactly 9 characters.</p>
            </div>

            {error && <p className="rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-700" role="alert">{error}</p>}
            {success && <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800" role="status"><CheckCircle2 size={17} /> {success}</p>}

            <button className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-5 py-3 text-sm font-bold text-white hover:bg-leaf disabled:opacity-60" disabled={loading} type="submit">
              {loading ? <LoaderCircle className="animate-spin" size={17} /> : mode === 'signup' ? <UserPlus size={17} /> : <LogIn size={17} />}
              {loading ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Log in'}
            </button>
          </form>
          <p className="mt-5 text-center text-sm text-slate-500">
            {mode === 'signup' ? 'Already have an account?' : 'New to Saaf Karachi?'}{' '}
            <Link className="font-bold text-leaf hover:text-forest" to={mode === 'signup' ? '/login' : '/signup'}>
              {mode === 'signup' ? 'Log in' : 'Create account'}
            </Link>
          </p>
        </div>
      </div>
    </section>
  )
}
