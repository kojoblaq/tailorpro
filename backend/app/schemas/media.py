from pydantic import BaseModel


class MediaOut(BaseModel):
    id: int
    key: str
    url: str
    filename: str
    mime_type: str
    size_bytes: int
    alt_text: str | None
    caption: str | None
    folder: str | None
    sort_order: int
    is_design_for_tryon: bool

    model_config = {"from_attributes": True}


class MediaCreate(BaseModel):
    alt_text: str | None = None
    caption: str | None = None
    folder: str | None = None
    is_design_for_tryon: bool = False


class MediaUpdate(BaseModel):
    alt_text: str | None = None
    caption: str | None = None
    folder: str | None = None
    sort_order: int | None = None
    is_design_for_tryon: bool | None = None
