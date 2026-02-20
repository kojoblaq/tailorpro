# Tailor Pro — Production Readiness Review

Senior-level review: security, error handling, UX, robustness, and market readiness. Items are ordered by priority (Critical → Low).

---

## 1. Security

### Critical (fix before production)

| # | Finding | Location | Fix |
|---|---------|----------|-----|
| 1 | **Paystack webhook has no signature verification** | `backend/app/api/webhooks.py` | Verify `x-paystack-signature` with HMAC using `PAYSTACK_WEBHOOK_SECRET`; reject with 401 if invalid. |
| 2 | **Path traversal in local storage** | `backend/app/services/storage.py` | Resolve path and ensure it stays inside uploads dir (e.g. `path.resolve().is_relative_to(base)`); reject keys containing `..` or absolute segments. |
| 3 | **Default SECRET_KEY in production** | `backend/app/core/config.py` | Fail startup when `APP_ENV=production` and `SECRET_KEY` is still the default placeholder. |
| 4 | **Default admin password in script** | `backend/scripts/create_admin.py` | Require `ADMIN_PASSWORD` from env (no default); exit with clear message if missing. |

### High

| # | Finding | Location | Fix |
|---|---------|----------|-----|
| 5 | **JWT subject cast can raise 500** | `backend/app/core/deps.py` | Wrap `int(subject)` in try/except; on ValueError raise 401 "Invalid or expired token". |
| 6 | **CORS in production** | `backend/app/main.py` | Ensure production `.env` sets explicit `CORS_ORIGINS` (no wildcard when using credentials). |
| 7 | **Token in localStorage (XSS)** | `frontend/src/lib/auth.tsx` | Document risk; consider httpOnly cookie set by backend for production, or harden CSP. |

### Medium

| # | Finding | Location | Fix |
|---|---------|----------|-----|
| 8 | **File type by Content-Type only** | `backend/app/api/admin_media.py`, `orders.py` | Validate image magic bytes (e.g. PNG/JPEG headers) in addition to `content_type`. |
| 9 | **Admin login password validation** | `backend/app/schemas/admin.py` | Add `Field(..., min_length=8)` (or 1) so empty/short password is rejected by schema. |

---

## 2. Error handling

### High

| # | Finding | Location | Fix |
|---|---------|----------|-----|
| 10 | **Silent failure on order/booking update** | `AdminOrders.tsx`, `AdminBookings.tsx` | Replace `catch (_) {}` with setting an error state and showing message (or toast). |
| 11 | **Silent failure on payment link** | `AdminOrders.tsx` | Show "Payment link failed: {message}" when createOrderPaymentLink throws. |

### Medium

| # | Finding | Location | Fix |
|---|---------|----------|-----|
| 12 | **Export download errors** | `AdminReports.tsx` | If `!res.ok`, show "Export failed" and optionally log status. |
| 13 | **Try-on 502** | `backend/app/api/public.py` | Log full exception server-side; avoid leaking internal details in response. |

---

## 3. UX

### Medium

| # | Finding | Location | Fix |
|---|---------|----------|-----|
| 14 | **Empty states** | Admin Orders/Bookings | Already show "No orders" / "No bookings"; ensure consistent copy. |
| 15 | **Form validation feedback** | Book, StartOrder, AdminLogin | Add `aria-describedby` for error text; client-side validation for email/required. |
| 16 | **Loading consistency** | Admin pages | Use a shared loading/spinner component. |

### Low

| # | Finding | Location | Fix |
|---|---------|----------|-----|
| 17 | **Accessibility** | Error messages | Add `role="alert"` or `aria-live="polite"` to error containers. |
| 18 | **Skip link** | Public layout | Add "Skip to main content" for keyboard users. |

---

## 4. Robustness

### High

| # | Finding | Location | Fix |
|---|---------|----------|-----|
| 19 | **No rate limiting** | Backend | Add rate limiting (e.g. slowapi) on `/auth/login`, `/bookings`, `/orders`, `/try-on`. |
| 20 | **No env validation at startup** | `main.py` / config | In production, validate required vars; fail fast if SECRET_KEY is default or DB missing. |
| 21 | **Health check does not probe DB** | `main.py` | Add `/health/ready` that runs `SELECT 1`; return 503 if DB unreachable. |

### Medium

| # | Finding | Location | Fix |
|---|---------|----------|-----|
| 22 | **No structured logging** | Backend | Log request path, auth failures, webhook events, errors (with traceback); never log secrets. |
| 23 | **Email send failures silent** | `backend/app/services/email.py` | Log when send fails or key missing; consider retry for critical emails. |

### Low

| # | Finding | Location | Fix |
|---|---------|----------|-----|
| 24 | **Try-on session_id** | Try-on flow | Use session_id for per-session rate limiting or remove if unused. |

---

## 5. Production / DevOps

### High

| # | Finding | Location | Fix |
|---|---------|----------|-----|
| 25 | **No DB migrations** | `db.py`, Alembic | Add alembic.ini and initial migration; use migrations in production instead of create_all. |
| 26 | **No graceful shutdown** | `main.py` lifespan | After yield: dispose DB engine, cancel background tasks, flush logs. |

### Medium

| # | Finding | Location | Fix |
|---|---------|----------|-----|
| 27 | **Static cache headers** | Frontend deploy | For hashed assets use long cache; for index.html no-store or short cache. |
| 28 | **Frontend API URL in prod** | `.env.example`, build | Document VITE_API_URL; optional build check that prod build doesn’t point to localhost. |

---

## 6. Suggested order of work

1. **Security (Critical):** Paystack webhook verification, path traversal fix, SECRET_KEY/admin password checks.
2. **Security (High):** JWT subject try/except, admin login password min length.
3. **Robustness (High):** Rate limiting (login + public write endpoints), env validation, `/health/ready`, graceful shutdown.
4. **Error handling (High):** Surface errors in Admin Orders/Bookings and payment link.
5. **Production:** Alembic migrations, logging, email failure logging.
6. **UX:** Accessibility (alert/live), skip link, consistent empty/loading states.

---

## 7. Quick wins already addressed in code (if implemented)

- Paystack webhook: verify signature.
- Storage: sanitize key and resolve path.
- Config: production SECRET_KEY check.
- create_admin: require ADMIN_PASSWORD.
- deps: try/except for JWT subject.
- schemas: password min_length.
- main: /health/ready, lifespan dispose.
- AdminOrders/AdminBookings: show error on failure.
- AdminReports: show "Export failed" when CSV download !res.ok; role="alert" on error messages.
- Path check in storage: use path.relative_to(base) (Python 3.8–compatible) instead of is_relative_to.

---

## 8. Implemented this session

- **create_admin**: Require `ADMIN_PASSWORD` from env; no default; exit with message if missing.
- **main.py**: Lifespan disposes DB engine after yield; added `/health/ready` (SELECT 1 → 503 if DB down).
- **AdminOrders**: Error state on save status and payment link failure; display with `role="alert"`.
- **AdminBookings**: Error state on save failure; display with `role="alert"`.
- **AdminReports**: Export error state when CSV fetch !res.ok; show message to user.
- **storage.py**: Path escape check uses `path.relative_to(base)` for 3.8 compatibility.

### Next session

- **Rate limiting**: Added `slowapi`; `app/core/limiter.py` with `get_remote_address` (X-Forwarded-For); limits: login 5/min, bookings/orders 10/min, try-on 5/min; `SlowAPIMiddleware` and exception handler in `main.py`.
- **Skip link**: Public layout has “Skip to main content” (visible on focus); `<main id="main-content" tabIndex={-1}>`.
- **Email logging**: `app/services/email.py` logs at DEBUG when Resend key not set; logs at WARNING with exc_info when send fails.

### Finished (this pass)

- **Alembic**: `alembic.ini`, `alembic/env.py` (async, uses app config + Base.metadata), `alembic/versions/001_initial.py`; README section on migrations.
- **File type by magic bytes**: `app/core/file_type.py` (JPEG, PNG, GIF, WebP); used in admin_media, orders inspiration, public try-on.
- **Try-on 502**: Server-side `logger.exception(...)` before returning generic "Try-on service error" (REVIEW #13).
