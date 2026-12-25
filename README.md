# Tap Out Accessories

Dark gothic Y2K streetwear jewelry e-commerce store for India selling heavyweight **316L stainless steel** chains, rings, bracelets, keychains, and photo lockets.

- **Live Storefront:** [tapoutaccessories.vercel.app](https://tapoutaccessories.vercel.app)
- **Instagram:** [@tapout.access](https://www.instagram.com/tapout.access)
- **Support:** `workwith.tapout@gmail.com` · WhatsApp `+91 75600 54818`

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 18, Vite 6, Tailwind CSS 3, React Router v6, Framer Motion, `react-helmet-async` |
| **Backend** | Node.js (ESM), Express, Helmet, Zod, `bcryptjs`, JWT (`httpOnly` cookies), `express-rate-limit` |
| **Database** | Supabase (PostgreSQL + Row Level Security + sequential `TO-1001+` order numbers) |
| **Media** | Cloudinary (automatic WebP optimization & 1200×1200 capping) |
| **Leads & Support** | Google Sheets via Google Apps Script webhooks (Newsletter/Drop Alerts & Contact Form) |
| **Hosting** | Vercel (Frontend + static prerendered SEO routes) & Render / Vercel Serverless (Backend API) |

---

## Project Structure (Split Monorepo)

```text
TAP-OUT-ACCESSORIES/
├── package.json                  # Root npm workspaces & unified dev/seed/build scripts
├── scripts/
│   └── dev.mjs                   # Launches backend (:4000) & frontend (:5173) together
├── frontend/
│   ├── public/                   # Optimized WebP images, favicons, robots.txt, sitemap.xml, llms.txt
│   ├── scripts/
│   │   └── prerender.mjs         # Build-time static prerendering for 33 public routes + sitemap.xml
│   ├── src/
│   │   ├── config/store.js       # Centralized shipping, WhatsApp, contact, promo codes & admin path
│   │   ├── context/              # Hydration-safe Products, Cart, Wishlist, and Toast providers
│   │   ├── components/           # Layout, Shop (CartDrawer, Search), Admin tabs, UI & SEO
│   │   ├── pages/                # Home, Shop, ProductDetail, Cart, Wishlist, About, Contact, Privacy, Terms, Admin
│   │   ├── entry-server.jsx      # SSR entry for static prerendering
│   │   └── main.jsx              # Route-chunk preloading + React 18 hydrateRoot
│   ├── vercel.json               # Security headers, CSP, 301 legacy redirects & SPA rewrites
│   └── .env.example
└── backend/
    ├── api/index.js              # Vercel Serverless entry exporting the Express app
    ├── config/store.js           # Server-side shipping rules, coupons & contact config
    ├── data/initialProducts.js   # Initial 21-product catalog
    ├── google-apps-script/       # Apps Script webhooks for Newsletter & Contact Google Sheets
    ├── scripts/seed.mjs          # One-time super_admin setup & product seeding (+ optional Cloudinary upload)
    ├── server/
    │   ├── app.js                # Express app, Helmet, CORS, cookies, routes & error handler
    │   ├── index.js              # Local / Render HTTP server
    │   ├── lib/                  # env, Supabase client, Cloudinary uploader, Zod validators
    │   ├── middleware/auth.js    # JWT httpOnly cookie auth + live DB is_active check + super_admin guard
    │   └── routes/               # /api/products, /api/orders, /api/newsletter, /api/contact, /api/admin/*
    ├── supabase/schema.sql       # Tables (products, admins, orders), triggers, grants & RLS
    ├── vercel.json               # Vercel Serverless rewrite config
    └── .env.example
```

---

## Key Features

- **Storefront & SEO:** 33 build-time prerendered routes (Home, Shop, Rings, Bracelets, Keychains, Chains, Pendants & Lockets, Tattoos Coming Soon, About, Contact, Privacy Policy, Terms & Conditions, and product pages), auto-generated `sitemap.xml`, JSON-LD schemas, and compressed WebP assets.
- **Verified WhatsApp Checkout:** Customers must agree to the Privacy Policy and Terms & Conditions in the bag before checkout. Tapping **Buy Now** validates live stock and prices on the server (`POST /api/orders`), saves the order with a sequential ID (`TO-1001+`), and opens WhatsApp pre-filled with the order summary.
- **Protected Admin Dashboard:** Located at the private path configured in `frontend/src/config/store.js` (`adminPath`), secured with username-only login, rate limiting, and 8-hour `httpOnly` JWT cookies:
  - **Products:** Search, category filters, instant 1-click In Stock / Sold Out toggles, live discount calculation, and multi-image Cloudinary WebP uploads with drag/reorder.
  - **Orders:** Newest-first order list with IST timestamps, product thumbnails, itemized breakdowns, order-number search, and order deletion with confirmation.
  - **Admins (`super_admin` only):** Create staff accounts, enable/disable access immediately, reset passwords, and remove accounts.
- **Google Sheets Integration:** Footer newsletter and Tattoos drop alerts log to one Google Sheet; Contact form submissions (including Mobile Number) log to a separate Google Sheet.

---

## Store Rules & Configuration

Centralized in `frontend/src/config/store.js` and `backend/config/store.js`:

- **Shipping:** Free across India on orders **₹1,299+**; **₹99** flat shipping below ₹1,299.
- **Promo Code:** `TAPOUT10` (10% off order subtotal).
- **WhatsApp Order Desk:** `+91 75600 54818`
- **Address:** Sujja Baggi, Baijnath Subdistrict, Kangra District, Himachal Pradesh 176077

---

## Environment Variables

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and fill in your values:

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | Local API port (default `4000`) |
| `NODE_ENV` | No | `development` or `production` |
| `FRONTEND_URL` | Yes | Comma-separated allowed CORS origins (e.g. `http://localhost:5173,https://tapoutaccessories.vercel.app`) |
| `CROSS_SITE_COOKIES` | Prod | Set `true` when frontend and backend are on different domains (`SameSite=None; Secure; Partitioned`) |
| `SESSION_SECRET` | Yes | Random 32+ character signing secret for admin JWT cookies |
| `SUPABASE_URL` | Yes | Your Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-only Supabase Service Role key (never expose to frontend) |
| `CLOUDINARY_CLOUD_NAME` | Upload | Cloudinary cloud name for `/api/admin/upload` |
| `CLOUDINARY_API_KEY` | Upload | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Upload | Server-only Cloudinary API secret |
| `SUPER_ADMIN_USERNAME` | Seed | Owner `super_admin` username used by `npm run seed` |
| `SUPER_ADMIN_PASSWORD` | Seed | Owner `super_admin` password (min 8 chars, hashed with bcrypt cost 12) |
| `GOOGLE_SHEETS_WEBHOOK_URL` | Optional | Google Apps Script Web App URL for Newsletter & Tattoos drop alerts |
| `GOOGLE_SHEETS_CONTACT_WEBHOOK_URL` | Optional | Separate Google Apps Script Web App URL for Contact form submissions |

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | Prod | Leave blank locally to use Vite's `/api` proxy (`localhost:4000`). In production, set to your deployed backend URL. |

---

## Database Setup & Seeding

1. Open your Supabase project's **SQL Editor**.
2. Run the full contents of `backend/supabase/schema.sql` (creates `products`, `admins`, `orders`, `order_number_seq`, triggers, RLS policies, and `service_role` grants).
3. Configure `backend/.env`.
4. Install dependencies and run the seed script from the repository root:

```bash
npm install
npm run seed
```

To seed products immediately with local `/images/products/*.webp` paths before configuring Cloudinary:

```bash
npm --workspace=backend run seed -- --skip-cloudinary
```

---

## Local Development

Run both the backend (`http://localhost:4000`) and frontend (`http://localhost:5173`, proxying `/api` to `:4000`) from the **repository root**:

```bash
npm run dev
```

Other workspace scripts:

| Command | Purpose |
| --- | --- |
| `npm run dev:backend` | Run only the Express API server (`http://localhost:4000`) |
| `npm run dev:frontend` | Run only the Vite storefront (`http://localhost:5173`) |
| `npm run build` | Production client build + SSR build + 33-route static prerender + `sitemap.xml` |
| `npm run preview` | Preview the built `frontend/dist` bundle locally |
| `npm run seed` | Create/update `super_admin` and seed initial products into Supabase |

---

## Deployment

Deploy `backend/` and `frontend/` as two separate services from this repository:

### 1. Backend (Render or Vercel)
- **Root Directory:** `backend`
- **Start Command (Render):** `npm start` *(or Vercel Serverless via `backend/vercel.json` -> `api/index.js`)*
- **Environment Variables:** All values from `backend/.env.example`, plus:
  - `NODE_ENV=production`
  - `CROSS_SITE_COOKIES=true`
  - `FRONTEND_URL=https://tapoutaccessories.vercel.app`

### 2. Frontend (Vercel)
- **Root Directory:** `frontend`
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:** `VITE_API_URL=https://your-backend-url.onrender.com`
