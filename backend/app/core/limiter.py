"""Rate limiter: use X-Forwarded-For when behind a proxy. Optional: no-op if slowapi not installed."""
from fastapi import Request

def get_remote_address(request: Request) -> str:
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    if request.client:
        return request.client.host
    return "unknown"


try:
    from slowapi import Limiter
    limiter = Limiter(key_func=get_remote_address)
except ImportError:
    class _NoOpLimiter:
        def limit(self, *args, **kwargs):
            return lambda f: f
    limiter = _NoOpLimiter()
