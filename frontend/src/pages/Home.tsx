import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="overflow-hidden">
      {/* Hero: bold, colorful, men's wear */}
      <section className="relative min-h-[85vh] flex items-center">
        <div className="absolute inset-0 bg-gradient-to-br from-burgundy-900/20 via-gold-500/10 to-teal-800/20" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_70%_20%,rgba(202,138,4,0.25),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_20%_80%,rgba(14,116,144,0.2),transparent)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="max-w-2xl">
            <p className="text-burgundy-600 font-display font-semibold uppercase tracking-[0.2em] text-sm mb-4">Bespoke Men&apos;s Tailoring</p>
            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl xl:text-7xl text-ink-950 tracking-tight leading-[1.05]">
              Cut for <span className="gradient-text">you</span>.
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-ink-800 max-w-lg leading-relaxed">
              Suits, blazers, shirts & kaftans — tailored to your measure. From consultation to final stitch.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                to="/try-on"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-burgundy-600 to-burgundy-700 text-white px-7 py-3.5 font-semibold shadow-lg shadow-burgundy-500/30 hover:from-burgundy-700 hover:to-burgundy-800 transition-all"
              >
                Virtual Try-On
              </Link>
              <Link
                to="/services"
                className="inline-flex rounded-full border-2 border-ink-950 text-ink-950 px-7 py-3.5 font-semibold hover:bg-ink-950 hover:text-[var(--cream)] transition"
              >
                View Services
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Services strip: colorful cards */}
      <section className="relative border-y border-ink-900/10 bg-gradient-to-r from-amber-50/80 via-[var(--cream)] to-teal-50/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <h2 className="font-display font-bold text-2xl lg:text-3xl text-ink-950">Our work</h2>
              <p className="mt-2 text-ink-800 max-w-md">Bespoke suits, sharp blazers, dress shirts & elegant kaftans — see what we create.</p>
            </div>
            <Link
              to="/portfolio"
              className="inline-flex rounded-full bg-teal-600 text-white px-6 py-3 font-medium hover:bg-teal-700 transition shadow-lg shadow-teal-500/25"
            >
              See portfolio
            </Link>
          </div>
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Suits", color: "bg-burgundy-500/90" },
              { label: "Blazers", color: "bg-gold-500/90" },
              { label: "Shirts", color: "bg-teal-500/90" },
              { label: "Kaftans", color: "bg-emerald-600/90" },
            ].map((item, i) => (
              <div key={item.label} className={`aspect-[4/3] rounded-2xl ${item.color} flex items-end p-4 text-white font-display font-bold text-lg shadow-xl`}>
                {item.label}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Book CTA */}
      <section id="book" className="relative border-t border-ink-900/10 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gold-400/15 via-transparent to-burgundy-500/15" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="max-w-xl">
            <h2 className="font-display font-bold text-2xl lg:text-3xl text-ink-950">Book a consultation</h2>
            <p className="mt-3 text-ink-800">Fitting, measurement, or grooming — pick a slot and we&apos;ll confirm.</p>
            <Link
              to="/book"
              className="mt-6 inline-flex rounded-full bg-gradient-to-r from-gold-500 to-amber-500 text-ink-950 px-6 py-3 font-semibold hover:from-gold-600 hover:to-amber-600 transition shadow-lg shadow-gold-500/30"
            >
              Choose a slot
            </Link>
          </div>
        </div>
      </section>

      {/* Contact footer strip */}
      <section id="contact" className="border-t border-ink-900/10 bg-gradient-to-r from-ink-950 via-burgundy-950 to-ink-950 text-[var(--cream)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <h2 className="font-display font-bold text-2xl">Get in touch</h2>
            <p className="text-[var(--cream)]/80 max-w-md">Ready for a fitting? Book a consultation or start an order — we&apos;ll guide you through.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
