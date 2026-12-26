# Your Name — Luxury Fine Jewellery E-Commerce & Advertising Platform

Full-stack luxury jewellery storefront and advertising platform inspired by the editorial design language of [tiffany.co.in](https://tiffany.co.in), built with:

- **Backend**: Django 5.1 + Django REST Framework + SimpleJWT Auth
- **Database**: **NeonDB (PostgreSQL)** via `DATABASE_URL` *(auto-falls back to SQLite in dev until you add your Neon connection string)*
- **Photo & Video Storage**: **Cloudinary** (`f_auto,q_auto` responsive transformations) *(auto-falls back to local `/media/` in dev until you add Cloudinary keys)*
- **Frontend**: React 18 + Vite + TypeScript + Tailwind CSS (lazy-loaded routes, sharp `0px` luxury aesthetic, responsive mobile-first design)

---

## Quick Start (Local)

### 1. Backend (`e:\Jewellery\backend`)
```powershell
cd e:\Jewellery\backend
.\.venv\Scripts\python.exe manage.py runserver 8000
```
*(Migrations and sample catalog/inquiries are already seeded.)*

### 2. Frontend (`e:\Jewellery\frontend`)
```powershell
cd e:\Jewellery\frontend
npm run dev
```
Open: **http://localhost:5173**

### 3. Admin Dashboard
Open: **http://localhost:5173/admin**
- **Email**: `admin@yourname.com`
- **Password**: `Admin@12345`

*(Change the password and rename `"Your Name"` / upload your real logo directly inside `/admin/settings`!)*

Backup Django Admin: **http://127.0.0.1:8000/django-admin/**

---

## Connecting NeonDB, Cloudinary & Email Notifications

Copy `backend/.env.example` to `backend/.env` and fill in:

1. **NeonDB (PostgreSQL)**
   ```env
   DATABASE_URL=postgresql://USER:PASSWORD@ep-xxxx.aws.neon.tech/neondb?sslmode=require
   ```
   Then run:
   ```powershell
   cd e:\Jewellery\backend
   .\.venv\Scripts\python.exe manage.py migrate
   .\.venv\Scripts\python.exe manage.py seed_jewellery
   ```

2. **Cloudinary (Photos & Videos)**
   ```env
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   CLOUDINARY_FOLDER=yourname_jewellery
   ```

3. **Instant Email Alerts on Inquiries / Appointments / Orders (Optional)**
   ```env
   EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USE_TLS=True
   EMAIL_HOST_USER=your_gmail@gmail.com
   EMAIL_HOST_PASSWORD=your_16_char_app_password
   ADMIN_NOTIFICATION_EMAIL=owner@yourbrand.com
   ```

---

## Key Features Included

### Storefront (Tiffany-Inspired Luxury UI/UX)
- Signature Tiffany Blue (`#81D8D0`) announcement bar, sticky 3-zone header, mega-menus & full-width search overlay
- Full-bleed Hero campaign banner (supports **both Video & Image** uploaded via Admin/Cloudinary)
- 5-column minimal featured creations carousel, 2-column editorial grid, 50/50 story split, 6-column moody teal category strip, appointment split, 3-column brand experience cards
- Filterable **Collections Page** (`Category`, `Collection`, `Base Material`, `Stone Type`, `Price`) + sorting + **3-col / 4-col density toggle**
- **Product Detail Page** with vertical thumbnail strip, video playback, square size selector (with out-of-stock diagonal strikethrough), slide-over **Size Guide Drawer**, split `MRP | Add To Bag` CTA, `Inquire / Contact a Client Advisor` modal, BIS Hallmark & Authenticity accordions, and 3-column trust strip
- Dedicated **Shopping Bag (`/cart`)** with Tiffany-Blue-bordered cards, gift wrapping options, order request/COD checkout, and shareable summary
- **Book Appointment (`/book-appointment`)**, **Contact & Inquiries (`/inquire`)**, **Boutique Locator (`/stores`)**, **Wishlist (`/wishlist`)**, **My Account (`/account`)**, and floating bottom-right **Client Care Drawer**

### Admin Dashboard (`/admin`)
- Real-time KPIs & live NeonDB/Cloudinary connection status indicators
- **Jewellery Catalog CRUD**: add/edit/delete products, upload multiple photos & videos directly to Cloudinary, manage sizes/variants, stock, and BIS hallmark fields
- **Customer Inquiries Inbox**: every product, bridal, bespoke, and advertising inquiry lands here with unread badge, status workflow, internal advisor notes, and **CSV Export**
- **Appointments & Orders Manager**: confirm viewings, track gift-wrapped orders, update dispatch statuses
- **Ads & Editorial Banners Manager**: publish/pause hero videos, editorial grids, split banners, and promo pills
- **Brand & Settings**: change `"Your Name"` to your final brand name, upload your logo, tune accent color, update announcement bar, phone/WhatsApp/email, and view Newsletter subscribers

### Error Handling, Security & Performance
- React Global `ErrorBoundary`, friendly 404 page, toast feedback, loading skeletons, empty states
- Unified Django DRF exception handler returning clean structured JSON errors
- JWT auth with silent token refresh, API rate limiting/throttling, CORS, GZip compression, `select_related`/`prefetch_related` query optimization, DB indexes, caching for public settings
- Route-level `React.lazy` code splitting (separate admin chunk), lazy-loaded images, and automatic Cloudinary `f_auto,q_auto` URL optimization
