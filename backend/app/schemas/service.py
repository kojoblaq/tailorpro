from decimal import Decimal
from pydantic import BaseModel


class ServiceOut(BaseModel):
    id: int
    slug: str
    name: str
    description: str | None
    price_ghs: Decimal | None
    price_usd: Decimal | None
    image_url: str | None
    variants: dict | None
    is_active: bool
    sort_order: int

    model_config = {"from_attributes": True}


class ServiceCreate(BaseModel):
    slug: str
    name: str
    description: str | None = None
    price_ghs: Decimal | None = None
    price_usd: Decimal | None = None
    variants: dict | None = None
    is_active: bool = True
    sort_order: int = 0


class ServiceUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    price_ghs: Decimal | None = None
    price_usd: Decimal | None = None
    image_key: str | None = None
    image_url: str | None = None
    variants: dict | None = None
    is_active: bool | None = None
    sort_order: int | None = None
