import { useEffect, useState } from 'react'
import { useAuth } from '../../lib/auth'
import { adminApi, type Media } from '../../lib/api'

export default function AdminMedia() {
  const { token } = useAuth()
  const [media, setMedia] = useState<Media[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [folder, setFolder] = useState('')
  const [designForTryon, setDesignForTryon] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const api = token ? adminApi(token) : null

  useEffect(() => {
    if (!api) return
    api.getMedia().then(setMedia).catch((e) => setError(e.message)).finally(() => setLoading(false))
  }, [token])

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!api) return
    const form = e.currentTarget
    const fileInput = form.querySelector('input[type="file"]') as HTMLInputElement
    const file = fileInput?.files?.[0]
    if (!file) { setError('Select a file'); return }
    setUploading(true)
    setError(null)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('folder', folder || 'uploads')
    fd.append('is_design_for_tryon', String(designForTryon))
    try {
      const created = await api.uploadMedia(fd)
      setMedia((prev) => [created, ...prev])
      fileInput.value = ''
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  async function toggleDesign(m: Media) {
    if (!api) return
    try {
      const updated = await api.updateMedia(m.id, { is_design_for_tryon: !m.is_design_for_tryon })
      setMedia((prev) => prev.map((x) => (x.id === m.id ? updated : x)))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed')
    }
  }

  async function remove(id: number) {
    if (!api || !confirm('Delete this file?')) return
    try {
      await api.deleteMedia(id)
      setMedia((prev) => prev.filter((x) => x.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed')
    }
  }

  if (!api) return null

  return (
    <div>
      <h1 className="font-display font-bold text-2xl text-white">Media</h1>
      <p className="mt-1 text-white/60">Upload images for portfolio and virtual try-on.</p>
      <form onSubmit={handleUpload} className="mt-8 p-6 rounded-xl border border-white/10 bg-white/5 space-y-4 max-w-lg">
        <div>
          <label className="block text-sm font-medium text-white/80">File</label>
          <input type="file" accept="image/*" required className="mt-1 block w-full text-sm text-white/80 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-brand-500 file:text-white" />
        </div>
        <div>
          <label className="block text-sm font-medium text-white/80">Folder (e.g. portfolio, designs)</label>
          <input type="text" value={folder} onChange={(e) => setFolder(e.target.value)} placeholder="portfolio" className="mt-1 block w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-white" />
        </div>
        <label className="flex items-center gap-2 text-white/80">
          <input type="checkbox" checked={designForTryon} onChange={(e) => setDesignForTryon(e.target.checked)} className="rounded border-white/20" />
          Use as design for Virtual Try-On
        </label>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <button type="submit" disabled={uploading} className="rounded-lg bg-brand-500 px-4 py-2 text-white font-medium hover:bg-brand-600 disabled:opacity-50">Upload</button>
      </form>
      {loading ? <p className="mt-8 text-white/60">Loading...</p> : (
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {media.map((m) => (
            <div key={m.id} className="rounded-xl border border-white/10 bg-white/5 overflow-hidden">
              <img src={m.url} alt={m.alt_text || m.filename} className="w-full aspect-square object-cover" />
              <div className="p-2 flex items-center justify-between gap-2">
                <span className="text-xs text-white/60 truncate">{m.folder || '-'}</span>
                <div className="flex gap-1">
                  <button type="button" onClick={() => toggleDesign(m)} className="text-xs px-2 py-1 rounded bg-white/10 text-white hover:bg-white/20">{m.is_design_for_tryon ? 'Try-on on' : 'Try-on'}</button>
                  <button type="button" onClick={() => remove(m.id)} className="text-xs px-2 py-1 rounded bg-red-500/20 text-red-400 hover:bg-red-500/30">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
