import { useEffect, useState } from "react";
import { useAuth } from "../../lib/auth";
import { adminApi, type OrderType } from "../../lib/api";

const STATUS_OPTIONS = ["pending", "cutting", "stitching", "fitting", "finishing", "ready"];

export default function AdminOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<OrderType[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState<OrderType | null>(null);
  const [status, setStatus] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const api = token ? adminApi(token) : null;

  useEffect(() => {
    if (!api) return;
    const params = statusFilter ? { status: statusFilter } : undefined;
    api.getOrders(params).then(setOrders).finally(() => setLoading(false));
  }, [token, statusFilter]);

  async function saveStatus() {
    if (!api || !selected) return;
    setError(null);
    try {
      const updated = await api.updateOrder(selected.id, { status: status || selected.status });
      setOrders((prev) => prev.map((o) => (o.id === selected.id ? updated : o)));
      setSelected(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    }
  }

  async function requestPayment(order: OrderType) {
    if (!api) return;
    const amt = paymentAmount ? parseFloat(paymentAmount) : (order.amount != null ? Number(order.amount) : null);
    if (amt == null || amt <= 0) {
      setSelected(order);
      setPaymentAmount("");
      return;
    }
    setPaymentLoading(true);
    setError(null);
    try {
      const res = await api.createOrderPaymentLink(order.id, { amount: amt });
      if (res.url) window.open(res.url, "_blank");
      setPaymentAmount("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment link failed");
    } finally {
      setPaymentLoading(false);
    }
  }

  if (!api) return null;

  function formatDate(s: string) {
    return new Date(s).toLocaleDateString(undefined, { dateStyle: "medium" });
  }

  return (
    <div>
      <h1 className="font-display font-bold text-2xl text-white">Orders</h1>
      <p className="mt-1 text-white/60">View and update order status.</p>

      {error && <p className="mt-4 text-red-400 text-sm" role="alert">{error}</p>}
      <div className="mt-6">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-white">
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="mt-8 text-white/60">Loading…</p>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium text-white">#{o.id} · {o.customer_name}</p>
                  <p className="text-sm text-white/60">{o.customer_email}</p>
                  <p className="text-sm text-white/80 mt-1">Service ID: {o.service_id ?? "—"} · {o.delivery_or_pickup ?? "—"} · {o.currency}</p>
                  <p className="text-sm text-white/60 mt-1">Status: {o.status} · Payment: {o.payment_status ?? "—"} · {formatDate(o.created_at)}</p>
                  {o.inspiration_urls?.length ? (
                    <p className="text-sm text-white/60 mt-1">{o.inspiration_urls.length} inspiration image(s)</p>
                  ) : null}
                  {o.inspiration_notes && <p className="text-sm text-white/70 mt-1 truncate max-w-md">{o.inspiration_notes}</p>}
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => { setSelected(o); setStatus(o.status); }} className="text-sm text-brand-400 hover:text-brand-300">Update status</button>
                  <button type="button" onClick={() => { setSelected(o); setPaymentAmount(o.amount != null ? String(o.amount) : ""); }} className="text-sm text-white/80 hover:text-white">Request payment</button>
                </div>
              </div>
              {selected?.id === o.id && (
                <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
                  <div className="flex gap-2 items-center flex-wrap">
                    <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-white">
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <button type="button" onClick={saveStatus} className="rounded-lg bg-brand-500 px-4 py-2 text-white text-sm">Save</button>
                    <span className="text-white/50 text-sm">or request payment (set amount first on order):</span>
                    <input type="number" step="0.01" placeholder="Amount" value={selected.id === o.id ? paymentAmount : ""} onChange={(e) => setPaymentAmount(e.target.value)} className="rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-white w-24" />
                    <button type="button" onClick={() => requestPayment(o)} disabled={paymentLoading} className="rounded-lg border border-white/20 px-4 py-2 text-white/80 text-sm">Get payment link</button>
                    <button type="button" onClick={() => setSelected(null)} className="rounded-lg border border-white/20 px-4 py-2 text-white/80 text-sm">Cancel</button>
                  </div>
                </div>
              )}
            </div>
          ))}
          {orders.length === 0 && <p className="text-white/60">No orders.</p>}
        </div>
      )}
    </div>
  );
}
