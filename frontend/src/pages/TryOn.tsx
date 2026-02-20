import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { publicApi, type Media } from '../lib/api'

export default function TryOn() {
  const [designs, setDesigns] = useState<Media[]>([])
  const [loadingDesigns, setLoadingDesigns] = useState(true)
  const [selectedDesign, setSelectedDesign] = useState<Media | null>(null)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [resultUrl, setResultUrl] = useState<string | null>(null)
  const [loadingTryOn, setLoadingTryOn] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    publicApi.getDesigns().then(setDesigns).catch(() => setDesigns([])).finally(() => setLoadingDesigns(false))
  }, [])

  const onPhotoChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    setPhotoFile(f || null)
    setPhotoPreview(f ? URL.createObjectURL(f) : null)
    setResultUrl(null)
    setError(null)
  }, [])

  const onDesignSelect = useCallback((m: Media) => {
    setSelectedDesign(m)
    setResultUrl(null)
    setError(null)
  }, [])

  const runTryOn = useCallback(async () => {
    if (!photoFile || !selectedDesign) {
      setError('Please upload your photo and select a design.')
      return
    }
    setLoadingTryOn(true)
    setError(null)
    const form = new FormData()
    form.append('photo', photoFile)
    form.append('design_id', String(selectedDesign.id))
    try {
      const res = await publicApi.tryOn(form)
      setResultUrl(res.result_url)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Try-on failed.')
    } finally {
      setLoadingTryOn(false)
    }
  }, [photoFile, selectedDesign])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
      <div className="max-w-2xl mb-12">
        <p className="text-burgundy-600 font-display font-semibold uppercase tracking-widest text-sm">AI-powered</p>
        <h1 className="font-display font-bold text-3xl lg:text-4xl text-ink-950 mt-1">Virtual Try-On</h1>
        <p className="mt-2 text-ink-800">
          Upload your photo and pick a design. We use AI to show you how the garment could look on you.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-ink-950 mb-2">Your photo</label>
            <input
              type="file"
              accept="image/*"
              onChange={onPhotoChange}
              className="block w-full text-sm text-ink-800 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-gradient-to-r file:from-burgundy-600 file:to-burgundy-700 file:text-white file:font-semibold hover:file:from-burgundy-700 hover:file:to-burgundy-800"
            />
            {photoPreview && (
              <img src={photoPreview} alt="You" className="mt-3 w-full max-w-xs aspect-[3/4] object-cover rounded-xl border-2 border-ink-900/10 shadow-lg" />
            )}
          </div>
          <div>
            <label className="block text-sm font-semibold text-ink-950 mb-2">Choose a design</label>
            {loadingDesigns ? (
              <p className="text-ink-800">Loading designs…</p>
            ) : designs.length === 0 ? (
              <p className="text-ink-800/80">No designs yet. Add images in Admin → Media and mark them as “Design for try-on”, or run the demo seed script.</p>
            ) : (
              <div className="flex flex-wrap gap-3">
                {designs.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onDesignSelect(m)}
                    className={`rounded-xl overflow-hidden border-2 transition shrink-0 shadow-md ${selectedDesign?.id === m.id ? 'border-burgundy-500 ring-2 ring-burgundy-200' : 'border-ink-900/20 hover:border-burgundy-300'}`}
                  >
                    <img src={m.url} alt={m.alt_text || m.filename} className="w-24 h-24 object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={runTryOn}
            disabled={!photoFile || !selectedDesign || loadingTryOn}
            className="rounded-full bg-gradient-to-r from-burgundy-600 to-burgundy-700 text-white px-6 py-3 font-semibold hover:from-burgundy-700 hover:to-burgundy-800 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-lg shadow-burgundy-500/25"
          >
            {loadingTryOn ? 'Generating…' : 'See me in this design'}
          </button>
          {error && <p className="text-burgundy-600 text-sm font-medium">{error}</p>}
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-amber-50/50 to-teal-50/50 border border-ink-900/10 p-6 flex flex-col items-center justify-center min-h-[320px]">
          {resultUrl ? (
            <img src={resultUrl} alt="Try-on result" className="w-full max-w-md rounded-xl shadow-xl" />
          ) : (
            <p className="text-ink-800/70 text-center">Your try-on result will appear here.</p>
          )}
        </div>
      </div>

      <p className="mt-8 text-sm text-ink-800/80">
        <Link to="/services" className="text-burgundy-600 font-medium hover:underline">View all services</Link> or start an order with your chosen design.
      </p>
    </div>
  )
}
