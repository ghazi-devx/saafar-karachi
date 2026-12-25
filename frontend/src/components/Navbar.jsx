import { Leaf, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { loadSavedAuth } from './AuthPage.jsx'
import InstallAppButton from './InstallAppButton.jsx'

const links = [
  { label: 'Home', href: '/' },
  { label: 'Report', href: '/report' },
  { label: 'Cleanup board', href: '/board' },
  { label: 'Cooling points', href: '/cooling' },
  { label: 'Impact', href: '/impact' },
  { label: 'Budget', href: '/budget' },
  { label: 'Complaints', href: '/complaints' },
  { label: 'Instructions', href: '/instructions' },
]

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [auth, setAuth] = useState(() => loadSavedAuth())

  useEffect(() => {
    const refreshAuth = () => setAuth(loadSavedAuth())
    window.addEventListener('saaf-auth-change', refreshAuth)
    window.addEventListener('storage', refreshAuth)
    return () => {
      window.removeEventListener('saaf-auth-change', refreshAuth)
      window.removeEventListener('storage', refreshAuth)
    }
  }, [])

  function logout() {
    window.localStorage.removeItem('saaf-karachi-auth')
    window.dispatchEvent(new Event('saaf-auth-change'))
  }

  return (
    <header className="relative z-[1000] bg-forest text-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <NavLink className="flex items-center gap-2.5" to="/" onClick={() => setMenuOpen(false)}>
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-lime text-forest"><Leaf size={19} fill="currentColor" /></span>
          <span className="leading-tight">
            <span className="block text-sm font-bold tracking-wide">Saaf Karachi</span>
            <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-white/55">Clean and Cool</span>
          </span>
        </NavLink>
        <div className="hidden items-center gap-8 xl:flex">
          {links.map((link) => (
            <NavLink
              className={({ isActive }) => `text-sm font-medium transition hover:text-lime ${isActive ? 'text-lime' : 'text-white/70'}`}
              end={link.href === '/'}
              to={link.href}
              key={link.href}
            >
              {link.label}
            </NavLink>
          ))}
          <InstallAppButton />
          {auth ? (
            <button className="flex items-center gap-2 rounded-full border border-white/15 px-3 py-2 text-xs font-bold text-white" onClick={logout} type="button">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-lime text-forest">{auth.user?.name?.charAt(0)?.toUpperCase() || 'U'}</span>
              Log out
            </button>
          ) : (
            <NavLink className="rounded-full bg-lime px-4 py-2.5 text-sm font-bold text-forest transition hover:bg-white" to="/signup">
              Sign up
            </NavLink>
          )}
        </div>
        <button
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="grid h-10 w-10 place-items-center rounded-full border border-white/15 xl:hidden"
          onClick={() => setMenuOpen((open) => !open)}
          type="button"
        >
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </nav>
      {menuOpen && (
        <div className="absolute left-0 right-0 top-full max-h-[calc(100vh-5rem)] overflow-y-auto border-t border-white/10 bg-forest px-4 pb-4 shadow-xl xl:hidden">
          {links.map((link) => (
            <NavLink
              className="block border-b border-white/10 py-3 text-sm text-white/80"
              to={link.href}
              key={link.href}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
          <div className="mt-4">
            <InstallAppButton compact />
          </div>
          {auth ? (
            <button className="mt-4 inline-flex rounded-full bg-lime px-4 py-2.5 text-sm font-bold text-forest" onClick={() => { logout(); setMenuOpen(false) }} type="button">Log out</button>
          ) : (
            <NavLink className="mt-4 inline-flex rounded-full bg-lime px-4 py-2.5 text-sm font-bold text-forest" to="/signup" onClick={() => setMenuOpen(false)}>
              Sign up
            </NavLink>
          )}
        </div>
      )}
    </header>
  )
}
