import { useEffect, useState } from 'react'
import { CloudSun, Info, LoaderCircle, ShieldCheck } from 'lucide-react'

const KARACHI_LAT = 24.8607
const KARACHI_LON = 67.0011
const FALLBACK_C = 39

export default function HeatBanner() {
  const [temperature, setTemperature] = useState(null)
  const [offline, setOffline] = useState(false)

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 8000)

    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${KARACHI_LAT}&longitude=${KARACHI_LON}&current=temperature_2m&timezone=Asia%2FKarachi`,
      { signal: controller.signal },
    )
      .then((response) => {
        if (!response.ok) throw new Error(`Weather service returned ${response.status}`)
        return response.json()
      })
      .then((data) => {
        const value = data?.current?.temperature_2m
        if (!Number.isFinite(value)) throw new Error('Weather response did not include a temperature')
        if (active) {
          setTemperature(Math.round(value))
          setOffline(false)
        }
      })
      .catch(() => {
        if (active) {
          setTemperature(FALLBACK_C)
          setOffline(true)
        }
      })
      .finally(() => window.clearTimeout(timeout))

    return () => {
      active = false
      controller.abort()
      window.clearTimeout(timeout)
    }
  }, [])

  return (
    <section aria-label="Karachi heat safety alert" className="bg-[#fff4d8]">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber/30 text-amber-900">
            <CloudSun size={19} />
          </span>
          <div>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-bold text-[#5c3900]">
              Karachi heat watch
              <span className="rounded-full bg-amber px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#533500]">Stay cool</span>
            </p>
            <p className="mt-0.5 text-xs leading-5 text-[#76591e]">
              Drink water, rest in the shade, and check on older neighbors and children.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 pl-12 text-xs font-semibold text-[#72551a] md:pl-0">
          <ShieldCheck size={15} />
          {temperature === null ? (
            <span className="inline-flex items-center gap-1.5"><LoaderCircle className="animate-spin" size={13} /> Checking local weather…</span>
          ) : (
            <span>{temperature}°C {offline ? '· Offline estimate' : '· Live temperature'}</span>
          )}
          {offline && <Info aria-label="Weather fallback is in use" size={13} />}
        </div>
      </div>
    </section>
  )
}
