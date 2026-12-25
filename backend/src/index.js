import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import crypto from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import { fileURLToPath } from 'node:url'

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) })

const app = express()
const port = Number(process.env.PORT || 4000)
const supabaseUrl = process.env.SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const anonKey = process.env.SUPABASE_ANON_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.warn('Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env.')
}

const supabase = supabaseUrl && serviceRoleKey
  ? createClient(supabaseUrl, serviceRoleKey)
  : null
const supabaseAuth = supabaseUrl && anonKey
  ? createClient(supabaseUrl, anonKey)
  : null

app.use(cors({
  origin: process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',') : true,
}))
app.use(express.json({ limit: '12mb' }))

function requireSupabase(res) {
  if (!supabase) {
    res.status(503).json({ error: 'Backend is not configured with Supabase yet.' })
    return false
  }
  return true
}

async function uploadDataImage(dataUrl, bucket, prefix) {
  if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) return null
  const match = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/)
  if (!match) throw new Error('Only JPG, PNG, and WEBP evidence images are supported.')
  const mimeType = match[1]
  const extension = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg'
  const body = Buffer.from(match[2], 'base64')
  if (body.length > 10 * 1024 * 1024) throw new Error('Image exceeds the 10 MB limit.')
  const fileName = `${prefix}-${crypto.randomUUID()}.${extension}`

  const { error } = await supabase.storage.from(bucket).upload(fileName, body, {
    contentType: mimeType,
    upsert: false,
  })
  if (error) throw new Error(`Image upload failed: ${error.message}`)
  const { data } = supabase.storage.from(bucket).getPublicUrl(fileName)
  return data.publicUrl
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, supabase: Boolean(supabase), auth: Boolean(supabaseAuth), service: 'saaf-karachi-backend' })
})

function validateAccount(name, email, password) {
  if (!name?.trim() || name.trim().length < 2) return 'Name must have at least 2 characters.'
  if (!email?.trim()) return 'Email is required.'
  if (!/^[^\s@]+@[^\s@]+\.com$/i.test(email.trim())) return 'Email must contain @ and end with .com.'
  if (typeof password !== 'string' || password.length !== 9) return 'Password must be exactly 9 characters.'
  return null
}

app.post('/api/auth/signup', async (req, res) => {
  if (!supabase || !supabaseAuth) return res.status(503).json({ error: 'Supabase Auth is not configured.' })
  const { name, email, password } = req.body
  const validationError = validateAccount(name, email, password)
  if (validationError) return res.status(400).json({ error: validationError })

  const { data, error } = await supabaseAuth.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: { data: { name: name.trim() } },
  })
  if (error) return res.status(400).json({ error: error.message })

  if (data.user) {
    await supabase.from('profiles').upsert({
      id: data.user.id,
      name: name.trim(),
      email: email.trim().toLowerCase(),
    })
  }
  res.status(201).json({
    user: data.user
      ? { id: data.user.id, name: name.trim(), email: email.trim().toLowerCase() }
      : null,
    session: data.session
      ? { access_token: data.session.access_token, expires_at: data.session.expires_at }
      : null,
    confirmationRequired: !data.session,
  })
})

app.post('/api/auth/login', async (req, res) => {
  if (!supabase || !supabaseAuth) return res.status(503).json({ error: 'Supabase Auth is not configured.' })
  const { email, password } = req.body
  if (!email?.trim() || typeof password !== 'string') return res.status(400).json({ error: 'Email and password are required.' })
  if (!/^[^\s@]+@[^\s@]+\.com$/i.test(email.trim())) return res.status(400).json({ error: 'Email must contain @ and end with .com.' })
  if (password.length !== 9) return res.status(400).json({ error: 'Password must be exactly 9 characters.' })

  const { data, error } = await supabaseAuth.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  })
  if (error) return res.status(401).json({ error: error.message })

  const name = data.user?.user_metadata?.name || data.user?.email?.split('@')[0] || 'Neighbor'
  res.json({
    user: { id: data.user.id, name, email: data.user.email },
    session: { access_token: data.session.access_token, expires_at: data.session.expires_at },
  })
})

app.get('/api/auth/me', async (req, res) => {
  if (!supabaseAuth) return res.status(503).json({ error: 'Supabase Auth is not configured.' })
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '')
  if (!token) return res.status(401).json({ error: 'Login required.' })
  const { data, error } = await supabaseAuth.auth.getUser(token)
  if (error || !data.user) return res.status(401).json({ error: 'Session is invalid or expired.' })
  res.json({
    user: {
      id: data.user.id,
      name: data.user.user_metadata?.name || data.user.email?.split('@')[0] || 'Neighbor',
      email: data.user.email,
    },
  })
})

app.get('/api/reports', async (_req, res) => {
  if (!requireSupabase(res)) return
  const { data, error } = await supabase
    .from('reports')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) return res.status(500).json({ error: error.message })
  res.json(data || [])
})

app.post('/api/reports', async (req, res) => {
  if (!requireSupabase(res)) return
  const { title, description, image_url, latitude, longitude, area_name, recyclable_items } = req.body
  if (!title?.trim() || !area_name?.trim()) {
    return res.status(400).json({ error: 'Title and area name are required.' })
  }
  if (!image_url) return res.status(400).json({ error: 'A photo is required.' })

  try {
    const publicImageUrl = await uploadDataImage(image_url, 'garbage-photos', 'report')
    if (!publicImageUrl) return res.status(400).json({ error: 'A valid photo is required.' })
    const payload = {
      title: title.trim(),
      description: description?.trim() || null,
      image_url: publicImageUrl,
      latitude: Number.isFinite(Number(latitude)) ? Number(latitude) : null,
      longitude: Number.isFinite(Number(longitude)) ? Number(longitude) : null,
      area_name: area_name.trim(),
      status: 'open',
      claimed_by: null,
      recyclable_items: recyclable_items?.trim() || null,
    }
    const { data, error } = await supabase.from('reports').insert(payload).select().single()
    if (error) return res.status(500).json({ error: error.message })
    res.status(201).json(data)
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

app.patch('/api/reports/:id/status', async (req, res) => {
  if (!requireSupabase(res)) return
  const { status, volunteerName } = req.body
  if (!['open', 'claimed', 'cleaned'].includes(status)) {
    return res.status(400).json({ error: 'Invalid report status.' })
  }
  if (status === 'claimed' && !volunteerName?.trim()) {
    return res.status(400).json({ error: 'Volunteer name is required to claim a cleanup.' })
  }
  const update = {
    status,
    ...(status === 'claimed' ? { claimed_by: volunteerName.trim() } : {}),
  }
  const { data, error } = await supabase
    .from('reports')
    .update(update)
    .eq('id', req.params.id)
    .select()
    .maybeSingle()
  if (error) return res.status(500).json({ error: error.message })
  if (!data) return res.status(404).json({ error: 'Report not found.' })
  res.json(data)
})

app.get('/api/cooling-points', async (_req, res) => {
  if (!requireSupabase(res)) return
  const { data, error } = await supabase
    .from('cooling_points')
    .select('*')
    .order('name')
  if (error) return res.status(500).json({ error: error.message })
  res.json(data || [])
})

app.get('/api/complaints', async (_req, res) => {
  if (!requireSupabase(res)) return
  const { data, error } = await supabase
    .from('complaints')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) return res.status(500).json({ error: error.message })
  res.json(data || [])
})

app.post('/api/complaints', async (req, res) => {
  if (!requireSupabase(res)) return
  const { area, category, responsible, reporter, details, rating, image_url } = req.body
  if (!area?.trim() || !responsible?.trim() || !details?.trim()) {
    return res.status(400).json({ error: 'Area, responsible team/person, and details are required.' })
  }
  const numericRating = Number(rating)
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ error: 'Rating must be a whole number from 1 to 5.' })
  }

  try {
    const evidenceUrl = await uploadDataImage(image_url, 'complaint-photos', 'complaint')
    const payload = {
      area: area.trim(),
      category: category?.trim() || 'Other',
      responsible: responsible.trim(),
      reporter: reporter?.trim() || 'Anonymous neighbor',
      details: details.trim(),
      rating: numericRating,
      image_url: evidenceUrl,
      status: 'open',
    }
    const { data, error } = await supabase.from('complaints').insert(payload).select().single()
    if (error) return res.status(500).json({ error: error.message })
    res.status(201).json(data)
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

app.patch('/api/complaints/:id/status', async (req, res) => {
  if (!requireSupabase(res)) return
  const { status } = req.body
  if (!['open', 'resolved'].includes(status)) {
    return res.status(400).json({ error: 'Invalid complaint status.' })
  }
  const { data, error } = await supabase
    .from('complaints')
    .update({ status })
    .eq('id', req.params.id)
    .select()
    .maybeSingle()
  if (error) return res.status(500).json({ error: error.message })
  if (!data) return res.status(404).json({ error: 'Complaint not found.' })
  res.json(data)
})

app.listen(port, () => {
  console.log(`Saaf Karachi backend listening at http://localhost:${port}`)
})
