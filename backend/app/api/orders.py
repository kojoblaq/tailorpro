"""Public orders: upload inspiration images, create order."""
from fastapi import APIRouter, HTTPException, status, UploadFile, File, Request

from app.core.deps import DbSession
from app.core.file_type import get_image_mime_from_magic, is_allowed_image_content
from app.core.limiter import limiter
from app.models.order import Order
from app.schemas.order import OrderCreate, OrderOut
from app.services.email import send_order_received
from app.services.storage import upload_file, make_key

router = APIRouter(prefix="/orders", tags=["public-orders"])

MAX_SIZE = 5 * 1024 * 1024
MAX_FILES = 5


@router.post("/inspiration", response_model=dict)
@limiter.limit("10/minute")
async def upload_inspiration(request: Request, files: list[UploadFile] = File(...)):
    """Upload one or more inspiration images; returns { urls: string[] }."""
    if len(files) > MAX_FILES:
        raise HTTPException(status_code=400, detail=f"Max {MAX_FILES} images")
    urls = []
    for f in files:
        content = await f.read()
        if not is_allowed_image_content(content, f.content_type):
            raise HTTPException(status_code=400, detail="Invalid file type or content")
        if len(content) > MAX_SIZE:
            raise HTTPException(status_code=400, detail="File too large")
        mime = get_image_mime_from_magic(content) or f.content_type or "image/jpeg"
        key = make_key("order-inspiration", f.filename or "image.jpg")
        url = upload_file(content, key, mime)
        urls.append(url)
    return {"urls": urls}


@router.post("", response_model=OrderOut)
@limiter.limit("10/minute")
async def create_order(request: Request, db: DbSession, payload: OrderCreate):
    order = Order(
        service_id=payload.service_id,
        customer_name=payload.customer_name,
        customer_email=payload.customer_email,
        customer_phone=payload.customer_phone,
        customer_country=payload.customer_country,
        inspiration_urls=payload.inspiration_urls,
        inspiration_notes=payload.inspiration_notes,
        measurement_method=payload.measurement_method,
        measurement_json=payload.measurement_json,
        delivery_or_pickup=payload.delivery_or_pickup,
        currency=payload.currency,
        status="pending",
    )
    db.add(order)
    await db.flush()
    await db.refresh(order)
    send_order_received(order)
    return OrderOut.model_validate(order)
