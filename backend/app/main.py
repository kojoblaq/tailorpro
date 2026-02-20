from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text

from app.core.config import settings
from app.core.limiter import limiter
from app.db import init_db, engine
from app.api import api_router
from app.services.storage import get_local_uploads_path


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield
    await engine.dispose()


app = FastAPI(
    title="Tailor Pro API",
    description="Public site + Admin CMS for tailors. Virtual try-on via Gemini.",
    version="0.1.0",
    lifespan=lifespan,
)
app.state.limiter = limiter
try:
    from slowapi import _rate_limit_exceeded_handler
    from slowapi.errors import RateLimitExceeded
    from slowapi.middleware import SlowAPIMiddleware
    app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
    app.add_middleware(SlowAPIMiddleware)
except ImportError:
    pass  # rate limiting optional when slowapi not installed
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(api_router, prefix=settings.api_prefix)

# Dev: serve local uploads at /api/uploads/... when not using S3
_uploads_path = get_local_uploads_path()
if _uploads_path is not None and _uploads_path.exists():
    app.mount(f"{settings.api_prefix}/uploads", StaticFiles(directory=str(_uploads_path)), name="uploads")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/health/ready")
async def health_ready():
    """Readiness: DB must be reachable. Returns 503 if not."""
    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
    except Exception:
        from fastapi.responses import JSONResponse
        return JSONResponse(content={"status": "unhealthy", "detail": "Database unreachable"}, status_code=503)
    return {"status": "ok"}
