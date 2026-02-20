"""Create first admin user. Run from backend dir: cd backend && python -m scripts.create_admin"""
import asyncio
import os
import sys

# Ensure backend app is importable
_backend = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if _backend not in sys.path:
    sys.path.insert(0, _backend)

from sqlalchemy import select
from app.core.config import settings
from app.core.security import hash_password
from app.db import async_session_maker, init_db
from app.models.admin import Admin


async def main():
    # Create tables if they don't exist (same as app startup)
    await init_db()
    email = os.environ.get("ADMIN_EMAIL", "admin@tailorpro.com")
    password = os.environ.get("ADMIN_PASSWORD")
    if not password or not password.strip():
        print("ADMIN_PASSWORD must be set in the environment. Example: ADMIN_EMAIL=you@example.com ADMIN_PASSWORD=yourpassword python -m scripts.create_admin")
        sys.exit(1)
    password = password.strip()
    async with async_session_maker() as session:
        existing = await session.execute(select(Admin).where(Admin.email == email))
        if existing.scalar_one_or_none():
            print(f"Admin already exists: {email}")
            return
        admin = Admin(
            email=email,
            password_hash=hash_password(password),
            role="owner",
            full_name="Admin",
        )
        session.add(admin)
        await session.commit()
        print(f"Created admin: {email}. Change password after first login.")


if __name__ == "__main__":
    asyncio.run(main())
