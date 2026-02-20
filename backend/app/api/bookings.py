"""Public booking: available slots and create booking."""
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, status, Request

from app.core.deps import DbSession
from app.core.limiter import limiter
from app.models.booking import Booking
from app.schemas.booking import BookingCreate, BookingOut, SlotOut
from app.services.availability import get_available_slots, filter_booked_slots
from app.services.email import send_booking_received

router = APIRouter(prefix="/bookings", tags=["public-bookings"])

BOOKING_TYPES = {"consultation", "measurement", "grooming"}


@router.get("/slots", response_model=list[SlotOut])
async def list_available_slots(db: DbSession, from_date: str, to_date: str):
    try:
        fd = datetime.fromisoformat(from_date.replace("Z", "+00:00")).replace(tzinfo=timezone.utc)
        td = datetime.fromisoformat(to_date.replace("Z", "+00:00")).replace(tzinfo=timezone.utc)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid from_date or to_date (use YYYY-MM-DD)")
    if fd >= td:
        raise HTTPException(status_code=400, detail="from_date must be before to_date")
    raw = get_available_slots(fd, td)
    available = await filter_booked_slots(db, raw)
    return [SlotOut(start=s[0], end=s[1]) for s in available]


@router.post("", response_model=BookingOut)
@limiter.limit("10/minute")
async def create_booking(request: Request, db: DbSession, payload: BookingCreate):
    if payload.booking_type not in BOOKING_TYPES:
        raise HTTPException(status_code=400, detail="booking_type must be consultation, measurement, or grooming")
    if payload.slot_start >= payload.slot_end:
        raise HTTPException(status_code=400, detail="slot_start must be before slot_end")
    slot_start = payload.slot_start if payload.slot_start.tzinfo else payload.slot_start.replace(tzinfo=timezone.utc)
    slot_end = payload.slot_end if payload.slot_end.tzinfo else payload.slot_end.replace(tzinfo=timezone.utc)
    raw = await filter_booked_slots(db, [(slot_start, slot_end)])
    if not raw:
        raise HTTPException(status_code=409, detail="This slot is no longer available")
    booking = Booking(
        customer_name=payload.customer_name,
        customer_email=payload.customer_email,
        customer_phone=payload.customer_phone,
        booking_type=payload.booking_type,
        slot_start=slot_start,
        slot_end=slot_end,
        status="pending",
        notes=payload.notes,
    )
    db.add(booking)
    await db.flush()
    await db.refresh(booking)
    send_booking_received(booking)
    return BookingOut.model_validate(booking)
