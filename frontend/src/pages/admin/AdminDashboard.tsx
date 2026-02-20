import { Link } from "react-router-dom";

export default function AdminDashboard() {
  return (
    <div>
      <h1 className="font-display font-bold text-2xl text-white">Dashboard</h1>
      <p className="mt-1 text-white/60">Overview. Wire to API when ready.</p>
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link to="/admin/media" className="rounded-xl border border-white/10 bg-white/5 p-6 hover:bg-white/10 transition">
          <h2 className="font-medium text-white">Media</h2>
          <p className="mt-1 text-sm text-white/60">Upload portfolio and try-on designs.</p>
        </Link>
        <Link to="/admin/services" className="rounded-xl border border-white/10 bg-white/5 p-6 hover:bg-white/10 transition">
          <h2 className="font-medium text-white">Services</h2>
          <p className="mt-1 text-sm text-white/60">Add and edit services and pricing.</p>
        </Link>
        <Link to="/admin/bookings" className="rounded-xl border border-white/10 bg-white/5 p-6 hover:bg-white/10 transition">
          <h2 className="font-medium text-white">Bookings</h2>
          <p className="mt-1 text-sm text-white/60">Confirm slots and add Google Meet links.</p>
        </Link>
        <Link to="/admin/orders" className="rounded-xl border border-white/10 bg-white/5 p-6 hover:bg-white/10 transition">
          <h2 className="font-medium text-white">Orders</h2>
          <p className="mt-1 text-sm text-white/60">View and update order status.</p>
        </Link>
        <Link to="/admin/reports" className="rounded-xl border border-white/10 bg-white/5 p-6 hover:bg-white/10 transition">
          <h2 className="font-medium text-white">Reports</h2>
          <p className="mt-1 text-sm text-white/60">Revenue, counts, and CSV export.</p>
        </Link>
      </div>
    </div>
  );
}
