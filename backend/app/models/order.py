"""Customer orders (no login)."""
from decimal import Decimal
from sqlalchemy import String, Text, Numeric, Integer, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, TimestampMixin


class Order(Base, TimestampMixin):
    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    customer_id: Mapped[int | None] = mapped_column(ForeignKey("customers.id"), nullable=True)
    service_id: Mapped[int | None] = mapped_column(ForeignKey("services.id"), nullable=True)
    # Snapshot for no-login: store name, email, phone, country on order
    customer_name: Mapped[str] = mapped_column(String(255), nullable=False)
    customer_email: Mapped[str] = mapped_column(String(255), nullable=False)
    customer_phone: Mapped[str | None] = mapped_column(String(64), nullable=True)
    customer_country: Mapped[str | None] = mapped_column(String(2), nullable=True)
    inspiration_urls: Mapped[list | None] = mapped_column(JSONB, nullable=True)  # uploaded image URLs
    inspiration_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    measurement_method: Mapped[str | None] = mapped_column(String(64), nullable=True)  # manual, upload, book_visit
    measurement_json: Mapped[dict | None] = mapped_column(JSONB, nullable=True)
    delivery_or_pickup: Mapped[str | None] = mapped_column(String(32), nullable=True)
    currency: Mapped[str] = mapped_column(String(3), default="USD")
    amount: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True)
    deposit_percent: Mapped[int | None] = mapped_column(Integer, nullable=True)
    status: Mapped[str] = mapped_column(String(64), default="pending")  # cutting, stitching, fitting, finishing, ready
    payment_status: Mapped[str | None] = mapped_column(String(32), nullable=True)
