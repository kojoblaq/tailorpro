

Below is a **revised professional documentation** tailored specifically for:

✅ **Website for customers (public‑facing, no login)**  
✅ **Admin application (separate, hidden access)**  
✅ **Website must capture bookings, inspiration images, measurements, orders**  
✅ **Admin panel is only for you/staff to manage everything**  
✅ **Admin button/icon hidden subtly at bottom**  
(Example: small text link “Admin” in footer, or keyboard shortcut like pressing "A" twice.)

I’ll deliver the **clean and final document** so you can hand it directly to your Cursor agent or developer.

***

# TAILOR PRO WEBSITE + ADMIN PANEL

## Revised System Specification (No Customer Login)

***

# 1) PRODUCT OVERVIEW

This system consists of **two parts**:

### **A. Public Tailoring Website (for customers — no login required)**

*   Display portfolio/work gallery
*   Show services and pricing
*   Accept bookings (consultation / measurements / fittings)
*   Allow customers to request custom clothing orders
*   Upload inspiration pictures and add comments
*   Provide measurement templates depending on gender
*   Allow choice of measurement method (input now, upload, or book shop visit)
*   Delivery or pickup selection
*   Automatically send Google Meet link for Grooming consultation
*   Currency auto‑switch: **GHS for Ghana**, **USD for outside Ghana**

### **B. Hidden Admin Application (for tailor only)**

*   NOT visible to customers
*   Small admin link hidden at the bottom (e.g., tiny dot or “—”)
*   Admin logs in with email/password
*   Full dashboard for:
    *   Bookings
    *   Orders
    *   Measurements
    *   Services & pricing
    *   Financial reports
    *   Customer profiles (lightweight, no accounts — just records)
    *   Admin management
    *   Business settings

This keeps the public experience frictionless while giving you full control inside.

***

# 2) PUBLIC WEBSITE — CUSTOMER FLOWS

### **2.1 Home → Portfolio → Service → Start Order**

1.  Customer lands on Home
2.  Browses gallery of your works
3.  Picks a service (Kaftan / Shirt / Trousers / Suit / Three-piece / Grooming wedding package)
4.  Clicks **“Start Order”**
5.  Uploads inspiration image(s) and adds notes
6.  Selects **gender** → site updates measurement fields automatically
7.  Chooses measurement method:
    *   Input measurements manually
    *   Upload a measurement card
    *   Book an in-shop measurement appointment
8.  Chooses **delivery or pickup**
9.  Selects **currency auto‑detected**:
    *   GHS → Ghana
    *   USD → Rest of world
10. Confirms and pays deposit/full payment
11. Receives confirmation email with all details

### **2.2 Booking Flow (Consultation / Grooming / Measurement)**

1.  Customer selects appointment type
2.  Views available timeslot calendar
3.  Books slot
4.  Receives email confirmation
5.  If grooming consultation →  
    **Automatic Google Meet link sent via email**

### **2.3 AI Measurement Assistant**

*   Not login-based
*   Customers interact directly on webpage
*   Gender-based templates:
    *   Male: chest, across back, waist, hip, sleeve, neck, etc.
    *   Female: bust, waist, hip, shoulder, sleeve, etc.
*   Illustrated guidance + short animations
*   Range checks to prevent errors

***

# 3) ADMIN APPLICATION (Hidden)

### **Admin Access**

*   A tiny link at bottom of website footer:
    *   Example: “.” (just a period)
    *   Or “Admin” in very small, muted color
    *   Clicking opens `/admin`
*   Login screen (email + password)

***

# 4) ADMIN FEATURES

### **4.1 Dashboard**

*   Daily/weekly bookings
*   New orders
*   Revenue breakdown
*   Popular services
*   Outstanding balances

### **4.2 Bookings**

*   Calendar view
*   List view
*   Status updates (pending → confirmed → completed)
*   Auto‑email notifications
*   Auto Google Meet creation for consultations

### **4.3 Orders**

*   View order details
*   Customer info
*   Inspiration pictures uploaded
*   Measurements provided
*   Production status: cutting → stitching → fitting → finishing → ready
*   Payment info
*   Delivery/pickup assignment

### **4.4 Services & Pricing**

*   Add/remove services
*   Add variants (express, embroidery, lining types)
*   Regional pricing:
    *   Ghana = GHS
    *   Outside = USD
*   Discounts, coupons

### **4.5 Reports**

*   Revenue by service
*   Order count
*   Booking frequency
*   Export CSV/Excel

### **4.6 Admin Accounts**

*   Add/remove admins
*   Roles:
    *   Owner (full access)
    *   Manager (limited access)
    *   Staff (production-only view)

### **4.7 Settings**

*   Business hours
*   Availability for grooming consultations
*   Google Calendar integration
*   Payment gateway configuration
*   Notification templates

***

# 5) PAYMENT & CURRENCY

### **5.1 Currency Rules**

*   **Detect user country** via IP
*   If `country == Ghana` → show **GHS**
*   Else → show **USD**
*   Allow manual override

### **5.2 Payment Providers**

*   GHS: Paystack / Flutterwave / Hubtel
*   USD: Stripe

### **5.3 Deposits**

*   Set deposit % in admin panel
*   Example: 50% deposit required for orders

***

# 6) TECH STACK (Recommended)

*   **Frontend Website**: Next.js (React), Tailwind
*   **Admin App**: Next.js separate folder OR same project but protected route
*   **Backend**: Node.js (API routes)
*   **Database**: PostgreSQL + Prisma
*   **File Storage**: AWS S3 or Cloudflare R2
*   **Email**: Resend / SendGrid
*   **Calendar**: Google Calendar API
*   **Payments**: Flutterwave/Paystack/Stripe

***

# 7) NO CUSTOMER ACCOUNTS REQUIREMENTS

### The website must:

❌ Not require login  
❌ Not create customer profiles with passwords

### Instead:

✔ Each order stores contact info  
✔ Admin can search customers by email/phone  
✔ Customers manage everything via email links

### Benefits:

*   Higher conversion
*   Zero user friction
*   Fits tailoring business perfectly

***

# 8) UX/UI NOTE (IMPORTANT)

### **Admin button placement (your requirement):**

*   Must be **hidden**
*   Examples:
    *   Very faint “Admin” text in footer
    *   In the copyright:
        `© 2026 Tailor Pro · a` (where "a" is hidden admin link)
    *   Or bottom-right invisible hotspot (0.5px wide)
    *   Or shortcut: press **A** twice → open admin login

Developer can implement based on your preference.

***

# 9) REVISED DATABASE CONSIDERATIONS (No Customer Auth)

### Users table becomes simplified:

    CUSTOMER
      id
      name
      email
      phone
      country
      measurement_json[]

No password fields needed.

Admin table is separate:

    ADMIN
      id
      email
      password_hash
      role

***

# 10) NEXT STEPS FOR DEVELOPER

Here’s what your Cursor agent needs to start:

### **Deliverables to Build**

1.  Public website (no login)
2.  Booking + order forms
3.  Measurement templates (dynamic)
4.  Upload of inspiration images
5.  Backend database/API
6.  Admin panel with login
7.  Hidden admin link
8.  Payment integration (GHS + USD)
9.  Auto Google Meet link for consultation bookings
10. Email automation

***


