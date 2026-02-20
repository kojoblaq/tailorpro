"""Admin user for CMS (email + password)."""
from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class Admin(Base, TimestampMixin):
    __tablename__ = "admins"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(50), default="staff")  # owner, manager, staff
    full_name: Mapped[str | None] = mapped_column(String(255), nullable=True)

    @classmethod
    async def get_by_id(cls, session, pk: int):
        from sqlalchemy import select
        result = await session.execute(select(cls).where(cls.id == pk))
        return result.scalar_one_or_none()

    @classmethod
    async def get_by_email(cls, session, email: str):
        from sqlalchemy import select
        result = await session.execute(select(cls).where(cls.email == email))
        return result.scalar_one_or_none()
