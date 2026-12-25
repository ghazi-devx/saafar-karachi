import { useEffect, useState } from 'react'
import { Download, ExternalLink, X } from 'lucide-react'

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
}

export default function InstallAppButton({ compact = false }) {
  const [installPrompt, setInstallPrompt] = useState(null)
  const [standalone, setStandalone] = useState(isStandalone)
  const [showHelp, setShowHelp] = useState(false)

  useEffect(() => {
    const onBeforeInstall = (event) => {
      event.preventDefault()
      setInstallPrompt(event)
    }
    const onInstalled = () => {
      setStandalone(true)
      setInstallPrompt(null)
      setShowHelp(false)
    }
    const onDisplayChange = () => setStandalone(isStandalone())

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    const displayMode = window.matchMedia('(display-mode: standalone)')
    displayMode.addEventListener?.('change', onDisplayChange)

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
      displayMode.removeEventListener?.('change', onDisplayChange)
    }
  }, [])

  async function installApp() {
    if (!installPrompt) {
      setShowHelp(true)
      return
    }
    await installPrompt.prompt()
    await installPrompt.userChoice
    setInstallPrompt(null)
  }

  if (standalone) return null

  return (
    <div className="relative">
      <button
        className={`inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-3 py-2 text-xs font-bold text-white transition hover:border-lime hover:text-lime ${compact ? 'w-full' : ''}`}
        onClick={installApp}
        type="button"
      >
        <Download size={15} />
        Install app
      </button>
      {showHelp && (
        <div className={`absolute z-[1200] mt-2 w-72 rounded-2xl border border-forest/10 bg-white p-4 text-left text-ink shadow-xl ${compact ? 'left-0' : 'right-0'}`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-forest">Install Saaf Karachi</p>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                Browser menu kholen aur <strong>Install app</strong> ya <strong>Add to Home Screen</strong> choose karein.
                Install ke liye HTTPS ya localhost connection zaroori hai.
              </p>
              <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-slate-400"><ExternalLink size={11} /> Chrome/Edge: menu · Safari: Share</p>
            </div>
            <button aria-label="Close install help" className="rounded-full p-1 text-slate-400 hover:bg-slate-100" onClick={() => setShowHelp(false)} type="button">
              <X size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
