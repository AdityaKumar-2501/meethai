# Mithai & Co. — Two-App Storefront + Private Admin Architecture

The **public e-commerce storefront** and the **private Admin Studio** are separated into **two independent Next.js 15 apps** inside the same repository — mirroring the exact Vercel monorepo split so you can deploy them as two separate Vercel projects from one GitHub repo.

- Shoppers visiting `/admin` on the public storefront get **404 Not Found**.
- `admin-app/` runs on its own domain (e.g., `admin.yourdomain.com`) and communicates with the storefront through a **server-to-server proxy** protected by a shared `ADMIN_API_SECRET`.

> **Full Architecture Documentation:** See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for the complete **HLD, LLD, SVG flow diagrams, API contracts, security model, motion graphics spec, white-label guide, and Vercel deployment instructions**, and [docs/design-philosophy.md](./docs/design-philosophy.md) for the **Gilded Jaali** visual manifesto.

## Repository Structure

```text
Meethai/                         ← Vercel Project 1 (Root Directory: ./)
├── content/                     ← Portable JSON store (swap to rebrand!)
│   ├── site.json
│   ├── theme.json
│   ├── categories.json
│   ├── products.json
│   ├── coupons.json
│   ├── orders.json
│   └── users.json
├── public/images/               ← Hero, product, hamper & promise images
├── src/                         ← Public Storefront (port 3000)
│   ├── app/
│   │   ├── page.tsx, shop/, products/, bag/, checkout/, login/, signup/, account/, orders/[id]/, about/
│   │   └── api/
│   │       ├── auth/            ← Customer login/signup/logout/me (scrypt + HttpOnly cookie)
│   │       ├── account/         ← Personal details editor (no address section) & order history
│   │       ├── coupons/validate/
│   │       ├── orders/          ← Auth-gated checkout, confirmation receipt & atomic stock
│   │       ├── store/           ← Public catalog read
│   │       └── internal/admin/  ← Secret-protected server-to-server endpoints (x-admin-secret)
│   └── lib/
│       ├── whatsapp.ts          ← wa.me query & order-receipt link builders
│       ├── notifications.ts     ← Swappable NotificationAdapter (order confirmations)
│       └── repositories/        ← Swappable StoreRepository & CheckoutAdapter interfaces
└── admin-app/                   ← Vercel Project 2 (Root Directory: admin-app)
    ├── package.json             ← 100% standalone (no file:.. dependency)
    └── src/
        ├── app/
        │   ├── login/page.tsx   ← Admin email + password login
        │   ├── page.tsx         ← Protected Admin Studio (port 3001)
        │   └── api/
        │       ├── auth/        ← Signed HttpOnly admin session cookies
        │       └── proxy/       ← Server-to-server proxy injecting x-admin-secret
        └── components/admin/    ← Products, Orders, Categories, Coupons, Content, Theme
```

## Running Locally

**Terminal 1 — Main Public Storefront (`http://localhost:3000`):**
```powershell
npm install
npm run dev
```

**Terminal 2 — Standalone Admin Studio (`http://localhost:3001`):**
```powershell
cd admin-app
npm install
npm run dev
```

### Default Local Credentials
- **Customer demo account (Storefront `/login`):** `aditi@mithai.demo` / `SweetDemo123!`
- **Admin Studio (`http://localhost:3001/login`):** `admin@mithaiandco.in` / `mithai-admin-2026`

## Deploying Both Apps Separately on Vercel (Same Repo)

Create **two Vercel projects** connected to the same Git repository:

### Project 1 — Public Storefront
- **Root Directory:** `./` (leave empty / default)
- **Connect or reuse Upstash Redis (free tier):** Either connect your existing `petal-catalog` (or a new Upstash database) via **Vercel Storage → Connect Project**, **or** copy `KV_REST_API_URL` & `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN`) into this project's Environment Variables. Every key is namespaced with `UPSTASH_KEY_PREFIX` (default: `mithai:*`), so multiple stores share one free database with zero key collisions! Our factory in `src/lib/repositories/index.ts` auto-seeds from `content/*.json` on first load and falls back to local JSON files on your computer.
- **Environment Variables:**
  - `ADMIN_API_SECRET` — generate a long random secret (must match Project 2)
  - `CUSTOMER_SESSION_SECRET` — long random string
  - `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` — auto-populated by Vercel Upstash integration
  - `CHECKOUT_ADAPTER=demo` *(swap to Razorpay/Stripe later)*

### Project 2 — Private Admin Studio
- **Root Directory:** `admin-app`
- **Environment Variables:**
  - `STOREFRONT_API_URL` — your Project 1 Vercel URL (e.g. `https://mithaiandco.vercel.app`)
  - `NEXT_PUBLIC_STOREFRONT_URL` — same public storefront URL
  - `ADMIN_API_SECRET` — **exact same** secret as Project 1
  - `ADMIN_EMAIL` — your real admin email
  - `ADMIN_PASSWORD` — strong admin password
  - `SESSION_SECRET` — long random string (different from `ADMIN_API_SECRET`)

> **Important note for Vercel serverless hosting:** Vercel's runtime filesystem is read-only, so once you go live with real orders/edits, implement a Postgres/Supabase/Upstash adapter conforming to `StoreRepository` in `src/lib/repositories/types.ts` and switch the factory in `src/lib/repositories/index.ts`. No page or UI component needs to change.

## Key Storefront Features
- **Shareable Order Confirmations (`/orders/[id]`):** Every placed order returns a structured `confirmation` payload with Copy summary, Print/Save PDF receipt, and WhatsApp share links (owner-only access enforced server-side).
- **WhatsApp Queries & Order Help:** Configure `brand.whatsappNumber` in `content/site.json` or Admin Studio (`Content → Brand identity`). Powers the floating help button, Footer icon, PDP `"Ask on WhatsApp"` button, and per-order `"Share receipt"` / `"Order query"` links.
- **Customer Personal Details (`/account`):** Signed-in shoppers can edit their name, email, and mobile number inline (`PATCH /api/account/profile`) — no saved address section in the customer account UI.

## Rebrand Into a New E-Commerce Store
Update the JSON files inside `content/` (or edit live from `admin-app/`): `site.json`, `theme.json`, `categories.json`, `products.json`, and `coupons.json`.

> **Current Typography:** `Titan One` (hero & promo banners), `Chicle` (sweet accents), `Fredoka` (section titles & brand mark), and `Plus Jakarta Sans` (product card titles, weights, prices & UI), synced across both `./` and `admin-app/`. See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for the full design and maintenance changelog.
