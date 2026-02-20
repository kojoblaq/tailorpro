from fastapi import APIRouter, HTTPException, status, Request
from sqlalchemy import select

from app.core.deps import DbSession
from app.core.limiter import limiter
from app.core.security import verify_password, create_access_token
from app.models.admin import Admin
from app.schemas.admin import AdminLogin, AdminOut, TokenOut

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=TokenOut)
@limiter.limit("5/minute")
async def login(request: Request, payload: AdminLogin, db: DbSession):
    admin = await Admin.get_by_email(db, payload.email)
    if not admin or not verify_password(payload.password, admin.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    token = create_access_token(subject=str(admin.id))
    return TokenOut(
        access_token=token,
        admin=AdminOut.model_validate(admin),
    )
