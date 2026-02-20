"""Admin CMS: CRUD for services and pricing."""
from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select

from app.core.deps import DbSession, CurrentAdmin
from app.models.service import Service
from app.schemas.service import ServiceOut, ServiceCreate, ServiceUpdate

router = APIRouter(prefix="/admin/services", tags=["admin-services"])


@router.get("", response_model=list[ServiceOut])
async def list_services(db: DbSession, admin: CurrentAdmin):
    r = await db.execute(select(Service).order_by(Service.sort_order, Service.id))
    return [ServiceOut.model_validate(s) for s in r.scalars().all()]


@router.post("", response_model=ServiceOut)
async def create_service(db: DbSession, admin: CurrentAdmin, payload: ServiceCreate):
    existing = await db.execute(select(Service).where(Service.slug == payload.slug))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Slug already exists")
    svc = Service(**payload.model_dump())
    db.add(svc)
    await db.flush()
    await db.refresh(svc)
    return ServiceOut.model_validate(svc)


@router.get("/{service_id}", response_model=ServiceOut)
async def get_service(db: DbSession, admin: CurrentAdmin, service_id: int):
    r = await db.execute(select(Service).where(Service.id == service_id))
    s = r.scalar_one_or_none()
    if not s:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Service not found")
    return ServiceOut.model_validate(s)


@router.patch("/{service_id}", response_model=ServiceOut)
async def update_service(db: DbSession, admin: CurrentAdmin, service_id: int, payload: ServiceUpdate):
    r = await db.execute(select(Service).where(Service.id == service_id))
    s = r.scalar_one_or_none()
    if not s:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Service not found")
    data = payload.model_dump(exclude_unset=True)
    for k, v in data.items():
        setattr(s, k, v)
    await db.flush()
    await db.refresh(s)
    return ServiceOut.model_validate(s)


@router.delete("/{service_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_service(db: DbSession, admin: CurrentAdmin, service_id: int):
    r = await db.execute(select(Service).where(Service.id == service_id))
    s = r.scalar_one_or_none()
    if not s:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Service not found")
    await db.delete(s)
    return None
