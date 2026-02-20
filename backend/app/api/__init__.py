from fastapi import APIRouter
from app.api.auth import router as auth_router
from app.api.admin_media import router as admin_media_router
from app.api.admin_services import router as admin_services_router
from app.api.admin_bookings import router as admin_bookings_router
from app.api.admin_orders import router as admin_orders_router
from app.api.admin_reports import router as admin_reports_router
from app.api.bookings import router as bookings_router
from app.api.orders import router as orders_router
from app.api.public import router as public_router
from app.api.webhooks import router as webhooks_router

api_router = APIRouter()
api_router.include_router(auth_router)
api_router.include_router(admin_media_router)
api_router.include_router(admin_services_router)
api_router.include_router(admin_bookings_router)
api_router.include_router(admin_orders_router)
api_router.include_router(admin_reports_router)
api_router.include_router(bookings_router)
api_router.include_router(orders_router)
api_router.include_router(public_router)
api_router.include_router(webhooks_router)
