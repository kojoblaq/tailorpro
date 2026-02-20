"""Admin: list and update bookings."""
from datetime import datetime

from fastapi import APIRouter, HTTPException, status, Query
from sqlalchemy import select

from app.core.deps import DbSession, CurrentAdmin
from app.models.booking import Booking
from app.schemas.booking import BookingOut, BookingUpdate
from app.services.email import send_booking_confirmed

router = APIRouter(prefix="/admin/bookings", tags=["admin-bookings"])


@router.get("", response_model=list[BookingOut])
async def list_bookings(
    db: DbSession,
    admin: CurrentAdmin,
    status_filter: str | None = Query(None, alias="status"),
    from_date: str | None = Query(None),
    to_date: str | None = Query(None),
):
    q = select(Booking).order_by(Booking.slot_start.desc())
    if status_filter:
        q = q.where(Booking.status == status_filter)
    if from_date:
        try:
            fd = datetime.fromisoformat(from_date.replace("Z", "+00:00"))
            q = q.where(Booking.slot_start >= fd)
        except ValueError:
            pass
    if to_date:
        try:
            td = datetime.fromisoformat(to_date.replace("Z", "+00:00"))
            q = q.where(Booking.slot_end <= td)
        except ValueError:
            pass
    r = await db.execute(q)
    return [BookingOut.model_validate(b) for b in r.scalars().all()]


@router.get("/{booking_id}", response_model=BookingOut)
async def get_booking(db: DbSession, admin: CurrentAdmin, booking_id: int):
    r = await db.execute(select(Booking).where(Booking.id == booking_id))
    b = r.scalar_one_or_none()
    if not b:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found")
    return BookingOut.model_validate(b)


@router.patch("/{booking_id}", response_model=BookingOut)
async def update_booking(db: DbSession, admin: CurrentAdmin, booking_id: int, payload: BookingUpdate):
    r = await db.execute(select(Booking).where(Booking.id == booking_id))
    b = r.scalar_one_or_none()
    if not b:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found")
    data = payload.model_dump(exclude_unset=True)
    for k, v in data.items():
        setattr(b, k, v)
    await db.flush()
    await db.refresh(b)
    if b.status == "confirmed":
        send_booking_confirmed(b)
    return BookingOut.model_validate(b)
