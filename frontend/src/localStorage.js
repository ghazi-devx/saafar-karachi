export const REPORTS_STORAGE_KEY = 'saaf-karachi-reports'
export const COMPLAINTS_STORAGE_KEY = 'saaf-karachi-complaints'

export function loadLocalComplaints() {
  try {
    const value = window.localStorage.getItem(COMPLAINTS_STORAGE_KEY)
    if (!value) return []
    const parsed = JSON.parse(value)
    return Array.isArray(parsed)
      ? parsed.map((complaint) => ({
          ...complaint,
          status: complaint.status === 'submitted' ? 'open' : complaint.status || 'open',
        }))
      : []
  } catch (error) {
    console.error('Could not read local complaints:', error)
    return []
  }
}

export function saveLocalComplaints(complaints) {
  try {
    window.localStorage.setItem(COMPLAINTS_STORAGE_KEY, JSON.stringify(complaints))
  } catch (error) {
    if (error?.name === 'QuotaExceededError') {
      throw new Error('Browser storage is full. Try a smaller photo.')
    }
    throw new Error('The complaint could not be saved in this browser.')
  }
}

export const DEMO_REPORTS = [
  {
    id: 'demo-naya-1',
    title: 'Waste pile near the community park',
    description: 'Several bags and loose plastic are blocking the walking edge.',
    image_url: '',
    latitude: 24.9656,
    longitude: 67.0508,
    area_name: 'Naya Nazimabad',
    status: 'open',
    claimed_by: null,
    recyclable_items: '- Plastic bottles\n- Cardboard',
    created_at: '2026-12-24T09:30:00+05:00',
  },
  {
    id: 'demo-north-1',
    title: 'Dumped bags along the market lane',
    description: 'Cleanup team can start near the north entrance.',
    image_url: '',
    latitude: 24.9374,
    longitude: 67.0438,
    area_name: 'North Nazimabad',
    status: 'claimed',
    claimed_by: 'Areeba',
    recyclable_items: '- Plastic bags\n- Cans',
    created_at: '2026-12-23T14:10:00+05:00',
  },
  {
    id: 'demo-fba-1',
    title: 'Loose trash beside the bus stop',
    description: 'Mostly bottles and wrapping after the evening traffic.',
    image_url: '',
    latitude: 24.9176,
    longitude: 67.0648,
    area_name: 'Federal B Area',
    status: 'cleaned',
    claimed_by: 'Usman',
    recyclable_items: '- Plastic bottles\n- Glass',
    created_at: '2026-12-22T17:45:00+05:00',
  },
  {
    id: 'demo-naya-2',
    title: 'Overflow near the roadside drain',
    description: 'Please bring gloves and sorting bags.',
    image_url: '',
    latitude: 24.9609,
    longitude: 67.0542,
    area_name: 'Naya Nazimabad',
    status: 'open',
    claimed_by: null,
    recyclable_items: '- Cardboard\n- Plastic containers',
    created_at: '2026-12-21T11:20:00+05:00',
  },
]

export function loadLocalReports() {
  try {
    const value = window.localStorage.getItem(REPORTS_STORAGE_KEY)
    if (!value) return DEMO_REPORTS
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    console.error('Could not read local reports:', error)
    return []
  }
}

export function saveLocalReports(reports) {
  try {
    window.localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(reports))
  } catch (error) {
    if (error?.name === 'QuotaExceededError') {
      throw new Error('The browser storage is full. Try a smaller photo or remove older reports.')
    }
    throw new Error('The report could not be saved in this browser.')
  }
}

export function resizeImage(file, maxWidth = 1200, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('The selected photo could not be read.'))
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => reject(new Error('The selected photo is invalid.'))
      image.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(image.width, image.height))
        const width = Math.max(1, Math.round(image.width * scale))
        const height = Math.max(1, Math.round(image.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const context = canvas.getContext('2d')
        if (!context) {
          reject(new Error('Photo processing is not supported in this browser.'))
          return
        }
        context.drawImage(image, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      image.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}
