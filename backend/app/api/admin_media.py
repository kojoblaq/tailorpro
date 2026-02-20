"""Admin CMS: upload and manage media."""
from fastapi import APIRouter, HTTPException, status, UploadFile, File, Form
from sqlalchemy import select

from app.core.deps import DbSession, CurrentAdmin
from app.core.file_type import get_image_mime_from_magic, is_allowed_image_content
from app.models.media import Media
from app.schemas.media import MediaOut, MediaCreate, MediaUpdate
from app.services.storage import upload_file as storage_upload, make_key, get_public_url

router = APIRouter(prefix="/admin/media", tags=["admin-media"])

MAX_SIZE = 10 * 1024 * 1024  # 10MB


@router.get("", response_model=list[MediaOut])
async def list_media(db: DbSession, admin: CurrentAdmin, folder: str | None = None):
    q = select(Media).order_by(Media.sort_order, Media.id.desc())
    if folder:
        q = q.where(Media.folder == folder)
    r = await db.execute(q)
    return [MediaOut.model_validate(m) for m in r.scalars().all()]


@router.post("", response_model=MediaOut)
async def upload_media(
    db: DbSession,
    admin: CurrentAdmin,
    file: UploadFile = File(...),
    alt_text: str | None = Form(None),
    caption: str | None = Form(None),
    folder: str | None = Form(None),
    is_design_for_tryon: bool = Form(False),
):
    content = await file.read()
    if not is_allowed_image_content(content, file.content_type):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid file type or content")
    if len(content) > MAX_SIZE:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="File too large")
    mime = get_image_mime_from_magic(content) or file.content_type or "image/jpeg"
    fld = folder or "uploads"
    key = make_key(fld, file.filename or "image.jpg")
    url = storage_upload(content, key, mime)
    media = Media(
        key=key,
        url=url,
        filename=file.filename or "image.jpg",
        mime_type=mime,
        size_bytes=len(content),
        alt_text=alt_text,
        caption=caption,
        folder=fld,
        is_design_for_tryon=is_design_for_tryon,
    )
    db.add(media)
    await db.flush()
    await db.refresh(media)
    return MediaOut.model_validate(media)


@router.patch("/{media_id}", response_model=MediaOut)
async def update_media(db: DbSession, admin: CurrentAdmin, media_id: int, payload: MediaUpdate):
    r = await db.execute(select(Media).where(Media.id == media_id))
    media = r.scalar_one_or_none()
    if not media:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Media not found")
    data = payload.model_dump(exclude_unset=True)
    for k, v in data.items():
        setattr(media, k, v)
    await db.flush()
    await db.refresh(media)
    return MediaOut.model_validate(media)


@router.delete("/{media_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_media(db: DbSession, admin: CurrentAdmin, media_id: int):
    r = await db.execute(select(Media).where(Media.id == media_id))
    media = r.scalar_one_or_none()
    if not media:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Media not found")
    await db.delete(media)
    return None
