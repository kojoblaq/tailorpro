"""Payment webhooks: Stripe and Paystack. Update order payment_status."""
import hmac
import hashlib

from fastapi import APIRouter, Request, HTTPException, status, Header
from sqlalchemy import select

from app.core.config import settings
from app.db import async_session_maker
from app.models.order import Order
from app.services.payments import verify_stripe_webhook

router = APIRouter(prefix="/webhooks", tags=["webhooks"])


def _verify_paystack_signature(payload: bytes, signature: str) -> bool:
    if not settings.paystack_webhook_secret or not signature:
        return False
    expected = hmac.new(
        settings.paystack_webhook_secret.encode("utf-8"),
        payload,
        hashlib.sha512,
    ).hexdigest()
    return hmac.compare_digest(expected, signature)


@router.post("/stripe")
async def stripe_webhook(request: Request, stripe_signature: str | None = Header(None, alias="Stripe-Signature")):
    if not stripe_signature or not settings.stripe_webhook_secret:
        raise HTTPException(status_code=400, detail="Missing signature or webhook secret")
    body = await request.body()
    event = verify_stripe_webhook(body, stripe_signature)
    if not event or event.get("type") != "checkout.session.completed":
        return {"received": True}
    session = event.get("data", {}).get("object", {})
    order_id = session.get("metadata", {}).get("order_id")
    if not order_id:
        return {"received": True}
    async with async_session_maker() as db:
        r = await db.execute(select(Order).where(Order.id == int(order_id)))
        o = r.scalar_one_or_none()
        if o:
            o.payment_status = "paid"
            await db.commit()
    return {"received": True}


@router.post("/paystack")
async def paystack_webhook(request: Request, x_paystack_signature: str | None = Header(None, alias="x-paystack-signature")):
    if not settings.paystack_secret_key:
        raise HTTPException(status_code=400, detail="Paystack not configured")
    payload = await request.body()
    if settings.paystack_webhook_secret and not _verify_paystack_signature(payload, x_paystack_signature or ""):
        raise HTTPException(status_code=401, detail="Invalid Paystack signature")
    import json
    body = json.loads(payload.decode("utf-8"))
    event = body.get("event")
    if event != "charge.success":
        return {"received": True}
    ref = body.get("data", {}).get("reference")
    metadata = body.get("data", {}).get("metadata", {})
    order_id = metadata.get("order_id")
    if not order_id:
        return {"received": True}
    async with async_session_maker() as db:
        r = await db.execute(select(Order).where(Order.id == int(order_id)))
        o = r.scalar_one_or_none()
        if o:
            o.payment_status = "paid"
            await db.commit()
    return {"received": True}
