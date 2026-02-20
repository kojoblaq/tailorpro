import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { publicApi, type Service } from '../lib/api'

function formatPrice(value: number | string | null, currency: string) {
  if (value == null) return '—'
  const n = typeof value === 'string' ? parseFloat(value) : value
  return new Intl.NumberFormat('en', { style: 'currency', currency }).format(n)
}

const CARD_ACCENTS = ['from-burgundy-500/10 to-burgundy-600/5', 'from-gold-500/10 to-amber-500/5', 'from-teal-500/10 to-teal-600/5', 'from-emerald-500/10 to-emerald-600/5', 'from-ink-900/10 to-ink-800/5']

export default function Services() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currency, setCurrency] = useState<'GHS' | 'USD'>('USD')

  useEffect(() => {
    publicApi.getServices().then(setServices).catch((e) => setError(e.message)).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20">
        <div className="h-8 w-48 bg-ink-900/10 rounded-lg animate-pulse" />
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-2xl border border-ink-900/10 bg-ink-900/5 aspect-[4/5] animate-pulse" />
          ))}
        </div>
      </div>
    )
  }
  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <p className="text-burgundy-600 font-medium">{error}</p>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-12">
        <div>
          <p className="text-burgundy-600 font-display font-semibold uppercase tracking-widest text-sm">What we offer</p>
          <h1 className="font-display font-bold text-3xl lg:text-4xl text-ink-950 mt-1">Services</h1>
          <p className="mt-2 text-ink-800">Pricing in GHS or USD. Start an order with your chosen service.</p>
        </div>
        <div className="flex rounded-full border-2 border-ink-900/20 p-1 bg-white/80">
          <button
            type="button"
            onClick={() => setCurrency('GHS')}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition ${currency === 'GHS' ? 'bg-burgundy-600 text-white' : 'text-ink-800 hover:bg-ink-900/5'}`}
          >
            GHS
          </button>
          <button
            type="button"
            onClick={() => setCurrency('USD')}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition ${currency === 'USD' ? 'bg-burgundy-600 text-white' : 'text-ink-800 hover:bg-ink-900/5'}`}
          >
            USD
          </button>
        </div>
      </div>
      {services.length === 0 ? (
        <div className="rounded-3xl bg-gradient-to-br from-amber-50 to-teal-50/50 border border-ink-900/10 p-12 text-center">
          <p className="text-ink-800/80">No services yet. Add them in Admin → Services.</p>
          <Link to="/admin/login" className="mt-4 inline-block text-sm text-burgundy-600 hover:underline">Go to Admin</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((s, i) => (
            <article
              key={s.id}
              className={`rounded-2xl overflow-hidden border border-ink-900/10 bg-gradient-to-b ${CARD_ACCENTS[i % CARD_ACCENTS.length]} shadow-lg hover:shadow-xl transition-shadow`}
            >
              {s.image_url && (
                <div className="aspect-[4/3] overflow-hidden">
                  <img src={s.image_url} alt={s.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                </div>
              )}
              <div className="p-6">
                <h2 className="font-display font-bold text-xl text-ink-950">{s.name}</h2>
                {s.description && <p className="mt-2 text-sm text-ink-800 leading-relaxed line-clamp-3">{s.description}</p>}
                <p className="mt-4 font-bold text-lg">
                  {currency === 'GHS' ? formatPrice(s.price_ghs, 'GHS') : formatPrice(s.price_usd, 'USD')}
                </p>
                <Link
                  to={`/start-order?service=${s.id}`}
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-burgundy-600 hover:text-burgundy-700"
                >
                  Start order
                  <span aria-hidden>→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
      <p className="mt-12 text-ink-800/80">
        <Link to="/start-order" className="text-burgundy-600 font-medium hover:underline">Start an order</Link> with your chosen service or custom request.
      </p>
    </div>
  )
}
