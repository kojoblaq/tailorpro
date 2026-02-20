"""Storage: local disk (dev) or S3-compatible (production)."""
import re
import uuid
from pathlib import Path

from app.core.config import settings

# Disallow path traversal and absolute segments
_UNSAFE_KEY = re.compile(r"\.\.|^/|\\\\")


def make_key(folder: str, filename: str) -> str:
    folder = (folder or "").strip().lstrip("/").replace("\\", "/")
    if _UNSAFE_KEY.search(folder):
        raise ValueError("Invalid folder for upload")
    ext = Path(filename).suffix or ""
    unique = uuid.uuid4().hex[:12]
    safe_name = re.sub(r"[^\w\-.]", "", (Path(filename).stem or "file")[:80])
    key = f"{folder}/{unique}_{safe_name}{ext}".replace(" ", "-")
    if _UNSAFE_KEY.search(key):
        raise ValueError("Invalid key")
    return key


# ---- Local storage (dev, no S3) ----

def _local_dir() -> Path:
    d = Path(settings.local_uploads_dir).resolve()
    d.mkdir(parents=True, exist_ok=True)
    return d


def _local_upload(file_content: bytes, key: str, content_type: str) -> str:
    d = _local_dir()
    path = (d / key).resolve()
    base = d.resolve()
    try:
        path.relative_to(base)
    except ValueError:
        raise ValueError("Path would escape uploads directory")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(file_content)
    base = settings.api_base_url.rstrip("/")
    return f"{base}/api/uploads/{key}"


def _local_public_url(key: str) -> str:
    base = settings.api_base_url.rstrip("/")
    return f"{base}/api/uploads/{key}"


# ---- S3 storage ----

def _s3_upload(file_content: bytes, key: str, content_type: str) -> str:
    import boto3
    from botocore.config import Config
    client = boto3.client(
        "s3",
        region_name=settings.s3_region,
        aws_access_key_id=settings.s3_access_key,
        aws_secret_access_key=settings.s3_secret_key,
        config=Config(signature_version="s3v4"),
        **({"endpoint_url": settings.s3_endpoint_url} if settings.s3_endpoint_url else {}),
    )
    client.put_object(
        Bucket=settings.s3_bucket,
        Key=key,
        Body=file_content,
        ContentType=content_type,
    )
    if settings.s3_endpoint_url:
        return f"{settings.s3_endpoint_url}/{settings.s3_bucket}/{key}"
    return f"https://{settings.s3_bucket}.s3.{settings.s3_region}.amazonaws.com/{key}"


def _s3_public_url(key: str) -> str:
    if settings.s3_endpoint_url:
        return f"{settings.s3_endpoint_url}/{settings.s3_bucket}/{key}"
    return f"https://{settings.s3_bucket}.s3.{settings.s3_region}.amazonaws.com/{key}"


# ---- Public API ----

def upload_file(file_content: bytes, key: str, content_type: str) -> str:
    """Save file and return its public URL."""
    if settings.use_local_storage:
        return _local_upload(file_content, key, content_type)
    return _s3_upload(file_content, key, content_type)


def get_public_url(key: str) -> str:
    """Return public URL for a stored key."""
    if settings.use_local_storage:
        return _local_public_url(key)
    return _s3_public_url(key)


def get_local_uploads_path() -> Path | None:
    """Path to local uploads dir for mounting static files; None if using S3."""
    if not settings.use_local_storage:
        return None
    return _local_dir()
