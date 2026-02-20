from pydantic import BaseModel


class PaymentLinkRequest(BaseModel):
    amount: float | None = None
    success_url: str | None = None
    cancel_url: str | None = None
