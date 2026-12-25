import { useState } from 'react'
import { LoaderCircle, Sparkles } from 'lucide-react'

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY

export default function GeminiHelper({ imageFile, onResult }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function analyzeImage() {
    if (!imageFile) {
      setError('Choose a photo before analyzing it.')
      return
    }
    if (!API_KEY) {
      setError('Add VITE_GEMINI_API_KEY to .env.local to enable photo analysis.')
      return
    }

    setLoading(true)
    setError('')
    try {
      const base64Data = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onerror = () => reject(new Error('The selected photo could not be read.'))
        reader.onload = () => {
          const result = reader.result
          if (typeof result !== 'string' || !result.includes(',')) {
            reject(new Error('The selected photo could not be read.'))
            return
          }
          resolve(result.split(',')[1])
        }
        reader.readAsDataURL(imageFile)
      })

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(API_KEY)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: 'Look at this neighborhood waste photo. List only recyclable items that are clearly visible, in a short bullet list (for example: plastic bottles, cardboard, aluminum cans). If none are clearly visible, say so. Do not guess.',
                  },
                  { inline_data: { mime_type: imageFile.type, data: base64Data } },
                ],
              },
            ],
            generationConfig: { temperature: 0.2, maxOutputTokens: 160 },
          }),
        },
      )
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data?.error?.message || `Gemini request failed (${response.status}).`)
      }
      const result = data?.candidates?.[0]?.content?.parts
        ?.map((part) => part.text)
        .filter(Boolean)
        .join('\n')
        .trim()
      if (!result) throw new Error('Gemini did not return a recycling list. Please try again.')
      onResult(result)
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Photo analysis failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-leaf/25 bg-[#f5faf5] px-4 py-3 text-sm font-bold text-leaf transition hover:border-leaf hover:bg-[#eaf5eb] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        disabled={loading || !imageFile}
        onClick={analyzeImage}
        type="button"
      >
        {loading ? <LoaderCircle className="animate-spin" size={17} /> : <Sparkles size={17} />}
        {loading ? 'Analyzing photo…' : 'Analyze Recyclables with Gemini'}
      </button>
      {error && <p className="mt-2 text-xs leading-5 text-rose-700" role="alert">{error}</p>}
    </div>
  )
}
