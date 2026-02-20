import { Link, useSearchParams } from "react-router-dom";

export default function OrderSuccess() {
  const [params] = useSearchParams();
  const orderId = params.get("order_id");

  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <h1 className="font-display font-bold text-2xl text-ink-950">Payment received</h1>
      <p className="mt-4 text-ink-800">
        Thank you. We will confirm your order{orderId ? ` #${orderId}` : ""} by email.
      </p>
      <Link to="/" className="mt-8 inline-flex rounded-full bg-brand-500 text-white px-5 py-2.5 text-sm font-medium hover:bg-brand-600">
        Back to home
      </Link>
    </div>
  );
}
