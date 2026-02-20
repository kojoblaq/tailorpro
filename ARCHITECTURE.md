# Tailor Pro — Architecture

## Overview

- **Public site**: React SPA, no login. Portfolio, services, booking, orders, measurements, **virtual try-on** (Gemini).
- **Admin**: Same React app, hidden entry (footer link / double‑A shortcut). CMS: media, services, content, bookings, orders, reports.
- **Backend**: Python FastAPI. REST + optional WebSockets. Admin JWT; no customer accounts.
- **Database**: PostgreSQL. SQLAlchemy 2.0 + async.
- **Storage**: S3-compatible (AWS S3 / Cloudflare R2) for uploads and generated try-on images.
- **AI**: Google Gemini for “fit customer into design” (image understanding + generation/editing).

## High-Level Diagram

```
                    ┌─────────────────────────────────────────────────────────┐
                    │                    REACT FRONTEND                         │
                    │  ┌─────────────────────┐  ┌─────────────────────────────┐│
                    │  │   PUBLIC SITE       │  │   ADMIN (hidden /admin)      ││
                    │  │   - Home, Portfolio │  │   - Dashboard, CMS           ││
                    │  │   - Services, Book  │  │   - Media, Services, Orders  ││
                    │  │   - Order flow      │  │   - Bookings, Reports        ││
                    │  │   - Virtual try-on  │  │   - Settings                 ││
                    │  └──────────┬──────────┘  └──────────────┬──────────────┘│
                    └─────────────┼─────────────────────────────┼───────────────┘
                                  │                             │
                                  │      REST API (JSON)         │
                                  ▼                             ▼
                    ┌─────────────────────────────────────────────────────────┐
                    │                 FASTAPI BACKEND                          │
                    │  Auth │ CMS (media, services, content) │ Orders │ Bookings│
                    │  Customers │ Measurements │ Gemini try-on │ Payments     │
                    └──────────────┬──────────────────────────┬────────────────┘
                                   │                          │
                    ┌──────────────▼──────────┐   ┌────────────▼────────────┐
                    │   PostgreSQL            │   │   S3 / R2               │
                    │   (SQLAlchemy async)    │   │   (uploads, try-on)     │
                    └────────────────────────┘   └─────────────────────────┘
                                   │
                    ┌──────────────▼──────────┐
                    │   Gemini API            │
                    │   (image + try-on)      │
                    └────────────────────────┘
```

## Directory Layout

```
tailorpro/
├── backend/                 # FastAPI
│   ├── app/
│   │   ├── api/             # Route modules
│   │   ├── core/            # Config, security, deps
│   │   ├── models/          # SQLAlchemy
│   │   ├── schemas/         # Pydantic
│   │   ├── services/        # Business logic, Gemini, storage
│   │   └── main.py
│   ├── alembic/             # Migrations
│   ├── requirements.txt
│   └── .env.example
├── frontend/                # Vite + React + TypeScript
│   ├── src/
│   │   ├── app/             # Router, layout
│   │   ├── features/        # Public + Admin feature modules
│   │   ├── components/
│   │   ├── lib/             # API client, auth, utils
│   │   └── main.tsx
│   ├── package.json
│   └── .env.example
├── documentation.md
├── ARCHITECTURE.md
└── README.md
```

## Core Domains

| Domain        | Public site behaviour              | Admin behaviour                          |
|---------------|------------------------------------|------------------------------------------|
| **Media**     | Read-only (portfolio, gallery)     | Upload, tag, reorder, delete (CMS)        |
| **Services**  | List, pricing (GHS/USD)            | CRUD, variants, regional pricing         |
| **Bookings**  | Choose type, slot, submit          | Calendar/list, status, Google Meet link  |
| **Orders**    | Start order, inspiration, measure  | Full CRUD, status, payments               |
| **Customers** | Stored per order/booking           | Search by email/phone, lightweight view  |
| **Try-on**    | Upload photo, pick design, get image| (Optional) manage “design” assets        |

## Virtual Try-On (Gemini)

1. Customer uploads **photo** (person).
2. Customer selects a **design** (garment image from your CMS or service).
3. Frontend sends: `customer_photo_url` + `design_id` (or `design_image_url`).
4. Backend calls **Gemini** (image understanding + generation/editing) to produce “customer wearing the design”.
5. Result image stored in S3/R2 and URL returned to frontend.
6. Optional: store try-on result in DB for analytics or reuse.

Flow: `Upload photo → Select design → [API] → Display fitted image`.

## Security

- Admin: JWT (access + optional refresh). Login: email + password (hashed with passlib/bcrypt).
- Public endpoints: no auth. Rate limiting and validation on order/booking.
- File uploads: type/size limits; scan or restrict to images.
- Env: all secrets in `.env`; no keys in repo.

## Tech Choices (aligned with your stack)

- **Python**: FastAPI for speed, type hints, OpenAPI.
- **React**: Vite for fast dev; TypeScript; Tailwind for ultra-modern UI.
- **DB**: PostgreSQL + SQLAlchemy 2.0 async.
- **Storage**: boto3-compatible (S3/R2).
- **Gemini**: `google-generativeai` for try-on use case.

## Next Steps for Developer

1. Implement backend: config, DB models, auth, CMS APIs, Gemini service, try-on endpoint.
2. Implement frontend: public pages, virtual try-on flow, admin layout, CMS screens, hidden admin entry.
3. Wire payments (Stripe / Paystack), email, and Google Meet when ready.
