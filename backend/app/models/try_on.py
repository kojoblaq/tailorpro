"""Virtual try-on result (customer photo + design -> fitted image)."""
from sqlalchemy import String, Integer, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, TimestampMixin


class TryOnResult(Base, TimestampMixin):
    __tablename__ = "try_on_results"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    customer_photo_key: Mapped[str] = mapped_column(String(512), nullable=False)
    customer_photo_url: Mapped[str] = mapped_column(String(1024), nullable=False)
    design_media_id: Mapped[int | None] = mapped_column(Integer, nullable=True)  # FK to media optional
    design_image_url: Mapped[str] = mapped_column(String(1024), nullable=False)
    result_key: Mapped[str] = mapped_column(String(512), nullable=False)
    result_url: Mapped[str] = mapped_column(String(1024), nullable=False)
    session_id: Mapped[str | None] = mapped_column(String(64), nullable=True)  # optional client id for rate limit
