"""Send transactional email via Resend. No-op if RESEND_API_KEY not set."""
import logging

from app.core.config import settings

logger = logging.getLogger(__name__)


def send_email(to: str, subject: str, html_body: str) -> bool:
    if not settings.resend_api_key:
        logger.debug("Email skipped: RESEND_API_KEY not set (to=%s, subject=%s)", to, subject)
        return False
    try:
        import resend
        resend.api_key = settings.resend_api_key
        resend.Emails.send({
            "from": settings.email_from,
            "to": [to],
            "subject": subject,
            "html": html_body,
        })
        return True
    except Exception as e:
        logger.warning("Email send failed: to=%s subject=%s error=%s", to, subject, e, exc_info=True)
        return False


def send_booking_received(booking: "object") -> bool:
    """After customer submits booking."""
    to = getattr(booking, "customer_email", "")
    if not to:
        return False
    slot_start = getattr(booking, "slot_start", None)
    slot_str = slot_start.strftime("%A, %B %d at %H:%M") if hasattr(slot_start, "strftime") else str(slot_start)
    html = f"""
    <p>Hi {getattr(booking, 'customer_name', 'there')},</p>
    <p>We received your booking request ({getattr(booking, 'booking_type', '')}) for <strong>{slot_str}</strong>.</p>
    <p>We'll confirm your slot shortly. For grooming consultations, we'll send a Google Meet link once confirmed.</p>
    <p>— Tailor Pro</p>
    """
    return send_email(to, "Booking request received — Tailor Pro", html)


def send_booking_confirmed(booking: "object") -> bool:
    """When admin sets status=confirmed (e.g. with Google Meet link)."""
    to = getattr(booking, "customer_email", "")
    if not to:
        return False
    meet_link = getattr(booking, "google_meet_link", None) or ""
    slot_start = getattr(booking, "slot_start", None)
    slot_str = slot_start.strftime("%A, %B %d at %H:%M") if slot_start and hasattr(slot_start, "strftime") else ""
    meet_block = f'<p><a href="{meet_link}">Join Google Meet</a></p>' if meet_link else ""
    html = f"""
    <p>Hi {getattr(booking, 'customer_name', 'there')},</p>
    <p>Your booking is confirmed for <strong>{slot_str}</strong>.</p>
    {meet_block}
    <p>— Tailor Pro</p>
    """
    return send_email(to, "Booking confirmed — Tailor Pro", html)


def send_order_received(order: "object") -> bool:
    """After customer submits order."""
    to = getattr(order, "customer_email", "")
    if not to:
        return False
    html = f"""
    <p>Hi {getattr(order, 'customer_name', 'there')},</p>
    <p>We received your order. We'll be in touch with next steps and payment details if needed.</p>
    <p>— Tailor Pro</p>
    """
    return send_email(to, "Order received — Tailor Pro", html)
