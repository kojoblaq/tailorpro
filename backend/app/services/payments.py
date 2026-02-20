"""Create payment links (Stripe USD, Paystack GHS). Update order on webhook."""
from decimal import Decimal

from app.core.config import settings


def create_stripe_checkout_url(
    order_id: int,
    amount_cents: int,
    customer_email: str,
    success_url: str,
    cancel_url: str,
) -> str | None:
    if not settings.stripe_secret_key or amount_cents <= 0:
        return None
    try:
        import stripe
        stripe.api_key = settings.stripe_secret_key
        session = stripe.checkout.Session.create(
            payment_method_types=["card"],
            line_items=[{
                "price_data": {
                    "currency": "usd",
                    "unit_amount": amount_cents,
                    "product_data": {"name": f"Order #{order_id}", "description": "Tailor Pro order"},
                },
                "quantity": 1,
            }],
            mode="payment",
            success_url=success_url,
            cancel_url=cancel_url,
            customer_email=customer_email,
            metadata={"order_id": str(order_id)},
        )
        return session.url
    except Exception:
        return None


def create_paystack_payment_url(
    order_id: int,
    amount_cents: int,
    customer_email: str,
    callback_url: str,
) -> str | None:
    if not settings.paystack_secret_key or amount_cents <= 0:
        return None
    try:
        import httpx
        # Paystack amount is in pesewas (GHS * 100) or kobo; 1 GHS = 100 pesewas, so amount_cents here = pesewas if we pass GHS
        r = httpx.post(
            "https://api.paystack.co/transaction/initialize",
            json={
                "email": customer_email,
                "amount": amount_cents,  # in pesewas (GHS * 100)
                "callback_url": callback_url,
                "metadata": {"order_id": order_id},
            },
            headers={"Authorization": f"Bearer {settings.paystack_secret_key}", "Content-Type": "application/json"},
            timeout=10.0,
        )
        r.raise_for_status()
        data = r.json()
        if data.get("status") and data.get("data", {}).get("authorization_url"):
            return data["data"]["authorization_url"]
        return None
    except Exception:
        return None


def verify_stripe_webhook(payload: bytes, sig: str) -> dict | None:
    if not settings.stripe_webhook_secret:
        return None
    try:
        import stripe
        stripe.api_key = settings.stripe_secret_key
        event = stripe.Webhook.construct_event(payload, sig, settings.stripe_webhook_secret)
        return event
    except Exception:
        return None


def verify_paystack_webhook(payload: dict) -> dict | None:
    # Paystack sends reference in payload; verification is done by fetching transaction
    return payload if payload else None
