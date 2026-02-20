"""Virtual try-on: use Gemini to fit customer photo into selected design."""
import uuid
from typing import Optional

from app.core.config import settings
from app.services.storage import get_public_url, upload_file, make_key

# Lazy import so app starts without GEMINI_API_KEY
def _get_genai():
    import google.generativeai as genai
    genai.configure(api_key=settings.gemini_api_key)
    return genai


def _image_to_part(data: bytes, mime: str):
    import google.generativeai.types as gen_types
    return gen_types.Part.from_bytes(data=data, mime_type=mime or "image/jpeg")


def generate_tryon(
    customer_photo_bytes: bytes,
    customer_photo_mime: str,
    design_image_bytes: bytes,
    design_image_mime: str,
) -> tuple[bytes, str]:
    """
    Returns (result_image_bytes, result_mime_type).
    Uses Gemini to combine: person from customer photo wearing the garment from design image.
    For native image-out use gemini-2.5-flash-image with response_modalities=["TEXT","IMAGE"] when available.
    """
    genai = _get_genai()
    # Prefer image-generation model; fallback to vision-only (returns design as preview)
    try:
        model = genai.GenerativeModel("gemini-2.0-flash-exp")
    except Exception:
        model = genai.GenerativeModel("gemini-1.5-flash")

    prompt = """You are a tailoring visualization assistant. I will provide two images:
1) A photo of a person (customer).
2) A design/garment image (e.g. kaftan, shirt, suit).

Generate a single new image that shows the PERSON from image 1 WEARING the GARMENT/DESIGN from image 2. Keep the person's face and body pose recognizable; apply the garment design realistically onto them. Output only the generated image, no text."""

    customer_part = _image_to_part(customer_photo_bytes, customer_photo_mime or "image/jpeg")
    design_part = _image_to_part(design_image_bytes, design_image_mime or "image/jpeg")

    response = model.generate_content([prompt, customer_part, design_part])

    out_bytes = None
    out_mime = "image/png"
    if response.candidates:
        for part in response.candidates[0].content.parts:
            if hasattr(part, "inline_data") and part.inline_data:
                out_bytes = part.inline_data.data
                out_mime = getattr(part.inline_data, "mime_type", None) or "image/png"
                break
    if not out_bytes:
        # Fallback: return design image as "preview" so UI works; frontend can show "AI try-on preview"
        return design_image_bytes, design_image_mime or "image/jpeg"
    return out_bytes, out_mime


async def run_tryon(
    customer_photo_bytes: bytes,
    customer_photo_mime: str,
    design_image_url: str | None,
    design_image_bytes: bytes | None,
    design_media_id: Optional[int] = None,
    session_id: Optional[str] = None,
) -> tuple[str, str, str]:
    """
    Run try-on and persist to S3. Returns (result_url, customer_photo_key, result_key).
    If design_image_url is provided and design_image_bytes is None, caller should fetch bytes (e.g. in router).
    """
    if not design_image_bytes and design_image_url:
        import httpx
        async with httpx.AsyncClient() as client:
            r = await client.get(design_image_url)
            r.raise_for_status()
            design_image_bytes = r.content
            design_image_mime = r.headers.get("content-type", "image/jpeg").split(";")[0].strip()
    elif design_image_bytes:
        design_image_mime = "image/jpeg"
    else:
        raise ValueError("Need either design_image_url or design_image_bytes")

    result_bytes, result_mime = generate_tryon(
        customer_photo_bytes,
        customer_photo_mime or "image/jpeg",
        design_image_bytes,
        design_image_mime,
    )

    # Upload customer photo and result to S3
    customer_key = make_key("tryon/customers", f"photo_{uuid.uuid4().hex[:8]}.jpg")
    upload_file(customer_photo_bytes, customer_key, customer_photo_mime or "image/jpeg")
    customer_url = get_public_url(customer_key)

    result_key = make_key("tryon/results", f"result_{uuid.uuid4().hex[:8]}.png")
    upload_file(result_bytes, result_key, result_mime)
    result_url = get_public_url(result_key)

    return result_url, customer_key, result_key
