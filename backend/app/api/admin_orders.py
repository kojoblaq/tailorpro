"""Admin: list and update orders."""
from fastapi import APIRouter, HTTPException, status, Query, Body
from sqlalchemy import select

from app.core.config import settings
from app.core.deps import DbSession, CurrentAdmin
from app.models.order import Order
from app.schemas.order import OrderOut, OrderUpdate
from app.schemas.payment import PaymentLinkRequest
from app.services.payments import create_stripe_checkout_url, create_paystack_payment_url

router = APIRouter(prefix="/admin/orders", tags=["admin-orders"])


@router.get("", response_model=list[OrderOut])
async def list_orders(
    db: DbSession,
    admin: CurrentAdmin,
    status_filter: str | None = Query(None, alias="status"),
):
    q = select(Order).order_by(Order.created_at.desc())
    if status_filter:
        q = q.where(Order.status == status_filter)
    r = await db.execute(q)
    return [OrderOut.model_validate(o) for o in r.scalars().all()]


@router.get("/{order_id}", response_model=OrderOut)
async def get_order(db: DbSession, admin: CurrentAdmin, order_id: int):
    r = await db.execute(select(Order).where(Order.id == order_id))
    o = r.scalar_one_or_none()
    if not o:
        raise HTTPException(status_code=404, detail="Order not found")
    return OrderOut.model_validate(o)


@router.patch("/{order_id}", response_model=OrderOut)
async def update_order(db: DbSession, admin: CurrentAdmin, order_id: int, payload: OrderUpdate):
    r = await db.execute(select(Order).where(Order.id == order_id))
    o = r.scalar_one_or_none()
    if not o:
        raise HTTPException(status_code=404, detail="Order not found")
    data = payload.model_dump(exclude_unset=True)
    for k, v in data.items():
        setattr(o, k, v)
    await db.flush()
    await db.refresh(o)
    return OrderOut.model_validate(o)


@router.post("/{order_id}/payment-link", response_model=dict)
async def create_order_payment_link(
    db: DbSession,
    admin: CurrentAdmin,
    order_id: int,
    body: PaymentLinkRequest | None = Body(None),
):
    """Create payment link for order. Body: amount (optional), success_url, cancel_url. Uses order.amount/currency if amount not provided."""
    req = body or PaymentLinkRequest()
    r = await db.execute(select(Order).where(Order.id == order_id))
    o = r.scalar_one_or_none()
    if not o:
        raise HTTPException(status_code=404, detail="Order not found")
    amt = req.amount if req.amount is not None else (float(o.amount) if o.amount else None)
    if amt is None or amt <= 0:
        raise HTTPException(status_code=400, detail="Set amount on order or pass amount in body")
    currency = (o.currency or "USD").upper()
    base = settings.api_base_url.rstrip("/").replace("/api", "") or "http://localhost:5173"
    success = req.success_url or f"{base}/order-success?order_id={order_id}"
    cancel = req.cancel_url or f"{base}/start-order"
    if currency == "USD":
        amount_cents = int(round(amt * 100))
        url = create_stripe_checkout_url(order_id, amount_cents, o.customer_email, success, cancel)
    elif currency == "GHS":
        amount_pesewas = int(round(amt * 100))
        url = create_paystack_payment_url(order_id, amount_pesewas, o.customer_email, success)
    else:
        raise HTTPException(status_code=400, detail="Currency must be USD or GHS")
    if not url:
        raise HTTPException(status_code=502, detail="Payment provider not configured or error")
    return {"url": url}
