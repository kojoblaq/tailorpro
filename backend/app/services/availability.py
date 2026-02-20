"""Compute available booking slots (business hours minus existing bookings)."""
from datetime import datetime, timezone, timedelta

from sqlalchemy import select, and_

from app.core.config import settings
from app.models.booking import Booking


def _parse_weekdays() -> set[int]:
    return set(int(x.strip()) for x in settings.booking_weekdays.split(",") if x.strip())


def get_available_slots(
    from_date: datetime,
    to_date: datetime,
) -> list[tuple[datetime, datetime]]:
    """Return list of (start, end) slot datetimes in business hours (no DB)."""
    from_date = from_date.replace(tzinfo=from_date.tzinfo or timezone.utc)
    to_date = to_date.replace(tzinfo=to_date.tzinfo or timezone.utc)
    slot_delta = timedelta(minutes=settings.booking_slot_duration_minutes)
    weekdays = _parse_weekdays()
    out: list[tuple[datetime, datetime]] = []
    current = from_date.replace(hour=settings.booking_hour_start, minute=0, second=0, microsecond=0)
    if current < from_date:
        current = from_date
    end_of_day = current.replace(hour=settings.booking_hour_end, minute=0, second=0, microsecond=0)
    if end_of_day <= current:
        end_of_day = (current + timedelta(days=1)).replace(hour=settings.booking_hour_end, minute=0, second=0, microsecond=0)

    while current < to_date:
        if current.hour >= settings.booking_hour_end:
            current = (current + timedelta(days=1)).replace(
                hour=settings.booking_hour_start, minute=0, second=0, microsecond=0
            )
            end_of_day = current.replace(hour=settings.booking_hour_end, minute=0, second=0, microsecond=0)
            continue
        if current.weekday() not in weekdays:
            current = (current + timedelta(days=1)).replace(
                hour=settings.booking_hour_start, minute=0, second=0, microsecond=0
            )
            end_of_day = current.replace(hour=settings.booking_hour_end, minute=0, second=0, microsecond=0)
            continue
        slot_end = current + slot_delta
        if slot_end > end_of_day:
            current = (current + timedelta(days=1)).replace(
                hour=settings.booking_hour_start, minute=0, second=0, microsecond=0
            )
            end_of_day = current.replace(hour=settings.booking_hour_end, minute=0, second=0, microsecond=0)
            continue
        if current >= from_date and slot_end <= to_date:
            out.append((current, slot_end))
        current = slot_end

    return out


async def filter_booked_slots(
    db,
    slots: list[tuple[datetime, datetime]],
) -> list[tuple[datetime, datetime]]:
    """Remove slots that overlap any existing booking (status not cancelled)."""
    if not slots:
        return []
    # Load all bookings that overlap the slot range
    min_start = min(s[0] for s in slots)
    max_end = max(s[1] for s in slots)
    r = await db.execute(
        select(Booking).where(
            and_(
                Booking.slot_start < max_end,
                Booking.slot_end > min_start,
                Booking.status != "cancelled",
            )
        )
    )
    booked = r.scalars().all()
    result = []
    for start, end in slots:
        overlap = any(
            start < b.slot_end and end > b.slot_start
            for b in booked
        )
        if not overlap:
            result.append((start, end))
    return result
