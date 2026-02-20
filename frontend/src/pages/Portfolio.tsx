import { useEffect, useState } from 'react'
import { publicApi, type Media } from '../lib/api'

export default function Portfolio() {
  const [media, setMedia] = useState<Media[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    publicApi.getMedia('portfolio').then(setMedia).catch((e) => setError(e.message)).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20">
        <div className="h-8 w-48 bg-ink-900/10 rounded-lg animate-pulse" />
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="aspect-[4/5] rounded-2xl bg-ink-900/10 animate-pulse" />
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
      <div className="text-center max-w-2xl mx-auto mb-14">
        <p className="text-burgundy-600 font-display font-semibold uppercase tracking-widest text-sm">Gallery</p>
        <h1 className="font-display font-bold text-3xl lg:text-4xl text-ink-950 mt-2">Portfolio</h1>
        <p className="mt-3 text-ink-800">Handcrafted suits, blazers, and formal wear — a glimpse of what we create for our clients.</p>
      </div>
      {media.length === 0 ? (
        <div className="text-center py-16 rounded-3xl bg-gradient-to-br from-amber-50 to-teal-50/50 border border-ink-900/10">
          <p className="text-ink-800/80">No images yet. Add portfolio images from Admin → Media.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {media.map((m, i) => (
            <figure
              key={m.id}
              className="group rounded-2xl overflow-hidden border border-ink-900/10 bg-white shadow-lg shadow-ink-900/5 hover:shadow-xl hover:shadow-burgundy-500/10 transition-all duration-300"
            >
              <div className="aspect-[4/5] overflow-hidden relative">
                <img
                  src={m.url}
                  alt={m.alt_text || m.filename}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
              <figcaption className="p-5">
                <p className="font-display font-semibold text-ink-950">{m.caption || m.alt_text || 'Bespoke piece'}</p>
                {m.alt_text && m.alt_text !== (m.caption || '') && (
                  <p className="mt-1 text-sm text-ink-800/80">{m.alt_text}</p>
                )}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  )
}
