import { useEffect, useCallback } from 'react'
import { Outlet, Link, useNavigate } from 'react-router-dom'

export default function PublicLayout() {
  const navigate = useNavigate()

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'a' || e.key === 'A') {
        const win = window as unknown as { __doubleA?: number }
        const prev = win.__doubleA ?? 0
        const now = Date.now()
        if (now - prev < 600) {
          win.__doubleA = 0
          navigate('/admin/login')
        } else {
          win.__doubleA = now
        }
      }
    },
    [navigate]
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  return (
    <div className="min-h-screen flex flex-col bg-[var(--cream)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-ink-950 focus:text-[var(--cream)] focus:rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-400"
      >
        Skip to main content
      </a>
      <header className="sticky top-0 z-50 border-b border-ink-900/10 bg-[var(--cream)]/95 backdrop-blur-md shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16 lg:h-20">
          <Link to="/" className="font-display font-bold text-xl lg:text-2xl text-ink-950 tracking-tight flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-burgundy-500" aria-hidden />
            Tailor Pro
          </Link>
          <nav className="flex items-center gap-6 lg:gap-10">
            <Link to="/portfolio" className="text-sm font-medium text-ink-800 hover:text-burgundy-600 transition">
              Portfolio
            </Link>
            <Link to="/services" className="text-sm font-medium text-ink-800 hover:text-burgundy-600 transition">
              Services
            </Link>
            <Link to="/try-on" className="text-sm font-medium text-ink-800 hover:text-burgundy-600 transition">
              Virtual Try-On
            </Link>
            <Link
              to="/book"
              className="rounded-full bg-gradient-to-r from-burgundy-600 to-burgundy-700 text-white px-5 py-2.5 text-sm font-semibold hover:from-burgundy-700 hover:to-burgundy-800 transition shadow-md"
            >
              Book
            </Link>
          </nav>
        </div>
      </header>
      <main id="main-content" className="flex-1" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="border-t border-ink-900/10 bg-gradient-to-r from-ink-950 via-burgundy-950 to-ink-950 text-[var(--cream)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-[var(--cream)]/80">
            © {new Date().getFullYear()} Tailor Pro · Bespoke & Ready
          </p>
          <div className="flex items-center gap-6">
            <a href="/#contact" className="text-sm text-[var(--cream)]/80 hover:text-gold-300 transition">
              Contact
            </a>
            <Link
              to="/admin/login"
              className="text-[var(--cream)]/40 hover:text-[var(--cream)]/70 text-xs transition cursor-pointer"
              aria-label="Admin"
            >
              ·
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
