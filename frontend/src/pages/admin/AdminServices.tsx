import { useEffect, useState } from 'react'
import { useAuth } from '../../lib/auth'
import { adminApi, type Service, type ServiceCreate } from '../../lib/api'

export default function AdminServices() {
  const { token } = useAuth()
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState<Service | null>(null)
  const [form, setForm] = useState<ServiceCreate>({ slug: '', name: '', description: null, price_ghs: null, price_usd: null, is_active: true, sort_order: 0 })

  const api = token ? adminApi(token) : null

  useEffect(() => {
    if (!api) return
    api.getServices().then(setServices).catch((e) => setError(e.message)).finally(() => setLoading(false))
  }, [token])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!api) return
    setError(null)
    try {
      const created = await api.createService(form)
      setServices((prev) => [...prev, created])
      setForm({ slug: '', name: '', description: null, price_ghs: null, price_usd: null, is_active: true, sort_order: 0 })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Create failed')
    }
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault()
    if (!api || !editing) return
    setError(null)
    try {
      const updated = await api.updateService(editing.id, { name: form.name, description: form.description ?? null, price_ghs: form.price_ghs ?? null, price_usd: form.price_usd ?? null, is_active: form.is_active })
      setServices((prev) => prev.map((s) => (s.id === editing.id ? { ...s, ...updated } : s)))
      setEditing(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed')
    }
  }

  async function remove(id: number) {
    if (!api || !confirm('Delete this service?')) return
    try {
      await api.deleteService(id)
      setServices((prev) => prev.filter((s) => s.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed')
    }
  }

  if (!api) return null

  return (
    <div>
      <h1 className="font-display font-bold text-2xl text-white">Services</h1>
      <p className="mt-1 text-white/60">Add and edit services with GHS / USD pricing.</p>

      <form onSubmit={editing ? handleUpdate : handleCreate} className="mt-8 p-6 rounded-xl border border-white/10 bg-white/5 space-y-4 max-w-lg">
        {editing && <p className="text-white/80">Editing: {editing.name}</p>}
        {!editing && (
          <div>
            <label className="block text-sm font-medium text-white/80">Slug (e.g. kaftan)</label>
            <input type="text" value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} required className="mt-1 block w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-white" />
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-white/80">Name</label>
          <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required className="mt-1 block w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-white" />
        </div>
        <div>
          <label className="block text-sm font-medium text-white/80">Description</label>
          <textarea value={form.description ?? ''} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value || null }))} rows={2} className="mt-1 block w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-white" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-white/80">Price GHS</label>
            <input type="number" step="0.01" value={form.price_ghs ?? ''} onChange={(e) => setForm((f) => ({ ...f, price_ghs: e.target.value ? parseFloat(e.target.value) : null }))} className="mt-1 block w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-white" />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/80">Price USD</label>
            <input type="number" step="0.01" value={form.price_usd ?? ''} onChange={(e) => setForm((f) => ({ ...f, price_usd: e.target.value ? parseFloat(e.target.value) : null }))} className="mt-1 block w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-white" />
          </div>
        </div>
        {editing && (
          <label className="flex items-center gap-2 text-white/80">
            <input type="checkbox" checked={form.is_active} onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))} className="rounded border-white/20" />
            Active
          </label>
        )}
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <div className="flex gap-2">
          <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-white font-medium hover:bg-brand-600">{editing ? 'Update' : 'Add service'}</button>
          {editing && <button type="button" onClick={() => setEditing(null)} className="rounded-lg border border-white/20 px-4 py-2 text-white/80 hover:bg-white/10">Cancel</button>}
        </div>
      </form>

      {loading ? (
        <p className="mt-8 text-white/60">Loading…</p>
      ) : (
        <ul className="mt-8 space-y-2">
          {services.map((s) => (
            <li key={s.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <div>
                <span className="font-medium text-white">{s.name}</span>
                <span className="ml-2 text-white/50 text-sm">{s.slug}</span>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => { setEditing(s); setForm({ slug: s.slug, name: s.name, description: s.description, price_ghs: s.price_ghs, price_usd: s.price_usd, is_active: s.is_active, sort_order: s.sort_order }); }} className="text-sm text-brand-400 hover:text-brand-300">Edit</button>
                <button type="button" onClick={() => remove(s.id)} className="text-sm text-red-400 hover:text-red-300">Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
