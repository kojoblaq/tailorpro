"""CMS media (portfolio, gallery, design images for try-on)."""
from sqlalchemy import String, Text, Integer
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, TimestampMixin


class Media(Base, TimestampMixin):
    __tablename__ = "media"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    key: Mapped[str] = mapped_column(String(512), unique=True, index=True, nullable=False)  # S3 key
    url: Mapped[str] = mapped_column(String(1024), nullable=False)  # public or signed URL
    filename: Mapped[str] = mapped_column(String(255), nullable=False)
    mime_type: Mapped[str] = mapped_column(String(128), nullable=False)
    size_bytes: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    alt_text: Mapped[str | None] = mapped_column(String(512), nullable=True)
    caption: Mapped[str | None] = mapped_column(Text, nullable=True)
    folder: Mapped[str | None] = mapped_column(String(128), nullable=True)  # portfolio, designs, gallery
    sort_order: Mapped[int] = mapped_column(Integer, default=0)
    is_design_for_tryon: Mapped[bool] = mapped_column(default=False)  # show in virtual try-on picker
