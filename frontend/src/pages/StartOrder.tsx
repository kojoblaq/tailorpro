import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { publicApi, type Service } from "../lib/api";

const STEPS = ["Contact", "Service & inspiration", "Measurements", "Delivery"];
const MEASUREMENT_OPTIONS = [
  { value: "manual", label: "I'll enter my measurements below" },
  { value: "upload", label: "I'll upload a measurement card later" },
  { value: "book_visit", label: "Book an in-shop measurement" },
];
const DELIVERY_OPTIONS = [
  { value: "delivery", label: "Delivery" },
  { value: "pickup", label: "Pickup" },
];

// Men's tailoring measurements with hints (how to take each). Video demo is one shared embed below.
const MEASUREMENTS: { id: string; label: string; unit: string; hint: string }[] = [
  { id: "chest_cm", label: "Chest", unit: "cm", hint: "Around the fullest part of chest, under arms. Keep tape horizontal." },
  { id: "waist_cm", label: "Waist", unit: "cm", hint: "Natural waist (where you bend). Don't suck in." },
  { id: "hip_cm", label: "Hip", unit: "cm", hint: "Around the fullest part of the hip." },
  { id: "shoulder_cm", label: "Shoulder width", unit: "cm", hint: "From shoulder point to shoulder point (bone to bone)." },
  { id: "sleeve_cm", label: "Sleeve length", unit: "cm", hint: "From shoulder point down to where you want the cuff." },
  { id: "neck_cm", label: "Neck", unit: "cm", hint: "Around the neck, below the Adam's apple." },
  { id: "inseam_cm", label: "Inseam", unit: "cm", hint: "From crotch down inner leg to desired hem." },
  { id: "bicep_cm", label: "Bicep (optional)", unit: "cm", hint: "Around the fullest part of the upper arm." },
];

// One video: how to take your measurements (men's suit). Embed ID from YouTube.
const MEASUREMENT_VIDEO_ID = "KkiQH9msHaU"; // "How To: Take Your Own Measurements for a Suit"

export default function StartOrder() {
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(1);
  const [services, setServices] = useState<Service[]>([]);
  const [serviceId, setServiceId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [inspirationFiles, setInspirationFiles] = useState<File[]>([]);
  const [inspirationUrls, setInspirationUrls] = useState<string[]>([]);
  const [inspirationNotes, setInspirationNotes] = useState("");
  const [measurementMethod, setMeasurementMethod] = useState("manual");
  const [measurementValues, setMeasurementValues] = useState<Record<string, string>>({});
  const [deliveryOrPickup, setDeliveryOrPickup] = useState("");
  const [currency, setCurrency] = useState<"GHS" | "USD">("USD");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    publicApi.getServices().then(setServices).catch(() => setServices([]));
  }, []);
  useEffect(() => {
    const s = searchParams.get("service");
    if (s) setServiceId(parseInt(s, 10));
  }, [searchParams]);

  function setMeasurement(key: string, value: string) {
    setMeasurementValues((prev) => ({ ...prev, [key]: value }));
  }

  async function uploadInspiration() {
    if (inspirationFiles.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      const res = await publicApi.uploadOrderInspiration(inspirationFiles);
      setInspirationUrls((prev) => [...prev, ...res.urls]);
      setInspirationFiles([]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const measurementJson: Record<string, unknown> = {};
      if (measurementMethod === "manual") {
        MEASUREMENTS.forEach((m) => {
          const v = measurementValues[m.id]?.trim();
          if (v) measurementJson[m.id] = parseFloat(v) || v;
        });
      }
      await publicApi.createOrder({
        service_id: serviceId ?? undefined,
        customer_name: name,
        customer_email: email,
        customer_phone: phone || undefined,
        customer_country: country || undefined,
        inspiration_urls: inspirationUrls.length ? inspirationUrls : undefined,
        inspiration_notes: inspirationNotes || undefined,
        measurement_method: measurementMethod || undefined,
        measurement_json: Object.keys(measurementJson).length ? measurementJson : undefined,
        delivery_or_pickup: deliveryOrPickup || undefined,
        currency,
      });
      setSuccess(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Order failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-16 text-center">
        <h1 className="font-display font-bold text-3xl text-ink-950 stitch-headline">Order received</h1>
        <p className="mt-4 text-ink-800 max-w-md">We will confirm and share next steps by email.</p>
        <Link to="/services" className="mt-8 inline-flex rounded-full bg-burgundy-600 text-white px-6 py-3 font-semibold hover:bg-burgundy-700 transition">Back to services</Link>
      </div>
    );
  }

  const heroImage = "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=1600&q=85";

  return (
    <div className="min-h-screen">
      {/* Hero: image + overlay, stitch headline. Add a <video> with local/CDN MP4 for a livelier loop. */}
      <section className="relative h-[42vh] min-h-[280px] flex items-end justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImage} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/30 to-transparent" />
        </div>
        <div className="relative w-full max-w-4xl mx-auto px-4 pb-12 text-center">
          <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-white drop-shadow-lg">
            <span className="stitch-chars">
              {"Start your order".split("").map((c, i) => (
                <span key={i}>{c === " " ? "\u00A0" : c}</span>
              ))}
            </span>
          </h1>
          <p className="mt-3 text-white/90 text-lg font-medium">Bespoke fit starts with your measurements.</p>
        </div>
      </section>

      {/* Step progress */}
      <div className="sticky top-0 z-40 border-b border-ink-900/10 bg-[var(--cream)]/95 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 py-3 flex flex-wrap justify-center gap-2 sm:gap-4">
          {STEPS.map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(i + 1)}
              className={`text-sm font-medium px-3 py-1.5 rounded-full transition ${step === i + 1 ? "bg-burgundy-600 text-white" : "text-ink-700 hover:bg-ink-900/10"}`}
            >
              {i + 1}. {label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <form onSubmit={handleSubmit} className="space-y-10">
          {/* Step 1: Contact */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="font-display font-bold text-2xl text-ink-950 stitch-headline">Your details</h2>
              <p className="text-ink-800">We’ll use this to confirm your order and get in touch.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-ink-950">Name *</label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 block w-full rounded-xl border border-ink-900/20 px-4 py-2.5 text-ink-950 focus:ring-2 focus:ring-burgundy-500 focus:border-burgundy-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-ink-950">Email *</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1 block w-full rounded-xl border border-ink-900/20 px-4 py-2.5 text-ink-950 focus:ring-2 focus:ring-burgundy-500 focus:border-burgundy-500" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-ink-950">Phone</label>
                  <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 block w-full rounded-xl border border-ink-900/20 px-4 py-2.5 text-ink-950 focus:ring-2 focus:ring-burgundy-500 focus:border-burgundy-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-ink-950">Country</label>
                  <input type="text" value={country} onChange={(e) => setCountry(e.target.value)} placeholder="e.g. GH, US" className="mt-1 block w-full rounded-xl border border-ink-900/20 px-4 py-2.5 text-ink-950 focus:ring-2 focus:ring-burgundy-500 focus:border-burgundy-500" />
                </div>
              </div>
              <button type="button" onClick={() => setStep(2)} className="rounded-full bg-burgundy-600 text-white px-6 py-3 font-semibold hover:bg-burgundy-700 transition">Next: Service & inspiration</button>
            </div>
          )}

          {/* Step 2: Service + Inspiration */}
          {step === 2 && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="font-display font-bold text-2xl text-ink-950 stitch-headline step-2">Service & inspiration</h2>
              <div>
                <label className="block text-sm font-semibold text-ink-950">Service (optional)</label>
                <select value={serviceId ?? ""} onChange={(e) => setServiceId(e.target.value ? Number(e.target.value) : null)} className="mt-1 block w-full rounded-xl border border-ink-900/20 px-4 py-2.5 text-ink-950 focus:ring-2 focus:ring-burgundy-500">
                  <option value="">— Select —</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-ink-950">Inspiration images</label>
                <input type="file" accept="image/*" multiple onChange={(e) => setInspirationFiles(Array.from(e.target.files ?? []))} className="mt-1 block w-full text-sm text-ink-800 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-burgundy-600 file:text-white file:font-semibold hover:file:bg-burgundy-700" />
                {inspirationFiles.length > 0 && (
                  <button type="button" onClick={uploadInspiration} disabled={uploading} className="mt-2 rounded-xl bg-ink-900/10 border border-ink-900/20 px-4 py-2 text-sm font-medium text-ink-950">{uploading ? "Uploading…" : "Upload"}</button>
                )}
                {inspirationUrls.length > 0 && <p className="mt-2 text-sm text-ink-700">{inspirationUrls.length} image(s) uploaded.</p>}
                <label className="block text-sm font-semibold text-ink-950 mt-3">Inspiration notes</label>
                <textarea value={inspirationNotes} onChange={(e) => setInspirationNotes(e.target.value)} rows={2} placeholder="Fabric, style, reference..." className="mt-1 block w-full rounded-xl border border-ink-900/20 px-4 py-2.5 text-ink-950 focus:ring-2 focus:ring-burgundy-500" />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(1)} className="rounded-full border-2 border-ink-900/20 text-ink-950 px-6 py-3 font-semibold hover:bg-ink-900/5 transition">Back</button>
                <button type="button" onClick={() => setStep(3)} className="rounded-full bg-burgundy-600 text-white px-6 py-3 font-semibold hover:bg-burgundy-700 transition">Next: Measurements</button>
              </div>
            </div>
          )}

          {/* Step 3: Measurements + video demo */}
          {step === 3 && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="font-display font-bold text-2xl text-ink-950 stitch-headline step-3">Measurements</h2>
              <p className="text-ink-800">Watch the video below, then enter your measurements. We use these for a perfect fit.</p>

              {/* Video demo: how to take measurements */}
              <div className="rounded-2xl overflow-hidden border border-ink-900/10 bg-ink-900/5 shadow-lg">
                <div className="aspect-video">
                  <iframe
                    title="How to take your measurements for a suit"
                    src={`https://www.youtube.com/embed/${MEASUREMENT_VIDEO_ID}?rel=0`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                  />
                </div>
                <p className="p-4 text-sm text-ink-800 font-medium">How to take your own measurements for a suit — follow along, then fill in the fields below.</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-ink-950">Measurement method</label>
                <div className="mt-2 space-y-2">
                  {MEASUREMENT_OPTIONS.map((o) => (
                    <label key={o.value} className="flex items-center gap-3 cursor-pointer">
                      <input type="radio" name="measurement" value={o.value} checked={measurementMethod === o.value} onChange={() => setMeasurementMethod(o.value)} className="rounded-full border-ink-900/30 text-burgundy-600 focus:ring-burgundy-500" />
                      <span className="text-ink-800">{o.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {measurementMethod === "manual" && (
                <div className="space-y-4">
                  <p className="text-sm text-ink-700">Enter measurements in cm. Leave blank if you prefer not to give that measurement now.</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {MEASUREMENTS.map((m) => (
                      <div key={m.id} className="rounded-xl border border-ink-900/10 bg-white p-4">
                        <label className="block text-sm font-semibold text-ink-950">{m.label}</label>
                        <div className="mt-1 flex items-center gap-2">
                          <input
                            type="number"
                            step="0.5"
                            min="0"
                            placeholder={`${m.unit}`}
                            value={measurementValues[m.id] ?? ""}
                            onChange={(e) => setMeasurement(m.id, e.target.value)}
                            className="block w-24 rounded-lg border border-ink-900/20 px-3 py-2 text-ink-950 focus:ring-2 focus:ring-burgundy-500"
                          />
                          <span className="text-sm text-ink-600">{m.unit}</span>
                        </div>
                        <p className="mt-1.5 text-xs text-ink-600">{m.hint}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(2)} className="rounded-full border-2 border-ink-900/20 text-ink-950 px-6 py-3 font-semibold hover:bg-ink-900/5 transition">Back</button>
                <button type="button" onClick={() => setStep(4)} className="rounded-full bg-burgundy-600 text-white px-6 py-3 font-semibold hover:bg-burgundy-700 transition">Next: Delivery</button>
              </div>
            </div>
          )}

          {/* Step 4: Delivery + Currency + Submit */}
          {step === 4 && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="font-display font-bold text-2xl text-ink-950">Delivery & payment</h2>
              <div>
                <label className="block text-sm font-semibold text-ink-950">Delivery or pickup</label>
                <div className="mt-2 flex gap-4">
                  {DELIVERY_OPTIONS.map((o) => (
                    <label key={o.value} className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="delivery" value={o.value} checked={deliveryOrPickup === o.value} onChange={() => setDeliveryOrPickup(o.value)} className="rounded-full border-ink-900/30 text-burgundy-600 focus:ring-burgundy-500" />
                      <span className="text-ink-800">{o.label}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-ink-950">Currency</label>
                <div className="mt-2 flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="currency" value="GHS" checked={currency === "GHS"} onChange={() => setCurrency("GHS")} className="rounded-full border-ink-900/30 text-burgundy-600 focus:ring-burgundy-500" /><span className="text-ink-800">GHS</span></label>
                  <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="currency" value="USD" checked={currency === "USD"} onChange={() => setCurrency("USD")} className="rounded-full border-ink-900/30 text-burgundy-600 focus:ring-burgundy-500" /><span className="text-ink-800">USD</span></label>
                </div>
              </div>
              {error && <p className="text-burgundy-600 text-sm font-medium" role="alert">{error}</p>}
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(3)} className="rounded-full border-2 border-ink-900/20 text-ink-950 px-6 py-3 font-semibold hover:bg-ink-900/5 transition">Back</button>
                <button type="submit" disabled={submitting} className="rounded-full bg-gradient-to-r from-burgundy-600 to-burgundy-700 text-white px-8 py-3 font-semibold hover:from-burgundy-700 hover:to-burgundy-800 disabled:opacity-50 shadow-lg shadow-burgundy-500/25 transition">
                  {submitting ? "Submitting…" : "Submit order"}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
