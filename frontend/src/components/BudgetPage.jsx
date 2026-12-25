import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeInfo,
  Calculator,
  CheckCircle2,
  ClipboardList,
  HardHat,
  IndianRupee,
  Ruler,
  Shovel,
} from 'lucide-react'

const townBudget = [
  { town: 'New Karachi', covers: 129, cost: '8.8–10.7' },
  { town: 'Orangi', covers: 122, cost: '8.3–10.1' },
  { town: 'North Nazimabad', covers: 75, cost: '5.1–6.2' },
  { town: 'Chanesar', covers: 73, cost: '5.0–6.1' },
  { town: 'Nazimabad', covers: 56, cost: '3.8–4.6' },
  { town: 'Mangopir', covers: 51, cost: '3.5–4.2' },
  { town: 'Baldia', covers: 49, cost: '3.3–4.1' },
  { town: 'Ibrahim Hyderi', covers: 38, cost: '2.6–3.2' },
  { town: 'Keamari', covers: 30, cost: '2.0–2.5' },
  { town: 'Landhi', covers: 27, cost: '1.8–2.2' },
  { town: 'Gadap', covers: 25, cost: '1.7–2.1' },
  { town: 'Sohrab Goth', covers: 22, cost: '1.5–1.8' },
  { town: 'Malir', covers: 20, cost: '1.4–1.7' },
  { town: 'Gulshan-e-Iqbal', covers: 20, cost: '1.4–1.7' },
  { town: 'Gulberg', covers: 18, cost: '1.2–1.5' },
  { town: 'Jinnah', covers: 17, cost: '1.2–1.4' },
  { town: 'Safoora', covers: 16, cost: '1.1–1.3' },
  { town: 'Shah Faisal', covers: 16, cost: '1.1–1.3' },
  { town: 'Saddar', covers: 13, cost: '0.9–1.1' },
  { town: 'SITE', covers: 11, cost: '0.7–0.9' },
  { town: 'Korangi', covers: 10, cost: '0.7–0.8' },
  { town: 'Liaquatabad', covers: 10, cost: '0.7–0.8' },
  { town: 'Model Colony', covers: 9, cost: '0.6–0.7' },
  { town: 'Mominabad', covers: 8, cost: '0.5–0.7' },
  { town: 'Lyari', covers: 6, cost: '0.4–0.5' },
]

const materialRows = [
  {
    material: 'Vehicle-road manhole cover',
    spec: 'Plastic / PVC, per piece',
    rate: 'Rs 6,800–8,300',
    source: 'Irfan Traders · PVC covers',
    href: 'https://irfantraders.pk/product-category/pvc-manhole-cover/',
  },
  {
    material: 'Pedestrian-area manhole cover',
    spec: 'Plastic, per piece',
    rate: 'Rs 750–2,750',
    source: 'Irfan Traders · manhole covers',
    href: 'https://irfantraders.pk/manhole-covers/',
  },
  {
    material: 'RCC (cement) cover',
    spec: 'Per piece; request load rating',
    rate: 'Reliable Karachi rate not available',
    source: 'Get 2–3 precast supplier quotes',
  },
  {
    material: 'RCC pipe',
    spec: '12-inch · 8-foot · ordinary class',
    rate: 'Rs 2,200–3,200 per pipe',
    source: 'Karachi Precast · rate list',
    href: 'https://karachiprecast.com/rate-list/',
  },
  {
    material: 'HDPE pipe',
    spec: '160 mm',
    rate: 'Rs 1,300–1,700 per metre',
    source: 'Newtech Pipes · drainage pipes',
    href: 'https://newtech-pipes.com/plastic-pipes-for-sewerage-drainage-systems-in-pakistan/',
  },
  {
    material: 'uPVC pipe',
    spec: '160 mm',
    rate: 'Rs 850–1,100 per metre',
    source: 'Newtech Pipes · drainage pipes',
    href: 'https://newtech-pipes.com/plastic-pipes-for-sewerage-drainage-systems-in-pakistan/',
  },
]

const workSteps = [
  'Survey the area: count missing covers, inspect damaged lines, and record pipe sizes.',
  'Get permission from Karachi Water & Sewerage Corporation; road authority approval may also be needed before digging.',
  'Collect material quotes, then dig, lay pipes, seal joints, backfill, and fit covers.',
]

function RateCard({ item }) {
  return (
    <article className="rounded-2xl border border-forest/10 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-bold text-forest">{item.material}</h3>
          <p className="mt-1 text-xs text-slate-500">{item.spec}</p>
        </div>
        <p className="text-right text-sm font-extrabold text-leaf">{item.rate}</p>
      </div>
      {item.href ? (
        <a className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-slate-500 underline decoration-forest/20 underline-offset-4 hover:text-leaf" href={item.href} rel="noreferrer" target="_blank">
          {item.source} <ArrowUpRight size={12} />
        </a>
      ) : (
        <p className="mt-3 text-xs font-semibold text-amber-800">{item.source}</p>
      )}
    </article>
  )
}

function TownCard({ item, index }) {
  return (
    <article className="rounded-2xl border border-forest/10 bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#edf4e9] text-xs font-bold text-leaf">{index + 1}</span>
        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-extrabold text-amber-900">{item.covers} covers</span>
      </div>
      <h3 className="mt-3 font-bold text-forest">{item.town}</h3>
      <p className="mt-1 text-sm text-slate-500">Estimated cost <strong className="text-forest">{item.cost} lakh Rs</strong></p>
    </article>
  )
}

export default function BudgetPage() {
  const [search, setSearch] = useState('')
  const filteredTowns = useMemo(() => {
    const query = search.trim().toLowerCase()
    return query ? townBudget.filter((item) => item.town.toLowerCase().includes(query)) : townBudget
  }, [search])

  return (
    <section className="min-h-[75vh] py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="relative overflow-hidden rounded-[2rem] bg-forest p-6 text-white sm:p-9">
          <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[36px] border-lime/10" />
          <div className="relative">
            <p className="text-xs font-extrabold uppercase tracking-[0.17em] text-lime">Karachi infrastructure estimate</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">Karachi infrastructure budget</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-white/70 sm:text-base">
              Manhole covers, pipe rates, labor estimate aur town-wise approximate cover budget. Rates aur totals planning ke liye hain—purchase se pehle survey aur fresh supplier quotes zaroor lein.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs text-white/60">Total covers</p>
                <p className="mt-1 text-2xl font-bold text-lime">871</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs text-white/60">Cover material estimate</p>
                <p className="mt-1 text-2xl font-bold text-lime">Rs 59–72 lakh</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs text-white/60">One team's estimated duration</p>
                <p className="mt-1 text-2xl font-bold text-lime">~109 days</p>
              </div>
            </div>
          </div>
        </header>

        <section className="mt-10" aria-labelledby="part-one-heading">
          <div className="mb-5 flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#eaf4ec] text-leaf"><Calculator size={20} /></span>
            <div>
              <p className="section-kicker">Part 1</p>
              <h2 className="text-2xl font-semibold text-forest sm:text-3xl" id="part-one-heading">Rates, total estimate & how work happens</h2>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-forest"><IndianRupee size={18} /> Material rates (current estimates)</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {materialRows.map((item) => <RateCard item={item} key={item.material} />)}
              </div>
              <div className="mt-4 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
                <AlertTriangle className="mt-0.5 shrink-0" size={18} />
                <p><strong>Busy roads:</strong> RCC cover ke liye 2–3 precast suppliers se quote lein aur load rating written form mein confirm karein. Prices supplied estimates hain, final purchase quotation nahi.</p>
              </div>
            </div>

            <aside className="space-y-4">
              <div className="rounded-3xl border border-forest/10 bg-white p-5 sm:p-6">
                <div className="flex items-center gap-2">
                  <HardHat className="text-leaf" size={19} />
                  <h3 className="text-lg font-bold text-forest">Daily wage estimates</h3>
                </div>
                <p className="mt-1 text-xs text-slate-500">Sindh monthly minimum wage ÷ 26 working days</p>
                <div className="mt-4 space-y-2">
                  {[
                    ['Unskilled', 'Rs 1,654 / day'],
                    ['Semi-skilled', 'Rs 1,711 / day'],
                    ['Skilled', 'Rs 2,052 / day'],
                    ['Mistri (market estimate)', 'Rs 2,500–3,500 / day'],
                  ].map(([role, amount]) => (
                    <div className="flex items-center justify-between gap-3 border-b border-forest/5 py-2 text-sm last:border-0" key={role}>
                      <span className="text-slate-600">{role}</span>
                      <strong className="text-forest">{amount}</strong>
                    </div>
                  ))}
                </div>
                <a className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-slate-500 underline decoration-forest/20 underline-offset-4 hover:text-leaf" href="https://bloompakistan.com/?p=165857" rel="noreferrer" target="_blank">
                  Wage reference · Bloom Pakistan <ArrowUpRight size={12} />
                </a>
              </div>

              <div className="rounded-3xl bg-[#eaf1e5] p-5 sm:p-6">
                <p className="text-xs font-extrabold uppercase tracking-wider text-leaf">One team labor estimate</p>
                <p className="mt-2 text-3xl font-bold text-forest">~Rs 7.6 lakh</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Agar 1 team roz 8 covers lagaye: 871 ÷ 8 ≈ 109 din. Minimum team cost ~Rs 7,000/day ke hisaab se labor ~Rs 7.63 lakh.
                </p>
                <div className="mt-4 flex items-start gap-2 border-t border-forest/10 pt-3 text-xs leading-5 text-slate-500">
                  <BadgeInfo className="mt-0.5 shrink-0 text-leaf" size={15} />
                  <p>Cover material + is labor estimate ka combined range takreeban <strong className="text-forest">Rs 66.6–79.6 lakh</strong> hai. Transport, ring slab, road repair aur pipe replacement is mein shamil nahi.</p>
                </div>
              </div>
            </aside>
          </div>

          <div className="mt-6 rounded-3xl border border-forest/10 bg-white p-5 sm:p-6">
            <h3 className="flex items-center gap-2 text-lg font-bold text-forest"><ClipboardList size={19} /> Kaam kaise hoga?</h3>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {workSteps.map((step, index) => (
                <div className="flex gap-3 rounded-2xl bg-[#f7f8f4] p-4" key={step}>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-forest text-xs font-bold text-lime">{index + 1}</span>
                  <p className="text-sm leading-6 text-slate-600">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-12" aria-labelledby="part-two-heading">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-100 text-amber-900"><Ruler size={20} /></span>
              <div>
                <p className="section-kicker">Part 2</p>
                <h2 className="text-2xl font-semibold text-forest sm:text-3xl" id="part-two-heading">Town-wise manhole cover budget</h2>
              </div>
            </div>
            <label className="w-full sm:w-64">
              <span className="sr-only">Search town</span>
              <input className="field-input" onChange={(event) => setSearch(event.target.value)} placeholder="Search a town…" value={search} />
            </label>
          </div>

          <div className="hidden overflow-hidden rounded-3xl border border-forest/10 bg-white shadow-soft md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left">
                <thead>
                  <tr className="bg-forest text-xs uppercase tracking-wider text-white/75">
                    <th className="px-5 py-4 font-bold">Town</th>
                    <th className="px-5 py-4 text-right font-bold">Covers</th>
                    <th className="px-5 py-4 text-right font-bold">Estimated cost (lakh Rs)</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTowns.map((item, index) => (
                    <tr className="border-b border-forest/5 last:border-0 hover:bg-[#f8faf6]" key={item.town}>
                      <td className="px-5 py-3.5 text-sm font-semibold text-forest">{String(index + 1).padStart(2, '0')} <span className="ml-2">{item.town}</span></td>
                      <td className="px-5 py-3.5 text-right text-sm text-slate-600">{item.covers}</td>
                      <td className="px-5 py-3.5 text-right text-sm font-bold text-leaf">{item.cost}</td>
                    </tr>
                  ))}
                </tbody>
                {!search && (
                  <tfoot>
                    <tr className="bg-[#eaf1e5] font-extrabold text-forest">
                      <td className="px-5 py-4">Total</td>
                      <td className="px-5 py-4 text-right">871</td>
                      <td className="px-5 py-4 text-right">Taqreeban 59–72</td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 md:hidden">
            {filteredTowns.map((item, index) => <TownCard index={index} item={item} key={item.town} />)}
            {!search && (
              <article className="rounded-2xl bg-forest p-5 text-white sm:col-span-2">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-bold">Total for listed towns</h3>
                  <CheckCircle2 className="text-lime" size={20} />
                </div>
                <p className="mt-2 text-sm text-white/70">871 covers · Approx. 59–72 lakh Rs</p>
              </article>
            )}
          </div>
          {filteredTowns.length === 0 && <p className="mt-4 rounded-2xl bg-white p-5 text-center text-sm text-slate-500">No town matched that search.</p>}

          <div className="mt-5 grid gap-3 md:grid-cols-2">
            <div className="flex gap-3 rounded-2xl border border-forest/10 bg-white p-4 text-sm leading-6 text-slate-600">
              <Calculator className="mt-0.5 shrink-0 text-leaf" size={18} />
              <p><strong className="text-forest">Hisaab:</strong> per cover Rs 6,800–8,300 (plastic/PVC, vehicle-road estimate). Listed town amounts add up to approximately Rs 59–72 lakh.</p>
            </div>
            <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
              <Shovel className="mt-0.5 shrink-0" size={18} />
              <p><strong>Pipeline cost included nahi:</strong> area-wise replacement length/feet ka survey data available nahi. Pipe quantity, excavation, transport, ring slabs, and broken-road repair need separate site survey and quotes.</p>
            </div>
          </div>
        </section>

        <p className="mt-8 text-center text-xs leading-5 text-slate-400">
          Estimates aur quantities user-provided hain. Actual cost location survey, cover type/load class, taxes, transport, supplier quote aur permissions ke baad badal sakti hai.
        </p>
      </div>
    </section>
  )
}
