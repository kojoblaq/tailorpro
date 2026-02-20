# Tailor Pro — Ultra-modern website for tailors

Public site (portfolio, services, booking, **virtual try-on** with Gemini) + **hidden admin CMS** (media, services, bookings, orders). No customer login; Python + React stack.

## Features

- **Public site**: Home, portfolio gallery, services with GHS/USD pricing, **virtual try-on** (upload your photo + pick a design → AI-fitted image via Gemini), booking placeholder.
- **Admin (hidden)**: Tiny footer link or press **A** twice → login → Dashboard, **Media** (upload portfolio + try-on designs), **Services** (CRUD, pricing).
- **Backend**: FastAPI, PostgreSQL (async), S3-compatible storage, JWT admin auth, Gemini for try-on.
- **Frontend**: Vite + React + TypeScript + Tailwind; Syne + DM Sans fonts.

## Quick start (dev: Docker Postgres, no S3)

### 1. Start PostgreSQL (Docker)

From the project root:

```bash
docker compose up -d
```

This starts Postgres with user `tailor`, password `tailor`, database `tailor_pro` on port 5432.

### 2. Backend (Python)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env       # already set for Docker Postgres + local storage
python -m scripts.create_admin   # first time: creates admin@tailorpro.com / changeme (or set ADMIN_EMAIL, ADMIN_PASSWORD)
uvicorn app.main:app --reload --port 8000
```

- With default `.env`, **no S3** is used: uploads go to `backend/uploads/` and are served at `http://localhost:8000/api/uploads/...`.
- For **virtual try-on** you can set `GEMINI_API_KEY` in `.env`; otherwise try-on may fail or return a preview.
- **Demo data**: To populate men's wear services and portfolio/try-on images (Unsplash placeholders), run: `python -m scripts.seed_demo_data` from `backend/`. Safe to run multiple times (re-seeds after clearing previous seed data).

### 3. Frontend (React)

```bash
cd frontend
npm install
cp .env.example .env       # optional; default is VITE_API_URL=http://localhost:8000/api
npm run dev
```

- **Public site**: http://localhost:5173  
- **Admin**: http://localhost:5173/admin/login (or click the small dot in the footer, or press **A** twice)

### First admin

From `backend/`:

```bash
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD=yourpassword python -m scripts.create_admin
```

Then log in at `/admin/login`.

## Environment

- **Backend** (`backend/.env`): `DATABASE_URL` (use `postgresql+asyncpg://tailor:tailor@localhost:5432/tailor_pro` with Docker). Leave `S3_ACCESS_KEY` / `S3_SECRET_KEY` empty for **local storage**. Optional: `GEMINI_API_KEY` (try-on), `RESEND_API_KEY` + `EMAIL_FROM` (booking/order emails), `STRIPE_SECRET_KEY` / `PAYSTACK_SECRET_KEY` (payment links). See `backend/.env.example`.
- **Frontend** (`frontend/.env`): `VITE_API_URL` (default `http://localhost:8000/api`).

## Virtual try-on (Gemini)

1. In Admin → Media, upload images and check **Use as design for Virtual Try-On**.
2. On the public site, open **Virtual Try-On**, upload a photo and select a design.
3. Backend calls Gemini with the two images and returns a fitted result (or design as preview if the model does not output images). Set `GEMINI_API_KEY` in backend `.env`.

## Database migrations (Alembic)

For production, use migrations instead of auto-create:

```bash
cd backend
alembic upgrade head
```

Create a new migration after changing models:

```bash
cd backend
alembic revision --autogenerate -m "describe change"
alembic upgrade head
```

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md). Summary: React SPA + FastAPI REST; PostgreSQL + S3; admin JWT; no customer accounts.

## Email and payments

- **Email**: Set `RESEND_API_KEY` and `EMAIL_FROM` in backend `.env`. Booking and order confirmations are sent automatically; when admin sets a booking to "confirmed", a confirmation (with Google Meet link if set) is sent.
- **Payments**: Set `STRIPE_SECRET_KEY` (USD) and/or `PAYSTACK_SECRET_KEY` (GHS). In Admin → Orders, set the order amount then use "Request payment" → enter amount → "Get payment link" to open Stripe Checkout or Paystack. Configure Stripe/Paystack webhooks to `POST /api/webhooks/stripe` and your Paystack webhook URL so `payment_status` is set to "paid".

## Next steps (from documentation.md)

- Reports (revenue by service, export CSV).
- Currency auto-detect by country (GHS for Ghana, USD elsewhere).
