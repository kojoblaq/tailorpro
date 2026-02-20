"""Application configuration from environment."""
from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

_DEFAULT_SECRET = "change-me-in-production-min-32-chars"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_env: str = "development"
    secret_key: str = _DEFAULT_SECRET

    @model_validator(mode="after")
    def require_secret_in_production(self):
        if self.app_env == "production" and (not self.secret_key or self.secret_key == _DEFAULT_SECRET):
            raise ValueError("SECRET_KEY must be set to a secure value in production")
        return self
    api_prefix: str = "/api"

    database_url: str = "postgresql+asyncpg://user:password@localhost:5432/tailor_pro"
    cors_origins: str = "http://localhost:5173"

    jwt_algorithm: str = "HS256"
    jwt_access_expire_minutes: int = 60

    s3_endpoint_url: str | None = None
    s3_access_key: str = ""
    s3_secret_key: str = ""
    s3_bucket: str = "tailor-pro-uploads"
    s3_region: str = "auto"

    # Local dev: no S3 — store files in LOCAL_UPLOADS_DIR, serve at API_BASE_URL/api/uploads/...
    local_uploads_dir: str = "uploads"
    api_base_url: str = "http://localhost:8000"

    gemini_api_key: str = ""

    # Bookings: default business hours (0-6 = Mon-Sun), slot duration minutes
    booking_slot_duration_minutes: int = 60
    booking_hour_start: int = 9
    booking_hour_end: int = 17
    booking_weekdays: str = "0,1,2,3,4"  # Mon-Fri (0=Monday in Python weekday())

    # Email (Resend)
    resend_api_key: str = ""
    email_from: str = "Tailor Pro <noreply@tailorpro.com>"

    # Payments
    stripe_secret_key: str = ""
    stripe_webhook_secret: str = ""
    paystack_secret_key: str = ""
    paystack_webhook_secret: str = ""

    @property
    def use_local_storage(self) -> bool:
        """Use local disk instead of S3 when S3 credentials are not set."""
        return not (self.s3_access_key and self.s3_secret_key)

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
