from pydantic import BaseModel


class TryOnRequest(BaseModel):
    """Public: design_id from CMS or design_image_url."""
    design_id: int | None = None
    design_image_url: str | None = None
    session_id: str | None = None  # optional for rate limiting


class TryOnResponse(BaseModel):
    result_url: str
    result_id: int | None = None
