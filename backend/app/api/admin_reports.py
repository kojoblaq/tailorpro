"""Admin reports: summary stats and CSV export."""
import csv
import io

from fastapi import APIRouter, Query
from fastapi.responses import StreamingResponse
from sqlalchemy import select, func

from app.core.deps import DbSession, CurrentAdmin
from app.models.booking import Booking
from app.models.order import Order
from app.models.service import Service
from app.schemas.reports import (
    BookingsByStatus,
    OrdersByStatus,
    RevenueByCurrency,
    ReportsSummary,
)

router = APIRouter(prefix="/admin/reports", tags=["admin-reports"])


@router.get("/summary", response_model=ReportsSummary)
async def reports_summary(db: DbSession, admin: CurrentAdmin):
    # Order counts and revenue (paid only)
    orders_count_r = await db.execute(select(func.count(Order.id)))
    orders_count = orders_count_r.scalar() or 0
    rev_r = await db.execute(
        select(Order.currency, func.coalesce(func.sum(Order.amount), 0), func.count(Order.id)).where(
            Order.payment_status == "paid", Order.amount.isnot(None)
        ).group_by(Order.currency)
    )
    revenue = [RevenueByCurrency(currency=r[0], total=float(r[1]), count=r[2]) for r in rev_r.all()]
    orders_by_status_r = await db.execute(select(Order.status, func.count(Order.id)).group_by(Order.status))
    orders_by_status = [OrdersByStatus(status=s[0], count=s[1]) for s in orders_by_status_r.all()]
    # Bookings
    bookings_count_r = await db.execute(select(func.count(Booking.id)))
    bookings_count = bookings_count_r.scalar() or 0
    bookings_by_status_r = await db.execute(select(Booking.status, func.count(Booking.id)).group_by(Booking.status))
    bookings_by_status = [BookingsByStatus(status=s[0], count=s[1]) for s in bookings_by_status_r.all()]
    return ReportsSummary(
        orders_count=orders_count,
        bookings_count=bookings_count,
        revenue=revenue,
        orders_by_status=orders_by_status,
        bookings_by_status=bookings_by_status,
    )


def _order_row(o: Order, service_name: str | None) -> list[str]:
    return [
        str(o.id),
        o.customer_name or "",
        o.customer_email or "",
        o.customer_phone or "",
        o.customer_country or "",
        str(o.service_id) if o.service_id else "",
        service_name or "",
        o.currency or "",
        str(o.amount) if o.amount is not None else "",
        o.payment_status or "",
        o.status or "",
        o.delivery_or_pickup or "",
        o.created_at.isoformat() if o.created_at else "",
    ]


def _booking_row(b: Booking) -> list[str]:
    return [
        str(b.id),
        b.customer_name or "",
        b.customer_email or "",
        b.customer_phone or "",
        b.booking_type or "",
        b.slot_start.isoformat() if b.slot_start else "",
        b.slot_end.isoformat() if b.slot_end else "",
        b.status or "",
        "yes" if b.google_meet_link else "",
        b.created_at.isoformat() if b.created_at else "",
    ]


@router.get("/orders/export")
async def export_orders_csv(db: DbSession, admin: CurrentAdmin, format: str = Query("csv", alias="format")):
    if format != "csv":
        return {"detail": "Only format=csv supported"}
    r = await db.execute(select(Order).order_by(Order.created_at.desc()))
    orders = r.scalars().all()
    service_ids = {o.service_id for o in orders if o.service_id}
    services = {}
    if service_ids:
        svc_r = await db.execute(select(Service).where(Service.id.in_(service_ids)))
        for s in svc_r.scalars().all():
            services[s.id] = s.name
    headers = ["id", "customer_name", "customer_email", "customer_phone", "customer_country", "service_id", "service_name", "currency", "amount", "payment_status", "status", "delivery_or_pickup", "created_at"]
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(headers)
    for o in orders:
        w.writerow(_order_row(o, services.get(o.service_id) if o.service_id else None))
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=orders.csv"},
    )


@router.get("/bookings/export")
async def export_bookings_csv(db: DbSession, admin: CurrentAdmin, format: str = Query("csv", alias="format")):
    if format != "csv":
        return {"detail": "Only format=csv supported"}
    r = await db.execute(select(Booking).order_by(Booking.slot_start.desc()))
    bookings = r.scalars().all()
    headers = ["id", "customer_name", "customer_email", "customer_phone", "booking_type", "slot_start", "slot_end", "status", "has_meet_link", "created_at"]
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(headers)
    for b in bookings:
        w.writerow(_booking_row(b))
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=bookings.csv"},
    )
