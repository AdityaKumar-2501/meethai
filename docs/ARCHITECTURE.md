# Mithai & Co. — Architecture & Technical Documentation (HLD, LLD & Flows)

> **Purpose:** Complete engineering reference for the modular **two-app Next.js 15 e-commerce platform** (Public Storefront + Standalone Private Admin Studio). Use this document to onboard engineers, deploy both apps separately on Vercel, swap the JSON store for a real database, integrate live payments, or rebrand the storefront into a brand-new store.

---

## Table of Contents

1. [System Overview & Design Principles](#1-system-overview--design-principles)
2. [High-Level Design (HLD)](#2-high-level-design-hld)
3. [Repository Structure](#3-repository-structure)
4. [End-to-End Flow Diagrams (SVG)](#4-end-to-end-flow-diagrams-svg)
   - [4.1 Storefront Browsing, Search & Unwrap Flow](#41-storefront-browsing-search--unwrap-flow)
   - [4.2 Customer Authentication Flow](#42-customer-authentication-flow)
   - [4.3 Cart, Coupon & Auth-Gated Checkout Flow](#43-cart-coupon--auth-gated-checkout-flow)
   - [4.4 Standalone Admin Proxy & Live Mutation Flow](#44-standalone-admin-proxy--live-mutation-flow)
5. [Low-Level Design (LLD)](#5-low-level-design-lld)
   - [5.1 Domain Models & Zod Schemas](#51-domain-models--zod-schemas)
   - [5.2 Repository & Checkout Adapter Interfaces](#52-repository--checkout-adapter-interfaces)
   - [5.3 Atomic JSON Persistence & Concurrency Mutex](#53-atomic-json-persistence--concurrency-mutex)
   - [5.4 Pricing, Shipping & Coupon Rules](#54-pricing-shipping--coupon-rules)
   - [5.5 Cryptography, Sessions & Cookie Isolation](#55-cryptography-sessions--cookie-isolation)
6. [Complete API Contract Reference](#6-complete-api-contract-reference)
7. [Design System, Motion Graphics & Responsive Patterns](#7-design-system-motion-graphics--responsive-patterns)
8. [White-Label Rebranding Guide](#8-white-label-rebranding-guide)
9. [Environment Variables & Two-App Vercel Deployment](#9-environment-variables--two-app-vercel-deployment)
10. [Security Model & Migration Roadmap](#10-security-model--migration-roadmap)

---

## 1. System Overview & Design Principles

| Principle | How This Repository Applies It |
|---|---|
| **Two-App Security Split** | Public storefront (`./`) has **zero** `/admin` UI routes or browser admin login APIs (visiting `/admin` returns `404`). Admin lives in a fully standalone Next.js app (`admin-app/`) deployed on its own Vercel project/domain. |
| **Content-Driven Generalization** | Brand name, palette hex tokens, navigation links, hero copy, categories, products, variants, coupons, promises, and reviews live in `content/*.json`. Swapping those files builds a new e-commerce brand without rewriting components. |
| **Adapter-First Architecture** | Storage (`StoreRepository`) and payments (`CheckoutAdapter`) are isolated behind TypeScript interfaces in `src/lib/repositories/types.ts`. Replacing JSON with Postgres/Prisma/Supabase or demo checkout with Razorpay/Stripe touches only the adapter layer. |
| **Zero Trust Client State** | Item prices, coupon discounts, delivery fees, stock checks, `userId`/`userEmail` ownership, and admin secrets are strictly validated or derived on the server. |
| **Editorial Craft & Mobile-First UX** | Custom **Gilded Jaali** algorithmic canvas backgrounds, weighted Framer Motion transitions (`prefers-reduced-motion` compliant), native-feel mobile bottom tab bar, sticky PDP Add-to-Cart bar, and mobile Admin product cards. |

---

## 2. High-Level Design (HLD)

![Two-App Storefront and Private Admin Architecture (HLD)](./diagrams/hld-architecture.svg)

### Key Architectural Boundaries
- **No `file:..` monorepo imports in `admin-app`:** `admin-app/` is 100% standalone with its own `package.json`, `tsconfig.json`, and `node_modules`. It communicates with the storefront exclusively over HTTP.
- **Hidden `ADMIN_API_SECRET`:** The browser talking to `admin-app` never sees `ADMIN_API_SECRET`. Only `admin-app`'s server-side proxy (`/api/proxy/[...path]`) and SSR page loader attach the `x-admin-secret` header.
- **Two Separate Cookie Scopes:** Customer sessions (`store_customer_session`) and Admin sessions (`mithai_admin_session`) use distinct cookie names, distinct secrets, and distinct app origins.

---

## 3. Repository Structure

```text
Meethai/                                  # Vercel Project 1: Public Storefront (Root: ./)
├── content/                              # Portable JSON datastore (swap to rebrand)
│   ├── site.json                         # Brand, nav, hero, marquee, promises, reviews, footer
│   ├── theme.json                        # Color tokens, font names, border radii
│   ├── categories.json                   # Collection cards, pastel tones, shop tabs
│   ├── products.json                     # Products, galleries, variants, stock, metadata
│   ├── coupons.json                      # Fixed & percentage discount codes
│   ├── orders.json                       # Persisted orders (demo + authenticated)
│   └── users.json                        # Customer accounts with scrypt password hashes
├── docs/
│   ├── diagrams/                         # Standalone SVG HLD & flow diagrams
│   │   ├── hld-architecture.svg
│   │   ├── flow-browsing.svg
│   │   ├── flow-customer-auth.svg
│   │   ├── flow-checkout.svg
│   │   └── flow-admin-proxy.svg
│   ├── design-philosophy.md              # "Gilded Jaali" algorithmic & visual manifesto
│   └── ARCHITECTURE.md                   # This document
├── public/
│   ├── images/                           # Hero, products, hampers & Why Choose Us photos
│   └── uploads/                          # Admin-uploaded images (local dev / persistent disk)
├── src/
│   ├── app/
│   │   ├── layout.tsx                    # Loads Google Fonts, injects theme CSS vars, wraps providers
│   │   ├── globals.css                   # Tailwind v4 tokens, editorial inputs/buttons, keyframes
│   │   ├── not-found.tsx                 # Branded 404 page
│   │   ├── page.tsx                      # Home page (SSR loads live JSON)
│   │   ├── shop/page.tsx                 # Collection & filtering page
│   │   ├── products/[slug]/page.tsx      # Product detail page
│   │   ├── bag/page.tsx                  # Shopping bag + coupon validation
│   │   ├── checkout/page.tsx             # Auth-gated checkout + confirmation modal
│   │   ├── login/page.tsx                # Customer sign in (?next= supported)
│   │   ├── signup/page.tsx               # Customer registration (?next= supported)
│   │   ├── account/page.tsx              # Customer personal details (no address book) & orders
│   │   ├── orders/[id]/page.tsx          # Printable, shareable order confirmation receipt (owner-only)
│   │   ├── about/page.tsx                # Brand story & shipping info
│   │   └── api/
│   │       ├── store/route.ts            # GET public catalog & config
│   │       ├── coupons/validate/route.ts # POST coupon validation
│   │       ├── orders/route.ts           # POST auth-gated order creation + confirmation payload
│   │       ├── orders/[id]/route.ts      # GET owner-scoped order receipt + WhatsApp share links
│   │       ├── auth/
│   │       │   ├── signup/route.ts       # POST create customer account
│   │       │   ├── login/route.ts        # POST verify customer credentials
│   │       │   ├── logout/route.ts       # POST clear customer cookie
│   │       │   └── me/route.ts           # GET current public customer profile
│   │       ├── account/
│   │       │   ├── orders/route.ts       # GET authenticated customer's own orders
│   │       │   └── profile/route.ts      # PATCH update { name, email, phone } + refresh session cookie
│   │       └── internal/admin/           # x-admin-secret protected endpoints
│   │           ├── bootstrap/route.ts    # GET full admin state (incl. inactive products)
│   │           ├── site/route.ts         # PUT site.json
│   │           ├── theme/route.ts        # PUT theme.json
│   │           ├── products/route.ts     # POST create product
│   │           ├── products/[id]/route.ts# PUT update / DELETE product
│   │           ├── categories/route.ts   # POST save category
│   │           ├── categories/[id]/route.ts # DELETE category
│   │           ├── coupons/route.ts      # POST save coupon
│   │           ├── coupons/[code]/route.ts # DELETE coupon
│   │           ├── orders/[id]/route.ts  # PATCH status / DELETE order
│   │           └── upload/route.ts       # POST multipart image upload
│   ├── components/
│   │   ├── providers/StoreProvider.tsx   # Cart, wishlist, coupon, overlays & customer auth state
│   │   ├── layout/
│   │   │   ├── Header.tsx                # Sticky nav, active ?category underline, account icon
│   │   │   ├── Footer.tsx                # Floating blush card footer + WhatsApp query button
│   │   │   ├── MobileBottomNav.tsx       # Native-feel mobile tab bar (< md)
│   │   │   └── WhatsAppFloat.tsx         # Floating WhatsApp concierge help button
│   │   ├── motion/
│   │   │   ├── AmbientChrome.tsx         # Mounts ScrollProgress + JaaliAmbientCanvas
│   │   │   ├── JaaliAmbientCanvas.tsx    # Seeded octagonal brass-jaali + rising varq motes
│   │   │   ├── HeroInteractiveShowcase.tsx # 3D tilt, specular sheen, shoppable hotspot pins
│   │   │   ├── MarqueeBand.tsx           # Full-bleed tilted royal plum satin ribbon
│   │   │   ├── ParallaxFrame.tsx         # Scroll-coupled image depth
│   │   │   ├── PromoBannerArt.tsx        # Harmonic 12-petal golden rangoli canvas
│   │   │   ├── PromiseCardArt.tsx        # 3 bespoke card motifs (ripples/starburst/lattice)
│   │   │   ├── RevealText.tsx            # Editorial mask-reveal display headline
│   │   │   ├── RibbonCurtain.tsx         # PDP gallery satin-curtain entrance
│   │   │   └── ScrollProgress.tsx        # Fixed top gradient reading progress bar
│   │   ├── store/
│   │   │   ├── HomeClient.tsx            # Composes all homepage bands & interactions
│   │   │   ├── ShopClient.tsx            # Filter pills, modal, sort, animated product grid
│   │   │   ├── ProductCard.tsx           # Responsive 2-col mobile / 3-4 col desktop card
│   │   │   ├── ProductDetailClient.tsx   # Gallery, zoom, variants, WhatsApp query & sticky mobile bar
│   │   │   ├── OrderReceiptClient.tsx    # Printable/shareable confirmation receipt + WhatsApp actions
│   │   │   ├── UnwrapShowcase.tsx        # Scroll-scrubbed (desktop) & tap-to-open (mobile) box
│   │   │   ├── ReviewsSection.tsx        # Count-up stats, filter tabs, Polaroid spotlight deck
│   │   │   └── StoreOverlays.tsx         # Quick view, zoom, toast, search, wishlist, mobile menu
│   │   ├── auth/AuthCardClient.tsx       # Shared Login & Sign Up card with safe ?next redirect
│   │   ├── account/AccountClient.tsx     # Personal details editor (no address section) & orders
│   │   └── ui/
│   │       ├── BrandIcon.tsx             # Geometric SVG emblems (flower, sparkle, diamond)
│   │       └── Motion.tsx                # Shared FadeUp, StaggerGrid, StaggerItem helpers
│   └── lib/
│       ├── schemas.ts                    # Shared Zod validation schemas & TS types
│       ├── pricing.ts                    # Pure discount, delivery & item resolution rules
│       ├── motion.ts                     # Editorial easing & spring constants
│       ├── auth.ts                       # Storefront x-admin-secret verifier
│       ├── customer-auth.ts              # scrypt hashing & HMAC customer session cookies
│       ├── whatsapp.ts                   # wa.me link & formatted receipt/query message builders
│       ├── notifications.ts              # Swappable NotificationAdapter (order confirmations)
│       ├── revalidate.ts                 # Next.js cache path revalidation helper
│       ├── utils.ts                      # cn, formatMoney, toneBgClass, slugify, safeImageSrc
│       └── repositories/
│           ├── types.ts                  # StoreRepository & CheckoutAdapter contracts
│           ├── json-store.ts             # Atomic locked JSON implementation (local dev)
│           ├── upstash-store.ts          # Zero-dependency Upstash Redis REST adapter (Vercel)
│           └── index.ts                  # Adapter factory (auto-selects Upstash or JSON)
└── admin-app/                            # Vercel Project 2: Private Admin Studio (Root: admin-app)
    ├── package.json                      # Standalone Next.js 15 app (port 3001)
    ├── next.config.ts
    ├── tsconfig.json
    ├── postcss.config.mjs
    ├── .env.example
    └── src/
        ├── app/
        │   ├── layout.tsx, globals.css   # noindex/nofollow metadata, matching fonts/tokens
        │   ├── page.tsx                  # Protected Admin Dashboard (SSR bootstrap fetch)
        │   ├── login/page.tsx            # Admin email + password login
        │   └── api/
        │       ├── auth/login/route.ts   # Credential verification + HttpOnly cookie
        │       ├── auth/logout/route.ts  # Cookie clear
        │       └── proxy/[...path]/route.ts # Server-to-server proxy adding x-admin-secret
        ├── components/
        │   ├── ui/BrandIcon.tsx
        │   └── admin/
        │       ├── AdminLoginClient.tsx
        │       ├── AdminShell.tsx        # Sidebar nav, KPI overview, API orchestration, toasts
        │       ├── ProductsTab.tsx       # Desktop table + mobile cards + variant editor modal
        │       ├── CategoriesOrdersTab.tsx # Categories, Orders status selector, Coupons CRUD
        │       ├── ContentThemeTab.tsx   # Live Brand/Hero/Shipping editor + Theme Color Studio
        │       └── ImageUploadInput.tsx  # Multipart upload via /api/proxy/upload
        └── lib/
            ├── admin-auth.ts             # timingSafeEqual login + HMAC session cookie
            ├── storefront-client.ts      # Server-side fetch wrapper injecting x-admin-secret
            ├── schemas.ts                # Standalone copy of Zod contracts
            └── utils.ts                  # safeImageSrc prefixes NEXT_PUBLIC_STOREFRONT_URL
```

---

## 4. End-to-End Flow Diagrams (SVG)

### 4.1 Storefront Browsing, Search & Unwrap Flow

![Storefront Browsing, Hotspot Quick View, Unwrap and Bag Flow](./diagrams/flow-browsing.svg)

### 4.2 Customer Authentication Flow

![Customer Authentication Flow Sequence Diagram](./diagrams/flow-customer-auth.svg)

### 4.3 Cart, Coupon & Auth-Gated Checkout Flow

![Cart, Coupon Validation, Auth-Gated Checkout and Atomic Stock Flow](./diagrams/flow-checkout.svg)

### 4.4 Standalone Admin Proxy & Live Mutation Flow

![Standalone Admin Studio Proxy & Live Mutation Flow](./diagrams/flow-admin-proxy.svg)

---

## 5. Low-Level Design (LLD)

### 5.1 Domain Models & Zod Schemas

All runtime validation and TypeScript types derive from a single source of truth in `src/lib/schemas.ts`:

| Schema | Key Fields | Constraints |
|---|---|---|
| `siteConfigSchema` | `brand` (incl. optional `whatsappNumber`), `announcement`, `navigation`, `shipping`, `hero`, `benefitsStrip`, `homeSections`, `shopPage`, `aboutPage`, `checkout`, `footer` | `currency` (`code`, `symbol`, `locale`), optional `image` on `promises.items` |
| `themeConfigSchema` | `colors` (14 tokens), `typography`, `radii` | Strict 6-digit hex regex (`/^#[0-9a-fA-F]{6}$/`) |
| `categorySchema` | `id`, `slug`, `name`, `description`, `image`, `tone`, `showInShopTabs`, `order` | `slug` lowercase alphanumeric + hyphens; `tone` ∈ `peach\|blush\|sage\|butter\|primary` |
| `productSchema` | `id`, `slug`, `name`, `shortDescription`, `description`, `category`, `tags`, `badge`, `eyebrow`, `rating`, `reviewLabel`, `images[]`, `variants[]`, `ingredients`, `shippingNote`, `bestseller`, `active` | At least 1 image and 1 variant; `rating` 0–5 |
| `variantSchema` | `id`, `label`, `price`, `stock` | `price >= 0`, `stock` integer `>= 0` |
| `couponSchema` | `code`, `type`, `value`, `minSubtotal`, `description`, `active` | `code` auto-trimmed & uppercased; `type` ∈ `fixed\|percent`; `value > 0` |
| `orderSchema` | `id`, `createdAt`, `status`, `userId?`, `userEmail?`, `customer`, `paymentMethod`, `paymentDetail?`, `items[]`, `subtotal`, `deliveryFee`, `discount`, `couponCode?`, `total` | `status` ∈ `pending\|confirmed\|packed\|shipped\|delivered\|cancelled` |
| `userSchema` / `publicUserSchema` | `id`, `name`, `email`, `phone`, `passwordHash` (omitted in `publicUserSchema`), `createdAt` | Email lowercased; password ≥ 8 chars on signup. Strictly no saved address fields in user profile. |
| `updateProfileRequestSchema` | `name`, `email`, `phone` | Zod object strips any extra keys (such as `address`) so `/account` updates personal details only. |

### 5.2 Repository & Checkout Adapter Interfaces

Defined in `src/lib/repositories/types.ts`:

```ts
export interface StoreRepository {
  // Config & Theme
  getSiteConfig(): Promise<SiteConfig>;
  updateSiteConfig(config: SiteConfig): Promise<SiteConfig>;
  getTheme(): Promise<ThemeConfig>;
  updateTheme(theme: ThemeConfig): Promise<ThemeConfig>;

  // Catalog
  listCategories(): Promise<Category[]>;
  saveCategory(category: Category): Promise<Category>;
  deleteCategory(id: string): Promise<void>;
  listProducts(options?: { includeInactive?: boolean }): Promise<Product[]>;
  getProductBySlug(slug: string): Promise<Product | null>;
  getProductById(id: string): Promise<Product | null>;
  saveProduct(product: Product): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  decrementVariantStock(items: Array<{ productId: string; variantId: string; quantity: number }>): Promise<void>;

  // Coupons
  listCoupons(): Promise<Coupon[]>;
  getCouponByCode(code: string): Promise<Coupon | null>;
  saveCoupon(coupon: Coupon): Promise<Coupon>;
  deleteCoupon(code: string): Promise<void>;

  // Orders
  listOrders(): Promise<Order[]>;
  listOrdersByUser(userId: string): Promise<Order[]>;
  getOrderById(id: string): Promise<Order | null>;
  createOrder(order: Order): Promise<Order>;
  updateOrderStatus(id: string, status: OrderStatus): Promise<Order>;
  deleteOrder(id: string): Promise<void>;

  // Customer Users (personal details only; no saved address)
  findUserByEmail(email: string): Promise<User | null>;
  findUserById(id: string): Promise<User | null>;
  createUser(user: User): Promise<User>;
  updateUser(input: { id: string; name: string; email: string; phone: string }): Promise<User>;
}

// Defined in src/lib/notifications.ts
export interface NotificationAdapter {
  sendOrderConfirmation(order: Order, site: SiteConfig): Promise<OrderConfirmationPayload>;
}

export interface CheckoutAdapter {
  readonly mode: "demo" | "live";
  createPaymentIntent(params: {
    orderId: string;
    amount: number;
    currency: string;
    method: "upi" | "card" | "cod";
  }): Promise<{ referenceId: string; status: "demo_confirmed" | "requires_action"; clientSecret?: string }>;
}
```

**Single swap point:** `src/lib/repositories/index.ts` instantiates the active adapters based on `STORAGE_ADAPTER` and `CHECKOUT_ADAPTER`.

### 5.3 Atomic JSON Persistence & Concurrency Mutex

In `src/lib/repositories/json-store.ts`:
- **Per-file Promise Mutex (`withLock`):** Serializes concurrent mutations targeting the same JSON file inside a single Node process, preventing lost updates.
- **Atomic Writes (`writeJsonAtomic`):** Writes to `<file>.<pid>.<timestamp>.tmp` and calls `fs.rename()` so readers never observe truncated or half-written JSON.
- **All-or-Nothing Stock Decrement:** `decrementVariantStock` aggregates duplicate `(productId, variantId)` entries, validates every product is active and every variant has `stock >= requestedQty` **before** mutating any entry, then writes once.
- **Safe Missing File Handling:** If `content/users.json` does not exist (`ENOENT`), reads gracefully return `[]`.

### 5.4 Pricing, Shipping & Coupon Rules

In `src/lib/pricing.ts` (pure functions — shared safely between client preview and server authority):
- `calculateCouponDiscount(subtotal, coupon)`
  - Returns `0` if inactive or `subtotal < minSubtotal` (with exact actionable message).
  - `percent`: `Math.round((subtotal * value) / 100)`.
  - `fixed`: `Math.round(value)`.
  - Clamped to `[0, subtotal]` so totals never go negative.
- `calculateTotals({ subtotal, shipping, coupon })`
  - `deliveryFee = 0` when `subtotal === 0` or `subtotal >= shipping.freeShippingThreshold`; else `shipping.flatRate`.
  - Computes `freeShippingRemaining` for the bag incentive banner.
  - `total = Math.max(0, subtotal + deliveryFee - discount)`.
- `resolveOrderItems(requested, products)`
  - Builds authoritative line items from persisted `products.json`, ignoring any client-supplied prices or names.

### 5.5 Cryptography, Sessions & Cookie Isolation

| Concern | Implementation |
|---|---|
| Customer password storage | `crypto.scryptSync(password, randomBytes(16), 64)` stored as `<saltHex>:<hashHex>` |
| Password verification | `crypto.timingSafeEqual` over decoded hash buffers |
| Customer session cookie | `store_customer_session` — HMAC-SHA256 signed `{ role: "customer", sub, email, exp }` (7d TTL), `HttpOnly`, `SameSite=Lax`, `path=/` |
| Admin session cookie (`admin-app`) | `mithai_admin_session` — HMAC-SHA256 signed `{ role: "admin", email, exp }` (7d TTL), `HttpOnly`, `SameSite=Lax`, `path=/` |
| Inter-app API auth | `x-admin-secret` header checked via `crypto.timingSafeEqual` against `ADMIN_API_SECRET` |
| Cookie `Secure` flag | Automatically enabled when `x-forwarded-proto` is `https`, URL protocol is `https:`, or `FORCE_SECURE_COOKIES=true` (so plain HTTP local testing and HTTPS production both work cleanly) |
| Open-redirect protection | `AuthCardClient` validates `nextPath` starts with single `/` (rejects `//`, `\`, and control chars) |

---

## 6. Complete API Contract Reference

### 6.1 Main Storefront Public & Customer APIs

| Endpoint | Method | Auth | Request Body | Responses |
|---|---|---|---|---|
| `/api/store` | `GET` | None | — | `200 { site, theme, categories, products }` (active only) |
| `/api/coupons/validate` | `POST` | None | `{ code, subtotal }` | `200 { coupon, discount }`, `400`, `404` |
| `/api/auth/signup` | `POST` | None | `{ name, email, phone, password }` | `201 { user }` + cookie, `400`, `409` |
| `/api/auth/login` | `POST` | None | `{ email, password }` | `200 { user }` + cookie, `400`, `401` |
| `/api/auth/logout` | `POST` | None | — | `200 { ok: true }` (clears cookie) |
| `/api/auth/me` | `GET` | Optional | — | `200 { user: PublicUser \| null }` |
| `/api/account/orders` | `GET` | Customer cookie | — | `200 { orders }`, `401` |
| `/api/account/profile` | `PATCH` | Customer cookie | `{ name, email, phone }` (no address) | `200 { user }` + refreshed cookie, `400`, `401`, `404`, `409` (duplicate email) |
| `/api/orders` | `POST` | Customer cookie | `{ customer, paymentMethod, paymentDetail?, couponCode?, items[] }` | `201 { order, mode, confirmation }`, `400`, `401`, `409` (stock) |
| `/api/orders/[id]` | `GET` | Customer cookie | — | `200 { order, confirmation }`, `401`, `404` (missing or not owner) |

### 6.2 Main Storefront Internal Admin APIs (Header: `x-admin-secret`)

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/internal/admin/bootstrap` | `GET` | Returns `{ site, theme, categories, products (all), coupons, orders }` |
| `/api/internal/admin/site` | `PUT` | Validates & saves `site.json`, calls `revalidateStorefront()` |
| `/api/internal/admin/theme` | `PUT` | Validates & saves `theme.json`, calls `revalidateStorefront()` |
| `/api/internal/admin/products` | `POST` | Creates product, revalidates storefront |
| `/api/internal/admin/products/[id]` | `PUT` / `DELETE` | Updates or deletes product, revalidates storefront |
| `/api/internal/admin/categories` | `POST` | Creates/updates category, revalidates storefront |
| `/api/internal/admin/categories/[id]` | `DELETE` | Deletes category, revalidates storefront |
| `/api/internal/admin/coupons` | `POST` | Creates/updates coupon |
| `/api/internal/admin/coupons/[code]` | `DELETE` | Deletes coupon |
| `/api/internal/admin/orders/[id]` | `PATCH` / `DELETE` | Updates fulfilment status or deletes order |
| `/api/internal/admin/upload` | `POST` | Accepts `multipart/form-data` JPG/PNG/WebP ≤ 5 MB → `public/uploads/<name>` |

### 6.3 Standalone `admin-app` APIs

| Endpoint | Method | Auth | Purpose |
|---|---|---|---|
| `/api/auth/login` | `POST` | None | Checks `ADMIN_EMAIL` + `ADMIN_PASSWORD`, sets `mithai_admin_session` |
| `/api/auth/logout` | `POST` | None | Clears `mithai_admin_session` |
| `/api/proxy/[...path]` | `GET\|POST\|PUT\|PATCH\|DELETE` | Admin cookie | Forwards JSON or `multipart/form-data` to `/api/internal/admin/<path>` with `x-admin-secret` |

---

## 7. Design System, Motion Graphics & Responsive Patterns

### 7.1 Theme Tokens (`content/theme.json` → CSS Variables)
- **Canvas:** `#fff8ee` (warm cream)
- **Primary / Royal Plum:** `#572538` (hover `#421a2a`)
- **Pastel Story Accents:** Blush `#f1d2d4`, Peach `#f6cdbb`, Butter Gold `#f8e6a8`, Pistachio Sage `#d8e6c8`
- **Typography (`next/font/google`, synced across both `./` and `admin-app/`):**
  | Role | Font | Utility / CSS Variable | Used On |
  |---|---|---|---|
  | Promo & Hero Headlines | **Titan One** (`400`) | `.font-promo` (`--font-promo`) | Hero top line, Gift Hamper banner, marquee ribbon, Unwrap title, Footer CTA |
  | Sweet Accent Callouts | **Chicle** (`400`) | `.font-sweet` (`--font-sweet`) | `"Goes a Long Way!"`, `"sweetness?"`, Unwrap curtain lettering, Polaroid captions, Footer signature |
  | Display & Section Titles | **Fredoka** (`400–700`) | `.font-display` (`--font-friendly`) | Brand wordmark, section headings, category labels, Admin headings |
  | Product Titles, UI & Body | **Plus Jakarta Sans** (`400–800`) | `font-sans` (`--font-jakarta`) | Product card titles (`700`), weights, prices (`500/600`), body copy, cart, forms, buttons |
- **Border System:** Hairline `#ead9c8`, card radius `1.25rem`, banner radius `1.5rem`, pill CTAs `9999px`.

### 7.2 Algorithmic Art & Motion Graphics Stack
See [`docs/design-philosophy.md`](./design-philosophy.md) for the **Gilded Jaali** visual manifesto.

| Component | Technique | Performance / A11y Safeguard |
|---|---|---|
| `JaaliAmbientCanvas` | Deterministic `mulberry32` brass filigree *khatam* stars in outer margins + 12–22 ascending golden *varq* motes | Offscreen static cache, DPR capped at 2, pauses on `document.hidden`, static frame under `prefers-reduced-motion` |
| `PromoBannerArt` | 12-petal harmonic golden rangoli rings + orbiting sparks inside the Gift Hamper banner | Tab-visibility pause + reduced-motion static render |
| `PromiseCardArt` | 3 bespoke card motifs (`ripples`, `starburst`, `lattice`) responding to hover intensity | Pure 2D canvas, lightweight loop |
| `HeroInteractiveShowcase` | Spring-damped 3D perspective tilt + sunlit radial cursor sheen + 3 shoppable hotspot pins | Touch-safe centered bottom sheet on `< sm` |
| `MarqueeBand` | Full-bleed `100vw` tilted royal plum ribbon with stitched butter-gold hairlines | GPU `translate3d`, pauses on hover & reduced motion |
| `UnwrapShowcase` | Scroll-scrubbed satin curtain reveal (desktop) & tap-to-unwrap seal (mobile) | `rAF`-throttled CSS vars (`--unwrap-mv`, `--unwrap-op`), zero React re-renders during scroll |
| `RibbonCurtain` | Parting blush silk panels + wax seal when opening any PDP gallery | One-shot entrance animation |
| `ParallaxFrame` | Scroll-coupled `useScroll` + `useTransform` on the Festive Gift Hamper photo | Transform-only GPU compositing |
| `ReviewsSection` | Count-up stats, sliding `layoutId` filters, tilted Polaroid spotlight lightbox, snap-scrolling deck | Keyboard focusable cards & Escape-dismissible modal |
| `Header` | `layoutId="nav-underline"` tracking **both** `usePathname()` and `useSearchParams()` | Wrapped in `<Suspense>` for clean Next.js rendering |

### 7.3 Mobile-First Responsive Patterns (`360px`–`768px`)
- **`MobileBottomNav` (`< md`):** Frosted sticky tab bar (Home, Shop, Bag + live badge, Account/Sign in) with `env(safe-area-inset-bottom)` support. Automatically hidden on `/checkout` and `/products/*`.
- **Sticky Mobile PDP Bar (`< lg`):** Shows active variant weight/price + full-width `Add to Cart` button.
- **Mobile Hotspot Sheet:** Tapping a hero pin on phones renders a centered bottom card inside the hero photo so it never clips off-screen.
- **Mobile Admin Cards:** `ProductsTab` switches from desktop `<table>` to stacked touch-friendly cards on `< md`.
- **iOS Zoom Prevention:** `.input-editorial` uses `16px` font size below `640px`.

---

## 8. White-Label Rebranding Guide

To spin up an entirely different e-commerce store (bakery, specialty coffee, skincare, ceramics, or festive hampers):

1. Replace the brand identity, copy, navigation, shipping rules, promises, and reviews in **`content/site.json`**.
2. Change your color story and radii in **`content/theme.json`**.
3. Update collections in **`content/categories.json`** and items/variants in **`content/products.json`**.
4. Configure promo codes in **`content/coupons.json`**.
5. Replace images in **`public/images/`** (or upload new ones straight from `admin-app`).

Zero component or routing code needs to change.

---

## 9. Environment Variables & Two-App Vercel Deployment

### Project 1 — Public Storefront (`Root Directory: ./`)

| Variable | Example / Description |
|---|---|
| `ADMIN_API_SECRET` | Long random secret shared **only** with `admin-app` |
| `CUSTOMER_SESSION_SECRET` | Long random string (`>= 32 chars`) for customer cookies |
| `KV_REST_API_URL` / `UPSTASH_REDIS_REST_URL` | Auto-added by Vercel Storage → Upstash Redis (both naming conventions supported) |
| `KV_REST_API_TOKEN` / `UPSTASH_REDIS_REST_TOKEN` | Auto-added by Vercel Storage → Upstash Redis (both naming conventions supported) |
| `UPSTASH_KEY_PREFIX` | Optional namespace prefix (default: `mithai` — lets multiple stores safely share one free Upstash Redis database without key collisions) |
| `STORAGE_ADAPTER` | `json` (auto-upgrades to `UpstashRedisStoreRepository` when Redis env vars exist) |
| `CHECKOUT_ADAPTER` | `demo` (default); future `razorpay` / `stripe` |
| `FORCE_SECURE_COOKIES` | `true` in production HTTPS (auto-detected behind `x-forwarded-proto: https`) |

### Project 2 — Private Admin Studio (`Root Directory: admin-app`)

| Variable | Example / Description |
|---|---|
| `STOREFRONT_API_URL` | Deployed Project 1 URL (no trailing slash) |
| `NEXT_PUBLIC_STOREFRONT_URL` | Deployed Project 1 URL (for image previews & storefront links) |
| `ADMIN_API_SECRET` | **Exact match** with Project 1 |
| `ADMIN_EMAIL` | Operator login email |
| `ADMIN_PASSWORD` | Strong operator password |
| `SESSION_SECRET` | Long random string (distinct from `ADMIN_API_SECRET`) |

### Local Development
```powershell
# Terminal 1 — Public Storefront (http://localhost:3000)
npm install
npm run dev

# Terminal 2 — Private Admin Studio (http://localhost:3001)
cd admin-app
npm install
npm run dev
```

Default local credentials:
- **Customer demo (`/login` on port 3000):** `aditi@mithai.demo` / `SweetDemo123!`
- **Admin Studio (`/login` on port 3001):** `admin@mithaiandco.in` / `mithai-admin-2026`

---

## 10. Security Model & Migration Roadmap

### Built-In Protections
- Public storefront never ships `/admin` pages or browser admin login routes (`/admin` → `404`).
- `admin-app` uses server-side proxy authentication so `ADMIN_API_SECRET` never reaches client JS bundles.
- All secrets, passcodes, and HMAC signatures are compared via `crypto.timingSafeEqual`.
- Customer passwords use per-user salted `scryptSync` hashes; `passwordHash` is stripped before returning any API response.
- All customer/admin inputs are validated with Zod; server derives item prices, shipping, discounts, and order ownership.
- `admin-app` sends `robots: { index: false, follow: false }`.

### Production Migration Checklist (Moving Beyond Demo Mode)
1. **Persistent Database:** Vercel's serverless runtime filesystem is read-only. Implement a Postgres/Prisma/Supabase/Upstash adapter conforming to `StoreRepository` (`src/lib/repositories/types.ts`) and switch it in `src/lib/repositories/index.ts`.
2. **Object Storage for Uploads:** Replace local `fs.writeFile` in `src/app/api/internal/admin/upload/route.ts` with S3, Cloudflare R2, or Vercel Blob.
3. **Live Payment Gateway:** Implement `RazorpayCheckoutAdapter` or `StripeCheckoutAdapter` behind `CheckoutAdapter` with webhook signature verification before marking orders paid/confirmed.
4. **Hardening:** Add rate limiting on `/api/auth/login`, `/api/auth/signup`, and `/api/orders`, plus password reset email verification.
5. **Toolchain Note:** Next.js `tailwindcss`/`@tailwindcss/postcss` are pinned to `4.1.8` for compatibility with Node `v20.15.1` (Node `20.19+` / `22 LTS` recommended if using newer tooling or `chrome-devtools-mcp`).

---

## 11. Documentation Maintenance & Recent Changes

Keep `docs/ARCHITECTURE.md`, `docs/diagrams/*.svg`, and `README.md` updated alongside every structural, API, visual, or font change.

- **2026-12-27:** Implemented shareable/printable order confirmation receipts (`/orders/[id]` + `OrderReceiptClient` + `NotificationAdapter` in `src/lib/notifications.ts` returning `confirmation.{receiptPath, whatsappUrl, whatsappQueryUrl, summaryText}` on `POST /api/orders` and `GET /api/orders/[id]`), site-wide WhatsApp query & order help (`src/lib/whatsapp.ts`, floating `WhatsAppFloat`, Footer icon, PDP `"Ask on WhatsApp"`, checkout & account order actions, editable `brand.whatsappNumber` in `admin-app`), and inline customer personal details editing (`PATCH /api/account/profile` + `updateUser`/`getOrderById` in both JSON and Upstash stores) strictly scoped to `{ name, email, phone }` with **no** Address section in `/account`.
- **2026-12-26:** Extended `src/lib/repositories/index.ts` to auto-detect both `KV_REST_API_URL` / `KV_REST_API_TOKEN` (Vercel's Upstash integration defaults) and `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`.
- **2026-12-26:** Added zero-dependency `UpstashRedisStoreRepository` (`src/lib/repositories/upstash-store.ts`) that auto-seeds from `content/*.json` and auto-activates when Upstash Redis env vars are set on Vercel, plus serverless image upload data-URL fallback and `data:image/` allowance in `safeImageSrc`.
- **2026-12-26:** Replaced `Playfair Display` with the playful Indian D2C font hierarchy (**Titan One** / **Chicle** / **Fredoka** / **Plus Jakarta Sans**) across both the main storefront and `admin-app/`, and updated `content/theme.json`.
- **2026-12-26:** Replaced all Mermaid code blocks with 5 standalone brand-matched SVG diagrams in `docs/diagrams/` for native Markdown Preview rendering.
- **2026-12-26:** Split the monorepo into two standalone Vercel-ready Next.js 15 apps (`./` storefront + `admin-app/` private Admin Studio communicating via `/api/proxy/[...path]` → `/api/internal/admin/*` with `x-admin-secret`).
- **2026-12-26:** Removed all public `/admin` links, added `noindex/nofollow` to `admin-app`, and added 3 bespoke editorial **Why Choose Us** photographs (`public/images/promise-*.jpg`).
- **2026-12-26:** Added generative **algorithmic-art** canvases (`JaaliAmbientCanvas`, `PromoBannerArt`, `PromiseCardArt`), floating Petal & Parcel-inspired footer, customer auth (`scrypt` + HMAC HttpOnly cookie + checkout gate + atomic stock decrement), Navbar `?category=` underline fix, and mobile-first responsive upgrades (`MobileBottomNav`, sticky PDP bar, mobile Admin cards).
