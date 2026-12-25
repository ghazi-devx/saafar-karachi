import { AlertTriangle, Camera, CheckCircle2, ClipboardCheck, MapPin, MessageSquareWarning, ShieldCheck, Star, Users } from 'lucide-react'
import { Link } from 'react-router-dom'

const reportSteps = [
  {
    number: '01',
    title: 'Photo lein',
    text: 'Garbage pile ka clear, day-light photo lein. Nearby landmark ya road ka sign saaf nazar aaye.',
  },
  {
    number: '02',
    title: 'Location aur area likhein',
    text: '“Use my location” dabayein ya area naam khud likhein, jaise Naya Nazimabad ya North Nazimabad.',
  },
  {
    number: '03',
    title: 'Details aur recyclables dein',
    text: 'Chota aur factual title likhein. Gemini se recyclable items identify kar sakte hain; khatarnaak waste ka claim na karein.',
  },
  {
    number: '04',
    title: 'Report publish karein',
    text: 'Publish karne ke baad report Cleanup Board aur map par nazar aaye gi. Volunteers usko claim aur complete kar sakte hain.',
  },
]

const complaintSteps = [
  {
    number: '01',
    title: 'Masla ki category chunein',
    text: 'Jaise garbage collection nahi hui, cleanup ignored raha, volunteer no-show hua, ya water/shade issue hai.',
  },
  {
    number: '02',
    title: 'Area aur responsible team batayein',
    text: 'Neighborhood likhein aur jis team, contractor, volunteer, ya service ka masla hai uska naam add karein.',
  },
  {
    number: '03',
    title: 'Proof aur rating dein',
    text: 'Optional evidence photo attach karein aur 1 se 5 tak service rating dein. Aap anonymous bhi submit kar sakte hain.',
  },
  {
    number: '04',
    title: 'Status follow karein',
    text: 'Masla resolve ho jaye to complaint ko “Resolved” mark karein. Open complaints alag filter se dekhayen.',
  },
]

function InstructionCard({ step, accent = 'leaf' }) {
  return (
    <article className="group grid grid-cols-[44px_1fr] gap-3 rounded-2xl border border-forest/10 bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-md">
      <span className={`grid h-11 w-11 place-items-center rounded-xl text-xs font-extrabold ${accent === 'amber' ? 'bg-amber-100 text-amber-900' : 'bg-[#eaf4ec] text-leaf'}`}>
        {step.number}
      </span>
      <div>
        <h3 className="font-bold text-forest">{step.title}</h3>
        <p className="mt-1 text-sm leading-6 text-slate-600">{step.text}</p>
      </div>
    </article>
  )
}

export default function InstructionsPage() {
  return (
    <section className="min-h-[75vh] py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 grid gap-5 rounded-[2rem] bg-forest p-6 text-white sm:p-8 lg:grid-cols-[1fr_0.45fr] lg:items-center">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-lime">Instructions / Rehnumai</p>
            <h1 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight sm:text-5xl">Report aur complaint dono sahi tarah kaise karein?</h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/70 sm:text-base">
              Clear photo, accurate area, aur factual details dein. Ye public community demo hai—personal ya private information share na karein.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Link className="rounded-2xl bg-lime p-4 text-forest transition hover:bg-white" to="/report">
              <Camera size={20} />
              <p className="mt-3 font-bold">Garbage report</p>
              <p className="mt-1 text-xs text-forest/70">Pile document karein</p>
            </Link>
            <Link className="rounded-2xl border border-white/15 bg-white/10 p-4 transition hover:bg-white/15" to="/complaints">
              <MessageSquareWarning size={20} />
              <p className="mt-3 font-bold">Complaint file</p>
              <p className="mt-1 text-xs text-white/60">Masla escalate karein</p>
            </Link>
          </div>
        </div>

        <div className="grid gap-7 lg:grid-cols-2">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#eaf4ec] text-leaf"><Camera size={19} /></span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-leaf">Garbage pile report</p>
                <h2 className="text-2xl font-semibold text-forest">Gandi jagah report karein</h2>
              </div>
            </div>
            <div className="space-y-3">
              {reportSteps.map((step) => <InstructionCard key={step.number} step={step} />)}
            </div>
          </div>

          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-100 text-amber-900"><AlertTriangle size={19} /></span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-700">Accountability complaint</p>
                <h2 className="text-2xl font-semibold text-forest">Kaam nahi hua to complaint karein</h2>
              </div>
            </div>
            <div className="space-y-3">
              {complaintSteps.map((step) => <InstructionCard accent="amber" key={step.number} step={step} />)}
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-forest/10 bg-white p-5">
            <MapPin className="text-leaf" size={20} />
            <h3 className="mt-3 font-bold text-forest">Exact area</h3>
            <p className="mt-1 text-sm leading-6 text-slate-500">Landmark ya neighborhood ka naam zaroor likhein.</p>
          </div>
          <div className="rounded-2xl border border-forest/10 bg-white p-5">
            <Camera className="text-leaf" size={20} />
            <h3 className="mt-3 font-bold text-forest">Clear evidence</h3>
            <p className="mt-1 text-sm leading-6 text-slate-500">Safe distance se bright aur clear photo lein.</p>
          </div>
          <div className="rounded-2xl border border-forest/10 bg-white p-5">
            <Star className="text-amber" size={20} />
            <h3 className="mt-3 font-bold text-forest">Fair rating</h3>
            <p className="mt-1 text-sm leading-6 text-slate-500">Actual service experience par 1 se 5 rating dein.</p>
          </div>
          <div className="rounded-2xl border border-forest/10 bg-white p-5">
            <ShieldCheck className="text-leaf" size={20} />
            <h3 className="mt-3 font-bold text-forest">Safety first</h3>
            <p className="mt-1 text-sm leading-6 text-slate-500">Sharp, hazardous, ya unsafe waste ko khud touch na karein.</p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 rounded-3xl bg-[#eaf1e5] p-5 sm:p-7 lg:grid-cols-[1fr_1fr]">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-semibold text-forest"><ClipboardCheck size={20} /> Report vs Complaint</h2>
            <div className="mt-4 grid gap-3 text-sm text-slate-600">
              <p><strong className="text-forest">Report:</strong> Naya waste pile ya unclean area document karna.</p>
              <p><strong className="text-forest">Complaint:</strong> Previous report/team ke response ya action mein problem.</p>
              <p><strong className="text-forest">Cleanup Board:</strong> Volunteers open reports claim karke done mark karte hain.</p>
            </div>
          </div>
          <div className="grid content-center gap-3 sm:grid-cols-2">
            <Link className="inline-flex items-center justify-center gap-2 rounded-xl bg-leaf px-4 py-3 text-sm font-bold text-white hover:bg-forest" to="/report">
              <Camera size={16} /> Start a report
            </Link>
            <Link className="inline-flex items-center justify-center gap-2 rounded-xl border border-forest/15 bg-white px-4 py-3 text-sm font-bold text-forest hover:border-leaf" to="/complaints">
              <Users size={16} /> Open complaint desk
            </Link>
          </div>
        </div>

        <details className="mt-5 rounded-2xl border border-forest/10 bg-white px-5 py-4">
          <summary className="cursor-pointer font-bold text-forest">FAQs — Common sawalat</summary>
          <div className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
            <p><strong>Data kahan save hota hai?</strong> Abhi reports aur complaints isi browser ke localStorage mein save hoti hain.</p>
            <p><strong>Complaint kaun dekhega?</strong> Ye demo/community record hai; isi browser mein nazar aati hai aur municipal department ko automatically nahi bheji jaati.</p>
            <p><strong>Can I edit a resolved complaint?</strong> Resolve mark ke baad complaint record preserved rehta hai; usko dobara open karne ke liye Open filter mein status update ka action future version mein add kiya ja sakta hai.</p>
            <p><strong>Personal data safe rakhein.</strong> Phone numbers, exact house address, aur doosron ki private photos add na karein.</p>
          </div>
        </details>
      </div>
    </section>
  )
}
