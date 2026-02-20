"""Seed demo data: men's wear services and portfolio/design images (external URLs).
Run from backend: python -m scripts.seed_demo_data
Safe to run multiple times: clears existing seed data by key/url pattern then re-seeds.
"""
import asyncio
import os
import sys

_backend = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if _backend not in sys.path:
    sys.path.insert(0, _backend)

from sqlalchemy import select, delete
from app.db import init_db, async_session_maker
from app.models.service import Service
from app.models.media import Media

# Men's wear–focused Unsplash images (high quality, consistent dimensions where possible)
PORTFOLIO_IMAGES = [
    ("Bespoke navy suit", "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&q=80", "Navy three-piece bespoke suit"),
    ("Classic tuxedo", "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800&q=80", "Black tuxedo, formal occasion"),
    ("Linen blazer", "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&q=80", "Light linen blazer, summer tailoring"),
    ("Burgundy suit", "https://images.unsplash.com/photo-1593030761758-6e2e2b758b5b?w=800&q=80", "Burgundy two-piece suit"),
    ("Double-breasted coat", "https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?w=800&q=80", "Double-breasted overcoat"),
    ("Emerald green suit", "https://images.unsplash.com/photo-1620012253295-c15cc3e0df43?w=800&q=80", "Emerald green tailored suit"),
]

DESIGN_IMAGES = [
    "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=80",
    "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&q=80",
    "https://images.unsplash.com/photo-1593030761758-6e2e2b758b5b?w=600&q=80",
    "https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?w=600&q=80",
    "https://images.unsplash.com/photo-1620012253295-c15cc3e0df43?w=600&q=80",
]

SERVICES_DATA = [
    {
        "slug": "bespoke-suit",
        "name": "Bespoke Suit",
        "description": "Fully tailored suit from premium fabrics. Fitting, multiple consultations, and hand-finished details. The pinnacle of men's tailoring.",
        "price_ghs": 3500,
        "price_usd": 850,
        "image_url": "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&q=80",
        "sort_order": 0,
    },
    {
        "slug": "made-to-measure-blazer",
        "name": "Made-to-Measure Blazer",
        "description": "Custom blazer in your choice of cloth. Ideal for office and smart casual. Single or double breasted.",
        "price_ghs": 1800,
        "price_usd": 420,
        "image_url": "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&q=80",
        "sort_order": 1,
    },
    {
        "slug": "dress-shirts",
        "name": "Dress Shirts",
        "description": "Hand-measured dress shirts in Egyptian cotton or linen. Cuff and collar options to match your style.",
        "price_ghs": 450,
        "price_usd": 95,
        "image_url": "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&q=80",
        "sort_order": 2,
    },
    {
        "slug": "tuxedo-formal",
        "name": "Tuxedo & Formal Wear",
        "description": "Black tie and formal occasions. Peak or shawl lapel, silk facings, and perfect fit.",
        "price_ghs": 4200,
        "price_usd": 980,
        "image_url": "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800&q=80",
        "sort_order": 3,
    },
    {
        "slug": "traditional-kaftan",
        "name": "Traditional Kaftan",
        "description": "Elegant kaftans for ceremonies and special events. Rich fabrics and embroidery options.",
        "price_ghs": 1200,
        "price_usd": 280,
        "image_url": "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&q=80",
        "sort_order": 4,
    },
]


async def seed():
    await init_db()
    async with async_session_maker() as db:
        # Remove existing seed media (keys starting with seed/)
        await db.execute(delete(Media).where(Media.key.like("seed/%")))
        # Remove seed services by slug
        for s in SERVICES_DATA:
            await db.execute(delete(Service).where(Service.slug == s["slug"]))
        await db.commit()

    async with async_session_maker() as db:
        for i, s in enumerate(SERVICES_DATA):
            svc = Service(
                slug=s["slug"],
                name=s["name"],
                description=s["description"],
                price_ghs=s["price_ghs"],
                price_usd=s["price_usd"],
                image_url=s["image_url"],
                sort_order=s["sort_order"],
                is_active=True,
            )
            db.add(svc)
        await db.flush()

        for i, (caption, url, alt) in enumerate(PORTFOLIO_IMAGES):
            m = Media(
                key=f"seed/portfolio/{i+1}",
                url=url,
                filename=f"portfolio-{i+1}.jpg",
                mime_type="image/jpeg",
                size_bytes=0,
                alt_text=alt,
                caption=caption,
                folder="portfolio",
                sort_order=i,
                is_design_for_tryon=False,
            )
            db.add(m)
        for i, url in enumerate(DESIGN_IMAGES):
            m = Media(
                key=f"seed/designs/{i+1}",
                url=url,
                filename=f"design-{i+1}.jpg",
                mime_type="image/jpeg",
                size_bytes=0,
                alt_text=f"Design option {i+1}",
                folder="designs",
                sort_order=i,
                is_design_for_tryon=True,
            )
            db.add(m)
        await db.commit()
    print("Demo data seeded: services and portfolio/design images.")


if __name__ == "__main__":
    asyncio.run(seed())
