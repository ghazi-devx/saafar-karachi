import { useEffect, useState } from 'react'
import { Camera, CheckCircle2, LoaderCircle, LocateFixed, MapPin, UploadCloud } from 'lucide-react'
import GeminiHelper from './GeminiHelper.jsx'
import { loadLocalReports, resizeImage, saveLocalReports } from '../localStorage.js'
import { api } from '../api.js'

const MAX_IMAGE_BYTES = 10 * 1024 * 1024

export default function ReportForm({ onReportCreated }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [areaName, setAreaName] = useState('')
  const [coordinates, setCoordinates] = useState({ latitude: '', longitude: '' })
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [recyclableItems, setRecyclableItems] = useState('')
  const [locationMessage, setLocationMessage] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!imageFile) {
      setImagePreview('')
      return undefined
    }
    const previewUrl = URL.createObjectURL(imageFile)
    setImagePreview(previewUrl)
    return () => URL.revokeObjectURL(previewUrl)
  }, [imageFile])

  function chooseImage(event) {
    const file = event.target.files?.[0]
    setError('')
    setSuccess('')
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setImageFile(null)
      setError('Please select a JPG, PNG, or WEBP image.')
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setImageFile(null)
      setError('Choose a photo smaller than 10 MB.')
      return
    }
    setImageFile(file)
  }

  function detectLocation() {
    setLocationMessage('')
    if (!navigator.geolocation) {
      setLocationMessage('Location is unavailable in this browser. Enter your area below.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setCoordinates({
          latitude: coords.latitude.toFixed(6),
          longitude: coords.longitude.toFixed(6),
        })
        setLocationMessage('Location added. Add a neighborhood name so volunteers can recognize it.')
      },
      (geoError) => {
        const messages = {
          1: 'Location permission was denied. Enter your area below.',
          2: 'Your location could not be determined. Enter your area below.',
          3: 'Location lookup timed out. Enter your area below.',
        }
        setLocationMessage(messages[geoError.code] || 'Could not get your location. Enter your area below.')
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    )
  }

  async function submitReport(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    if (!imageFile) {
      setError('Add a photo of the garbage pile before submitting.')
      return
    }
    if (!title.trim() || !areaName.trim()) {
      setError('Add a short title and neighborhood or area name.')
      return
    }

    setSubmitting(true)
    let uploadedPath = ''
    try {
      uploadedPath = `${crypto.randomUUID()}-${imageFile.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`
      const imageUrl = await resizeImage(imageFile)
      const report = {
        id: uploadedPath,
        title: title.trim(),
        description: description.trim() || null,
        image_url: imageUrl,
        latitude: coordinates.latitude === '' ? null : Number(coordinates.latitude),
        longitude: coordinates.longitude === '' ? null : Number(coordinates.longitude),
        area_name: areaName.trim(),
        status: 'open',
        claimed_by: null,
        recyclable_items: recyclableItems.trim() || null,
        created_at: new Date().toISOString(),
      }
      let savedReport = report
      let savedToBackend = false
      try {
        const health = await api.health()
        if (health.supabase) {
          savedReport = await api.createReport({ ...report, image_url: report.image_url })
          savedToBackend = true
        }
      } catch (apiError) {
        console.warn('Using local report fallback:', apiError.message)
      }
      const nextReports = [savedReport, ...loadLocalReports().filter((item) => item.id !== savedReport.id)]
      saveLocalReports(nextReports)
      onReportCreated(savedReport)
      setTitle('')
      setDescription('')
      setAreaName('')
      setCoordinates({ latitude: '', longitude: '' })
      setImageFile(null)
      setRecyclableItems('')
      setLocationMessage('')
      setSuccess(
        savedToBackend
          ? 'Your report is live. Thanks for helping keep Karachi clean!'
          : 'Report saved on this device in demo mode. Connect Supabase to share it with other users.',
      )
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Could not submit the report. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="grid gap-5 rounded-3xl border border-forest/10 bg-white p-5 shadow-soft sm:p-7 lg:grid-cols-[0.85fr_1.15fr]" onSubmit={submitReport}>
      <div>
        <label
          className="group flex min-h-[230px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-forest/15 bg-[#f8faf6] text-center transition hover:border-leaf/50 hover:bg-[#f3f8f1] sm:min-h-[280px]"
          htmlFor="report-photo"
        >
          {imagePreview ? (
            <div className="relative h-full min-h-[230px] w-full sm:min-h-[280px]">
              <img alt="Selected garbage pile preview" className="absolute inset-0 h-full w-full object-cover" src={imagePreview} />
              <span className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-forest/90 px-3 py-2 text-xs font-semibold text-white">
                <Camera size={14} /> Change photo
              </span>
            </div>
          ) : (
            <>
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-leaf/10 text-leaf transition group-hover:scale-105">
                <UploadCloud size={25} />
              </span>
              <span className="mt-4 text-sm font-bold text-forest">Add a photo of the pile</span>
              <span className="mt-1 text-xs text-slate-500">JPG, PNG or WEBP · Max 10 MB</span>
              <span className="mt-4 rounded-full border border-forest/10 bg-white px-4 py-2 text-xs font-semibold text-forest">Choose photo</span>
            </>
          )}
          <input accept="image/jpeg,image/png,image/webp" className="sr-only" id="report-photo" onChange={chooseImage} type="file" />
        </label>
        <div className="mt-4">
          <GeminiHelper imageFile={imageFile} onResult={setRecyclableItems} />
          {recyclableItems && (
            <div className="mt-3 rounded-xl bg-[#f5faf5] p-3">
              <p className="mb-1 text-xs font-bold uppercase tracking-wide text-leaf">Recyclables spotted</p>
              <pre className="whitespace-pre-wrap font-sans text-sm leading-5 text-slate-700">{recyclableItems}</pre>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <label className="field-label" htmlFor="report-title">What did you spot?</label>
          <input
            className="field-input"
            id="report-title"
            maxLength={100}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Illegal dumping near the park"
            required
            value={title}
          />
        </div>
        <div>
          <label className="field-label" htmlFor="report-description">A few details <span className="font-normal text-slate-400">(optional)</span></label>
          <textarea
            className="field-input min-h-[88px] resize-y"
            id="report-description"
            maxLength={1000}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Anything volunteers should know before they arrive?"
            rows={3}
            value={description}
          />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <label className="field-label mb-0" htmlFor="report-area">Neighborhood / area</label>
            <button className="inline-flex items-center gap-1.5 text-xs font-bold text-leaf hover:text-forest" onClick={detectLocation} type="button">
              <LocateFixed size={14} /> Use my location
            </button>
          </div>
          <input
            autoComplete="address-level2"
            className="field-input"
            id="report-area"
            maxLength={120}
            onChange={(event) => setAreaName(event.target.value)}
            placeholder="e.g. Naya Nazimabad, North Nazimabad"
            required
            value={areaName}
          />
          {locationMessage && <p className="mt-1.5 text-xs text-slate-500">{locationMessage}</p>}
          {coordinates.latitude !== '' && (
            <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-leaf">
              <MapPin size={12} /> Pin saved: {coordinates.latitude}, {coordinates.longitude}
            </p>
          )}
        </div>

        {error && <p className="rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-700" role="alert">{error}</p>}
        {success && <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800" role="status"><CheckCircle2 size={17} /> {success}</p>}

        <button
          className="mt-auto inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-leaf px-5 py-3 text-sm font-bold text-white transition hover:bg-forest disabled:cursor-not-allowed disabled:opacity-60"
          disabled={submitting}
          type="submit"
        >
          {submitting ? <LoaderCircle className="animate-spin" size={18} /> : <MapPin size={17} />}
          {submitting ? 'Uploading and publishing…' : 'Publish report'}
        </button>
      </div>
    </form>
  )
}
