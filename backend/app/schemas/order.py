from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, EmailStr


class OrderCreate(BaseModel):
    service_id: int | None = None
    customer_name: str
    customer_email: EmailStr
    customer_phone: str | None = None
    customer_country: str | None = None
    inspiration_urls: list[str] | None = None
    inspiration_notes: str | None = None
    measurement_method: str | None = None  # manual, upload, book_visit
    measurement_json: dict | None = None
    delivery_or_pickup: str | None = None  # delivery, pickup
    currency: str = "USD"


class OrderOut(BaseModel):
    id: int
    service_id: int | None
    customer_name: str
    customer_email: str
    customer_phone: str | None
    customer_country: str | None
    inspiration_urls: list | None
    inspiration_notes: str | None
    measurement_method: str | None
    measurement_json: dict | None
    delivery_or_pickup: str | None
    currency: str
    amount: Decimal | None
    deposit_percent: int | None
    status: str
    payment_status: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


class OrderUpdate(BaseModel):
    status: str | None = None
    payment_status: str | None = None
    amount: Decimal | None = None
    deposit_percent: int | None = None
