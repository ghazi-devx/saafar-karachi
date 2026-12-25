import { useEffect, useRef, useState } from 'react'
import { Bot, MessageCircle, Send, Sparkles, X } from 'lucide-react'
import { Link } from 'react-router-dom'

const welcome = {
  id: 'welcome',
  role: 'bot',
  text: 'Assalam-o-alaikum! Main Saaf Guide hoon. Report, complaint, budget, cleanup ya cooling points ke bare mein poochhein.',
}

const suggestions = ['Report kaise karun?', 'Complaint kaise karun?', 'Budget kitna hai?', 'App install kaise karun?']

function answerQuestion(question) {
  const text = question.toLowerCase()

  if (/\b(hi|hello|salam|assalam|aoa|hey)\b/.test(text)) {
    return { text: 'Walaikum assalam! Bataiye, Saaf Karachi ke kis feature mein madad chahiye?' }
  }
  if (/report|garbage|kachra|kachray|photo|pile/.test(text)) {
    return {
      text: 'Garbage report ke liye Report page kholen. Photo upload karein, short title aur area likhein; chahein to GPS aur Gemini recyclable scan use karein, phir Publish report dabayein. 10 MB se chhoti JPG/PNG/WEBP photo use karein.',
      link: '/report',
      label: 'Report page kholen',
    }
  }
  if (/complain|complaint|shikayat|rating|masla|kaam nahi|no-show/.test(text)) {
    return {
      text: 'Complaint page par area, complaint type, responsible team/person aur issue ki detail dein. 1–5 stars rate karein; photo optional hai aur apna naam chhor kar anonymous reh sakte hain. Open complaints ko baad mein resolved mark kiya ja sakta hai.',
      link: '/complaints',
      label: 'Complaint page kholen',
    }
  }
  if (/budget|buyer|kharcha|cost|total|lakh|cover|dhakan|manhole|pipe|mazdoori|wage/.test(text)) {
    return {
      text: 'Budget estimate mein 25 towns ke 871 covers ka material kharcha taqreeban Rs 59–72 lakh hai. 1 team ke labor ka alag estimate ~Rs 7.6 lakh (109 din) hai. Pipe replacement, transport, ring slabs aur road repair shamil nahi—survey aur fresh quotes zaroori hain.',
      link: '/budget',
      label: 'Budget details dekhein',
    }
  }
  if (/cleanup|clean.?up|volunteer|claim|board|done|cleaned|safai/.test(text)) {
    return {
      text: 'Cleanup Board par open report dhoondein, apna volunteer name likhein aur Claim Clean-up dabayein. Kaam complete hone par Mark as Done. Map par GPS wali reports aur water/shade points bhi dikhte hain.',
      link: '/board',
      label: 'Cleanup board kholen',
    }
  }
  if (/cool|shade|water|pani|paani|heat|garmi|temperature|weather/.test(text)) {
    return {
      text: 'Cooling Points page par Karachi ke demo water aur shade spots map/list mein hain. Upar Heat Watch current temperature dikhata hai; network na ho to fallback estimate nazar aata hai.',
      link: '/cooling',
      label: 'Cooling points dekhein',
    }
  }
  if (/install|app|home screen|pwa/.test(text)) {
    return {
      text: 'Desktop Chrome/Edge mein navigation ka Install app button use karein. iPhone par Safari Share → Add to Home Screen. Install ke liye HTTPS ya localhost chahiye. Offline app shell khulta hai; map/weather/backend ke liye internet chahiye.',
      link: '/',
      label: 'Home page',
    }
  }
  if (/login|sign.?up|account|password|email|supabase|backend/.test(text)) {
    return {
      text: 'Create account/login par name, .com email aur exactly 9-character password chahiye. Supabase keys configured hon to account Supabase Auth mein banta hai; is waqt keys absent hon to demo account sirf isi browser mein save hota hai. Password local mode mein SHA-256 hash hota hai.',
      link: '/signup',
      label: 'Account page kholen',
    }
  }
  if (/instruction|guide|help|kaise|how to/.test(text)) {
    return {
      text: 'Instructions page par garbage report aur complaint submit karne ki Roman Urdu guide, safety tips aur FAQs hain.',
      link: '/instructions',
      label: 'Instructions dekhein',
    }
  }
  if (/impact|leaderboard|points|mission|heatmap/.test(text)) {
    return {
      text: 'Impact page par cleanup count, estimated waste/bags, volunteer leaderboard aur neighborhood cleanup missions milte hain. Ye demo estimates reports ke status se calculate hote hain.',
      link: '/impact',
      label: 'Impact dashboard kholen',
    }
  }
  if (/data|save|storage|local|private|privacy|device/.test(text)) {
    return {
      text: 'Supabase connect na ho to reports aur complaints browser localStorage mein rehti hain—dusre device par sync nahi hotin aur browser data clear hone par mit sakti hain. Supabase keys configure hone par backend database/storage use hota hai.',
      link: '/instructions',
      label: 'Instructions aur FAQs',
    }
  }
  if (/thank|shukriya|thanks/.test(text)) {
    return { text: 'Khushi hui madad karke! Karachi ko saaf aur cool rakhne mein aapka hissa qeemti hai. 🌱' }
  }
  return {
    text: 'Main Saaf Karachi ke pages aur features ke bare mein guide kar sakta hoon. Report, complaint, budget, cleanup, cooling, account, impact ya install ke bare mein poochhein.',
  }
}

export default function GuideBot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([welcome])
  const [draft, setDraft] = useState('')
  const messageEndRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) {
      messageEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
      inputRef.current?.focus()
    }
  }, [messages, open])

  function sendMessage(value = draft) {
    const question = value.trim()
    if (!question) return
    const answer = answerQuestion(question)
    setMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: 'user', text: question },
      { id: crypto.randomUUID(), role: 'bot', ...answer },
    ])
    setDraft('')
  }

  return (
    <div className="fixed bottom-4 right-4 z-[1300] sm:bottom-6 sm:right-6">
      {open && (
        <section
          aria-label="Saaf Guide chat"
          className="mb-3 flex h-[min(34rem,calc(100dvh-7rem))] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-forest/10 bg-white shadow-[0_24px_80px_rgba(18,56,46,0.25)]"
          role="dialog"
          aria-modal="false"
        >
          <header className="flex items-center justify-between bg-forest px-4 py-3.5 text-white">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-lime text-forest"><Bot size={22} /></span>
              <div>
                <h2 className="text-sm font-bold">Saaf Guide</h2>
                <p className="text-[11px] text-white/65"><span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-lime" /> Always here to help</p>
              </div>
            </div>
            <button aria-label="Close Saaf Guide" className="rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white" onClick={() => setOpen(false)} type="button">
              <X size={18} />
            </button>
          </header>

          <div aria-live="polite" className="flex-1 space-y-3 overflow-y-auto bg-[#f7f8f4] p-3.5">
            <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-leaf shadow-sm">
              <Sparkles size={11} /> Saaf Karachi help bot
            </div>
            {messages.map((message) => (
              <div className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`} key={message.id}>
                <div className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-5 ${
                  message.role === 'user'
                    ? 'rounded-br-md bg-forest text-white'
                    : 'rounded-bl-md border border-forest/5 bg-white text-slate-700 shadow-sm'
                }`}>
                  <p className="whitespace-pre-line">{message.text}</p>
                  {message.link && (
                    <Link className="mt-2 inline-flex font-bold text-leaf underline decoration-leaf/30 underline-offset-2 hover:text-forest" to={message.link}>
                      {message.label} →
                    </Link>
                  )}
                </div>
              </div>
            ))}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {suggestions.map((suggestion) => (
                  <button className="rounded-full border border-leaf/15 bg-white px-2.5 py-1.5 text-[10px] font-semibold text-leaf hover:border-leaf" key={suggestion} onClick={() => sendMessage(suggestion)} type="button">
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
            <div ref={messageEndRef} />
          </div>

          <form
            className="flex items-center gap-2 border-t border-forest/5 bg-white p-3"
            onSubmit={(event) => {
              event.preventDefault()
              sendMessage()
            }}
          >
            <input
              className="min-w-0 flex-1 rounded-full bg-[#f3f5f0] px-4 py-2.5 text-sm outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-leaf/20"
              maxLength={500}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Apna sawal likhein…"
              ref={inputRef}
              value={draft}
            />
            <button aria-label="Send message" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-leaf text-white transition hover:bg-forest disabled:opacity-40" disabled={!draft.trim()} type="submit">
              <Send size={16} />
            </button>
          </form>
        </section>
      )}

      <button
        aria-expanded={open}
        aria-label={open ? 'Close Saaf Guide chat' : 'Ask Saaf Guide'}
        className="ml-auto flex h-14 items-center gap-2 rounded-full bg-forest px-4 text-white shadow-[0_8px_28px_rgba(18,56,46,0.3)] transition hover:-translate-y-0.5 hover:bg-leaf focus-visible:outline-lime"
        onClick={() => setOpen((value) => !value)}
        type="button"
      >
        {open ? <X size={20} /> : <MessageCircle size={20} />}
        <span className="text-sm font-bold">{open ? 'Close' : 'Ask Saaf'}</span>
      </button>
    </div>
  )
}
