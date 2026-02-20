from datetime import datetime
from pydantic import BaseModel, EmailStr


class SlotOut(BaseModel):
    start: datetime
    end: datetime


class BookingCreate(BaseModel):
    customer_name: str
    customer_email: EmailStr
    customer_phone: str | None = None
    booking_type: str
    slot_start: datetime
    slot_end: datetime
    notes: str | None = None


class BookingOut(BaseModel):
    id: int
    customer_name: str
    customer_email: str
    customer_phone: str | None
    booking_type: str
    slot_start: datetime
    slot_end: datetime
    status: str
    google_meet_link: str | None
    notes: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


class BookingUpdate(BaseModel):
    status: str | None = None
    google_meet_link: str | None = None
    notes: str | None = None
