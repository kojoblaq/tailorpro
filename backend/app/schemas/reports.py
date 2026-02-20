from pydantic import BaseModel


class RevenueByCurrency(BaseModel):
    currency: str
    total: float
    count: int


class OrdersByStatus(BaseModel):
    status: str
    count: int


class BookingsByStatus(BaseModel):
    status: str
    count: int


class ReportsSummary(BaseModel):
    orders_count: int
    bookings_count: int
    revenue: list[RevenueByCurrency]
    orders_by_status: list[OrdersByStatus]
    bookings_by_status: list[BookingsByStatus]
