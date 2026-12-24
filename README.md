# Tap Out Accessories

Dark gothic Y2K streetwear jewelry e-commerce store for India selling heavyweight **316L stainless steel** chains, rings, bracelets, keychains, and photo lockets (`https://tapoutaccessories.vercel.app`).

---

## Architecture (Split Monorepo)

This repository is an npm workspace split into two independent, deployable apps:

```text
TAP-OUT-ACCESSORIES/
├── package.json                 # Root npm workspaces & unified dev/seed/build scripts
├── scripts/dev.mjs              # Launches backend (:4000) & frontend (:5173) together
├── frontend/                    # React 18 + Vite 6 + Tailwind CSS 3 + React Router v6
│   ├── public/                  # 62 optimized WebP assets, favicons, robots.txt, sitemap.xml, llms.txt, security.txt
│   ├── scripts/prerender.mjs    # Build-time static prerendering for all 32 public routes + sitemap generation
│   ├── src/
│   │   ├── config/store.js      # Centralized shipping (₹1,299+ free / ₹99 flat), WhatsApp, contact & coupons
│   │   ├── context/             # Hydration-safe Products, Cart, Wishlist, and Toast providers
│   │   ├── components/          # Layout, Shop, Admin, UI, and SEO components
│   │   ├── pages/               # Storefront pages + protected /admin dashboard
│   │   ├── entry-server.jsx     # SSR entry for static build-time prerendering
│   │   └── main.jsx             # Route-chunk preloading + React 18 hydrateRoot
│   ├── vercel.json              # Security headers, CSP, 301 legacy slug redirects & SPA rewrites
│   └── .env.example             # VITE_API_URL
└── backend/                     # Node.js + Express API (local + Vercel Serverless)
    ├── api/index.js             # Vercel Serverless entry exporting the Express app
    ├── config/store.js          # Server-side shipping, coupons, and WhatsApp config
    ├── data/initialProducts.js  # 21 initial catalog products
    ├── scripts/seed.mjs         # One-time super_admin creation + product seeding (+ optional Cloudinary upload)
    ├── server/
    │   ├── app.js               # Express app, Helmet, credentialed CORS, cookies, routes & error handling
    │   ├── index.js             # Local dev HTTP listener (http://localhost:4000)
    │   ├── lib/                 # env, Supabase service client, Cloudinary upload_stream, Zod validators
    │   ├── middleware/auth.js   # JWT httpOnly cookie auth + live DB is_active check + super_admin guard
    │   └── routes/              # /api/products, /api/orders, /api/admin/*
    ├── supabase/schema.sql      # Postgres schema (products, admins, orders, order_number_seq, triggers & RLS)
    ├── vercel.json              # Routes all requests to api/index.js
    └── .env.example             # Server-only secrets
```

---

## Store Policies & Centralized Configuration

Shipping rules, contact info, WhatsApp number, and promo codes live in:
- `frontend/src/config/store.js`
- `backend/config/store.js`

Current values:
- **Free Shipping Threshold**: Orders **≥ ₹1,299** ship free across India; orders below ₹1,299 incur a **₹99** flat fee.
- **WhatsApp Order Desk**: `+91 75600 54818` (`https://wa.me/917560054818`)
- **Support Email**: `workwith.tapout@gmail.com`
- **Promo Code**: `TAPOUT10` (10% off subtotal)

---

## Environment Variables

### 1. Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | Local API port (default `4000`) |
| `NODE_ENV` | No | `development` or `production` |
| `FRONTEND_URL` | Yes | Comma-separated allowed CORS origins (e.g. `http://localhost:5173,https://tapoutaccessories.vercel.app`) |
| `CROSS_SITE_COOKIES` | Prod | Set `true` when frontend and backend are hosted on separate Vercel domains (`SameSite=None; Secure`) |
| `SESSION_SECRET` | Yes | Random signing secret (32+ characters) for admin JWT cookies |
| `SUPABASE_URL` | Yes | Your Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-only Supabase Service Role key (never expose to frontend) |
| `CLOUDINARY_CLOUD_NAME` | Upload | Cloudinary cloud name for `/api/admin/upload` |
| `CLOUDINARY_API_KEY` | Upload | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Upload | Server-only Cloudinary API secret |
| `SUPER_ADMIN_USERNAME` | Seed | Initial `super_admin` username used by `npm run seed` |
| `SUPER_ADMIN_PASSWORD` | Seed | Initial `super_admin` password (min 8 chars; bcrypt cost 12, never logged) |
| `GOOGLE_SHEETS_WEBHOOK_URL` | Newsletter | Deployed Google Apps Script Web App URL (`backend/google-apps-script/newsletter-webhook.gs`) receiving Footer & Tattoos drop-alert emails |
| `GOOGLE_SHEETS_CONTACT_WEBHOOK_URL` | Contact | Separate Google Apps Script Web App URL (`backend/google-apps-script/contact-webhook.gs`) receiving `/contact` form submissions |

### 2. Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | Prod | Leave empty locally to use Vite's `/api` proxy. In production, set to your backend Vercel URL (e.g. `https://tapoutaccessories-api.vercel.app`). |

---

## Supabase Setup & Seeding

1. Open your Supabase project's **SQL Editor**.
2. Paste and execute the full contents of `backend/supabase/schema.sql`.
   - Creates `products` (with Postgres generated `discount_percentage` column & `updated_at` trigger), `admins`, `orders` (with `order_number_seq` starting at `1001` generating `TO-1001`, `TO-1002`, ...), and enables **Row Level Security (RLS)** on all tables.
3. Configure `backend/.env` with `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPER_ADMIN_USERNAME`, `SUPER_ADMIN_PASSWORD` (and optional Cloudinary credentials to upload local product photography automatically).
4. Run the one-time seed script from the repository root:

```bash
npm install
npm run seed
```

Pass `--skip-cloudinary` (`npm --workspace=backend run seed -- --skip-cloudinary`) if you want to seed products immediately with local `/images/products/*.webp` paths before configuring Cloudinary.

---

## Local Development

Run both the Express API (`http://localhost:4000`) and Vite Storefront (`http://localhost:5173`, proxying `/api` to `:4000`) in one command:

```bash
npm run dev
```

Individual workspace scripts:
- `npm run dev:backend` — API server only (`http://localhost:4000`)
- `npm run dev:frontend` — Frontend dev server only (`http://localhost:5173`)
- `npm run build` — Production Vite client build + SSR build + 32-route static prerender + `sitemap.xml` generation
- `npm run preview` — Preview built `frontend/dist`

---

## Admin Panel (`/admin`) & WhatsApp Checkout

- **Admin Panel**: Navigate to `/admin` and sign in with your admin **username** and password (email login is disabled; `POST /api/admin/auth/login` is rate-limited).
  - **Products tab**: Search, filter by category, toggle `in_stock` instantly per row, create/edit products with live discount % calculation and multi-image Cloudinary upload (with drag/reorder + delete), and confirm deletions.
  - **Orders tab** (visible to all active admins): View newest-first WhatsApp orders in IST with order numbers (`TO-1001`), itemized details, discounts, shipping, grand totals, and order-number search.
  - **Admins tab** (`super_admin` only, enforced on the server): Add standard admins, enable/disable accounts, reset passwords, and delete accounts (self-disable and self-delete are blocked).
- **WhatsApp Checkout**: Tapping **Buy Now** in the Shopping Bag drawer or `/cart` calls `POST /api/orders` to validate real prices and stock against Supabase, persists the order with a sequential server-generated order number, and launches `https://wa.me/917560054818?text=...` (with a confirmation banner and popup-blocker fallback link).

---

## Deploying to Vercel (Two Projects)

Deploy `backend/` and `frontend/` as two separate Vercel projects connected to the same repository:

1. **Backend Project** (Root Directory: `backend`)
   - Framework Preset: `Other` (uses `backend/vercel.json` -> `api/index.js`)
   - Set all secrets from `backend/.env.example`
   - Set `NODE_ENV=production`
   - Set `CROSS_SITE_COOKIES=true`
   - Set `FRONTEND_URL=https://tapoutaccessories.vercel.app`
2. **Frontend Project** (Root Directory: `frontend`)
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Environment Variable: `VITE_API_URL=https://<your-backend-project>.vercel.app`
#   T A P O U T A C C E S S O R I E S  
 