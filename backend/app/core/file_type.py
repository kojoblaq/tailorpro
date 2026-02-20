"""Validate image type by magic bytes (not just Content-Type)."""

# (offset, signature, mime)
_IMAGE_SIGNATURES = [
    (0, b"\xff\xd8\xff", "image/jpeg"),
    (0, b"\x89PNG\r\n\x1a\n", "image/png"),
    (0, b"GIF87a", "image/gif"),
    (0, b"GIF89a", "image/gif"),
    (0, b"RIFF", "image/webp"),  # check 8:12 == WEBP below
]

ALLOWED_IMAGE_MIMES = frozenset({"image/jpeg", "image/png", "image/webp", "image/gif"})


def get_image_mime_from_magic(content: bytes) -> str | None:
    """Return image/jpeg, image/png, image/webp, or image/gif if content matches; else None."""
    if not content or len(content) < 12:
        return None
    for offset, sig, mime in _IMAGE_SIGNATURES:
        if content[offset : offset + len(sig)] != sig:
            continue
        if mime == "image/webp" and content[8:12] != b"WEBP":
            continue
        return mime
    return None


def is_allowed_image_content(content: bytes, declared_content_type: str | None) -> bool:
    """Return True if content matches an allowed image type and matches declared_content_type (if any)."""
    detected = get_image_mime_from_magic(content)
    if not detected or detected not in ALLOWED_IMAGE_MIMES:
        return False
    if declared_content_type:
        decl = (declared_content_type or "").split(";")[0].strip().lower()
        if decl not in ALLOWED_IMAGE_MIMES:
            return False
        return decl == detected
    return True
