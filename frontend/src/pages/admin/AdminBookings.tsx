import { useEffect, useState } from "react";
import { useAuth } from "../../lib/auth";
import { adminApi, type Booking } from "../../lib/api";

export default function AdminBookings() {
  const { token } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [editing, setEditing] = useState<Booking | null>(null);
  const [meetLink, setMeetLink] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const api = token ? adminApi(token) : null;

  useEffect(() => {
    if (!api) return;
    const params = statusFilter ? { status: statusFilter } : undefined;
    api.getBookings(params).then(setBookings).finally(() => setLoading(false));
  }, [token, statusFilter]);

  async function saveBooking() {
    if (!api || !editing) return;
    try {
      const updated = await api.updateBooking(editing.id, {
        status: status || undefined,
        google_meet_link: meetLink !== undefined ? meetLink : undefined,
      });
      setBookings((prev) => prev.map((b) => (b.id === editing.id ? updated : b)));
      setEditing(null);
    } catch (_) {}
  }

  if (!api) return null;

  function formatSlot(b: Booking) {
    const start = new Date(b.slot_start);
    const end = new Date(b.slot_end);
    return start.toLocaleDateString() + " " + start.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }) + " – " + end.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  }

  return (
    <div>
      <h1 className="font-display font-bold text-2xl text-white">Bookings</h1>
      <p className="mt-1 text-white/60">Confirm slots and add Google Meet links for grooming.</p>

      {error && <p className="mt-4 text-red-400 text-sm" role="alert">{error}</p>}
      <div className="mt-6 flex gap-2">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-white">
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <p className="mt-8 text-white/60">Loading…</p>
      ) : (
        <div className="mt-8 space-y-4">
          {bookings.map((b) => (
            <div key={b.id} className="rounded-xl border border-white/10 bg-white/5 p-4">
              {editing?.id === b.id ? (
                <div className="space-y-3">
                  <input type="text" placeholder="Google Meet link" value={meetLink} onChange={(e) => setMeetLink(e.target.value)} className="block w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-white" />
                  <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-white">
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <div className="flex gap-2">
                    <button type="button" onClick={saveBooking} className="rounded-lg bg-brand-500 px-4 py-2 text-white text-sm">Save</button>
                    <button type="button" onClick={() => setEditing(null)} className="rounded-lg border border-white/20 px-4 py-2 text-white/80 text-sm">Cancel</button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-white">{b.customer_name}</p>
                      <p className="text-sm text-white/60">{b.customer_email}</p>
                      <p className="text-sm text-white/80 mt-1">{formatSlot(b)} · {b.booking_type}</p>
                      <p className="text-sm text-white/60 mt-1">Status: {b.status}</p>
                      {b.google_meet_link && <a href={b.google_meet_link} target="_blank" rel="noreferrer" className="text-sm text-brand-400 hover:underline">Meet link</a>}
                    </div>
                    <button type="button" onClick={() => { setEditing(b); setMeetLink(b.google_meet_link || ""); setStatus(b.status); }} className="text-sm text-brand-400 hover:text-brand-300">Edit</button>
                  </div>
                </>
              )}
            </div>
          ))}
          {bookings.length === 0 && <p className="text-white/60">No bookings.</p>}
        </div>
      )}
    </div>
  );
}
