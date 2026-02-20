import { useEffect, useState } from "react";
import { useAuth } from "../../lib/auth";
import { adminApi, type ReportsSummary } from "../../lib/api";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export default function AdminReports() {
  const { token } = useAuth();
  const [summary, setSummary] = useState<ReportsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [exportError, setExportError] = useState<string | null>(null);
  const api = token ? adminApi(token) : null;

  useEffect(() => {
    if (!api) return;
    api.getReportsSummary().then(setSummary).catch(() => setSummary(null)).finally(() => setLoading(false));
  }, [token]);

  async function downloadCsv(path: string, filename: string) {
    if (!token) return;
    const res = await fetch(`${API_BASE}${path}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) {
      setExportError("Export failed. Try again or check your connection.");
      return;
    }
    setExportError(null);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!api) return null;

  return (
    <div>
      <h1 className="font-display font-bold text-2xl text-white">Reports</h1>
      <p className="mt-1 text-white/60">Summary and CSV export.</p>

      {loading ? (
        <p className="mt-8 text-white/60">Loading…</p>
      ) : summary ? (
        <>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-white/10 bg-white/5 p-6">
              <p className="text-white/60 text-sm">Total orders</p>
              <p className="text-2xl font-bold text-white mt-1">{summary.orders_count}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-6">
              <p className="text-white/60 text-sm">Total bookings</p>
              <p className="text-2xl font-bold text-white mt-1">{summary.bookings_count}</p>
            </div>
            {summary.revenue.map((r) => (
              <div key={r.currency} className="rounded-xl border border-white/10 bg-white/5 p-6">
                <p className="text-white/60 text-sm">Revenue ({r.currency})</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {r.currency} {r.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
                <p className="text-white/50 text-xs mt-1">{r.count} paid orders</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl border border-white/10 bg-white/5 p-6">
              <h2 className="font-medium text-white">Orders by status</h2>
              <ul className="mt-3 space-y-1 text-sm text-white/80">
                {summary.orders_by_status.map((s) => (
                  <li key={s.status}>{s.status}: {s.count}</li>
                ))}
                {summary.orders_by_status.length === 0 && <li className="text-white/50">No orders</li>}
              </ul>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-6">
              <h2 className="font-medium text-white">Bookings by status</h2>
              <ul className="mt-3 space-y-1 text-sm text-white/80">
                {summary.bookings_by_status.map((s) => (
                  <li key={s.status}>{s.status}: {s.count}</li>
                ))}
                {summary.bookings_by_status.length === 0 && <li className="text-white/50">No bookings</li>}
              </ul>
            </div>
          </div>

          {exportError && <p className="text-red-400 text-sm mt-4" role="alert">{exportError}</p>}
          <div className="mt-8 flex flex-wrap gap-4">
            <button type="button" onClick={() => downloadCsv("/admin/reports/orders/export?format=csv", "orders.csv")} className="rounded-lg bg-brand-500 text-white px-4 py-2 text-sm font-medium hover:bg-brand-600">
              Export orders CSV
            </button>
            <button type="button" onClick={() => downloadCsv("/admin/reports/bookings/export?format=csv", "bookings.csv")} className="rounded-lg border border-white/20 text-white px-4 py-2 text-sm font-medium hover:bg-white/10">
              Export bookings CSV
            </button>
          </div>
        </>
      ) : (
        <p className="mt-8 text-white/60">Could not load summary.</p>
      )}
    </div>
  );
}
