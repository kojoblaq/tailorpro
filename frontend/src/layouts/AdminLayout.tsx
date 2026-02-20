import { Outlet, Navigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "../lib/auth";

export default function AdminLayout() {
  const { token, logout } = useAuth();
  const location = useLocation();
  const isLogin = location.pathname === "/admin/login";
  if (!isLogin && !token)
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  if (isLogin) return <Outlet />;
  return (
    <div className="min-h-screen bg-ink-950 text-[var(--cream)]">
      <aside className="fixed left-0 top-0 bottom-0 w-56 border-r border-white/10 flex flex-col">
        <div className="p-4 border-b border-white/10">
          <Link to="/admin/dashboard" className="font-display font-bold text-lg">Tailor Pro Admin</Link>
        </div>
        <nav className="p-2 flex flex-col gap-1">
          <Link to="/admin/dashboard" className="px-3 py-2 rounded-lg text-sm text-white/80 hover:bg-white/10 hover:text-white transition">Dashboard</Link>
          <Link to="/admin/media" className="px-3 py-2 rounded-lg text-sm text-white/80 hover:bg-white/10 hover:text-white transition">Media</Link>
          <Link to="/admin/services" className="px-3 py-2 rounded-lg text-sm text-white/80 hover:bg-white/10 hover:text-white transition">Services</Link>
          <Link to="/admin/bookings" className="px-3 py-2 rounded-lg text-sm text-white/80 hover:bg-white/10 hover:text-white transition">Bookings</Link>
          <Link to="/admin/orders" className="px-3 py-2 rounded-lg text-sm text-white/80 hover:bg-white/10 hover:text-white transition">Orders</Link>
          <Link to="/admin/reports" className="px-3 py-2 rounded-lg text-sm text-white/80 hover:bg-white/10 hover:text-white transition">Reports</Link>
        </nav>
        <div className="mt-auto p-2">
          <Link to="/" className="block px-3 py-2 rounded-lg text-sm text-white/60 hover:bg-white/10">Back to site</Link>
          <button type="button" onClick={logout} className="w-full text-left px-3 py-2 rounded-lg text-sm text-white/60 hover:bg-white/10">Log out</button>
        </div>
      </aside>
      <main className="ml-56 min-h-screen p-6 lg:p-8"><Outlet /></main>
    </div>
  );
}
