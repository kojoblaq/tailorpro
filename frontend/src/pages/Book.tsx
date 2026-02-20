import { useState, useMemo } from "react";
import { publicApi } from "../lib/api";

const BOOKING_TYPES = [
  { value: "consultation", label: "Consultation" },
  { value: "measurement", label: "In-shop measurement" },
  { value: "grooming", label: "Grooming (wedding package)" },
];

function toDateStr(d: Date) {
  return d.toISOString().slice(0, 10);
}

function formatSlot(s: { start: string; end: string }) {
  const start = new Date(s.start);
  const end = new Date(s.end);
  return start.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }) + ", " + start.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }) + " – " + end.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}

export default function Book() {
  const [bookingType, setBookingType] = useState("consultation");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [slots, setSlots] = useState<{ start: string; end: string }[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<{ start: string; end: string } | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fromDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return toDateStr(d);
  }, []);
  const toDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return toDateStr(d);
  }, []);

  async function loadSlots() {
    setLoadingSlots(true);
    setError(null);
    try {
      const list = await publicApi.getBookingSlots(fromDate, toDate);
      setSlots(list);
      setSelectedSlot(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load slots");
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSlot) {
      setError("Please select a time slot");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await publicApi.createBooking({
        customer_name: name,
        customer_email: email,
        customer_phone: phone || null,
        booking_type: bookingType,
        slot_start: selectedSlot.start,
        slot_end: selectedSlot.end,
        notes: notes || null,
      });
      setSuccess(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Booking failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display font-bold text-2xl text-ink-950">Booking requested</h1>
        <p className="mt-4 text-ink-800">We will confirm your slot by email. For grooming consultations, a Google Meet link will be sent.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="font-display font-bold text-3xl text-ink-950">Book an appointment</h1>
      <p className="mt-2 text-ink-800">Consultation, in-shop measurement, or grooming (wedding) session.</p>

      <form onSubmit={handleSubmit} className="mt-10 space-y-6">
        <div>
          <label className="block text-sm font-medium text-ink-950">Type</label>
          <div className="mt-2 flex flex-wrap gap-3">
            {BOOKING_TYPES.map((t) => (
              <label key={t.value} className="flex items-center gap-2">
                <input type="radio" name="type" value={t.value} checked={bookingType === t.value} onChange={() => setBookingType(t.value)} className="rounded border-ink-900/30" />
                <span className="text-ink-800">{t.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-ink-950">Name</label>
            <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 block w-full rounded-lg border border-ink-900/20 px-3 py-2 text-ink-950" />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-ink-950">Email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1 block w-full rounded-lg border border-ink-900/20 px-3 py-2 text-ink-950" />
          </div>
        </div>
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-ink-950">Phone (optional)</label>
          <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 block w-full rounded-lg border border-ink-900/20 px-3 py-2 text-ink-950" />
        </div>

        <div>
          <button type="button" onClick={loadSlots} disabled={loadingSlots} className="rounded-lg bg-ink-900/10 border border-ink-900/20 px-4 py-2 text-sm font-medium text-ink-950 hover:bg-ink-900/20">
            {loadingSlots ? "Loading…" : "Show available slots (next 2 weeks)"}
          </button>
          {slots.length > 0 && (
            <div className="mt-3">
              <label className="block text-sm font-medium text-ink-950 mb-2">Choose a time</label>
              <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto">
                {slots.map((s) => (
                  <button
                    key={s.start}
                    type="button"
                    onClick={() => setSelectedSlot(s)}
                    className={`rounded-lg border px-3 py-2 text-sm ${selectedSlot?.start === s.start ? "border-brand-500 bg-brand-50 text-brand-800" : "border-ink-900/20 text-ink-800 hover:bg-ink-900/10"}`}
                  >
                    {formatSlot(s)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-ink-950">Notes (optional)</label>
          <textarea id="notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1 block w-full rounded-lg border border-ink-900/20 px-3 py-2 text-ink-950" />
        </div>

        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button type="submit" disabled={submitting || !selectedSlot} className="rounded-full bg-brand-500 text-white px-6 py-3 font-medium hover:bg-brand-600 disabled:opacity-50">
          {submitting ? "Submitting…" : "Request booking"}
        </button>
      </form>
    </div>
  );
}
