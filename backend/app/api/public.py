"""Public API: no auth. Portfolio, services, try-on."""
from fastapi import APIRouter, HTTPException, status, UploadFile, File, Form, Request
from sqlalchemy import select

from app.core.deps import DbSession
from app.core.file_type import is_allowed_image_content
from app.core.limiter import limiter
from app.models.media import Media
from app.models.service import Service
from app.schemas.media import MediaOut
from app.schemas.service import ServiceOut
from app.schemas.try_on import TryOnResponse
from app.services.gemini_tryon import run_tryon
from app.services.storage import upload_file as storage_upload, make_key, get_public_url
from app.models.try_on import TryOnResult

router = APIRouter(tags=["public"])


@router.get("/media", response_model=list[MediaOut])
async def list_public_media(db: DbSession, folder: str | None = None, designs_only: bool = False):
    q = select(Media).order_by(Media.sort_order, Media.id.desc())
    if folder:
        q = q.where(Media.folder == folder)
    if designs_only:
        q = q.where(Media.is_design_for_tryon == True)
    r = await db.execute(q)
    return [MediaOut.model_validate(m) for m in r.scalars().all()]


@router.get("/services", response_model=list[ServiceOut])
async def list_public_services(db: DbSession):
    r = await db.execute(select(Service).where(Service.is_active == True).order_by(Service.sort_order, Service.id))
    return [ServiceOut.model_validate(s) for s in r.scalars().all()]


@router.get("/designs", response_model=list[MediaOut])
async def list_tryon_designs(db: DbSession):
    r = await db.execute(select(Media).where(Media.is_design_for_tryon == True).order_by(Media.sort_order, Media.id))
    return [MediaOut.model_validate(m) for m in r.scalars().all()]


@router.post("/try-on", response_model=TryOnResponse)
@limiter.limit("5/minute")
async def virtual_tryon(
    request: Request,
    db: DbSession,
    photo: UploadFile = File(...),
    design_id: int | None = Form(None),
    design_image_url: str | None = Form(None),
    session_id: str | None = Form(None),
):
    """Upload customer photo + design_id (from /designs) or design_image_url. Returns result image URL."""
    customer_bytes = await photo.read()
    if not is_allowed_image_content(customer_bytes, photo.content_type):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Photo must be a valid image (JPEG, PNG, WebP, or GIF)")
    if len(customer_bytes) > 5 * 1024 * 1024:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Photo too large")

    design_url = design_image_url
    design_media_id = design_id
    if design_id and not design_url:
        r = await db.execute(select(Media).where(Media.id == design_id, Media.is_design_for_tryon == True))
        m = r.scalar_one_or_none()
        if not m:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Design not found")
        design_url = m.url
    if not design_url:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Provide design_id or design_image_url")

    try:
        result_url, customer_key, result_key = await run_tryon(
            customer_photo_bytes=customer_bytes,
            customer_photo_mime=photo.content_type or "image/jpeg",
            design_image_url=design_url,
            design_image_bytes=None,
            design_media_id=design_media_id,
            session_id=session_id,
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        import logging
        logging.getLogger(__name__).exception("Try-on failed: %s", e)
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Try-on service error")

    # Persist for analytics (optional)
    rec = TryOnResult(
        customer_photo_key=customer_key,
        customer_photo_url=get_public_url(customer_key),
        design_media_id=design_media_id,
        design_image_url=design_url,
        result_key=result_key,
        result_url=result_url,
        session_id=session_id,
    )
    db.add(rec)
    await db.flush()
    await db.refresh(rec)

    return TryOnResponse(result_url=result_url, result_id=rec.id)
