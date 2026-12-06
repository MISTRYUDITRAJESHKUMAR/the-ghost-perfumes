# High-Level & Low-Level Design (HLD / LLD)
## THE GHOST PERFUMES — Full-Stack Luxury 3D Perfume Platform

---

## 1. High-Level System Architecture (HLD)

```
┌───────────────────────────────────────────────────────────────────────────┐
│                         CLIENT (Next.js App Router)                       │
│  ┌──────────────────────────────┐  ┌───────────────────────────────────┐  │
│  │ User Module (Public + Auth)  │  │ Admin Module (Email-Locked RBAC)  │  │
│  │ • 5 CMS Pages                │  │ • Page CMS Editor (All 5 Pages)   │  │
│  │ • 3D WebGL Bottle Stage      │  │ • Perfume Catalog CRUD + Delete   │  │
│  │ • Multi-Faceted Filter       │  │ • Live Order & ETA Manager        │  │
│  │ • Drydown 6h Simulator (.dd) │  └─────────────────┬─────────────────┘  │
│  │ • Auth Gate + Email Sync     │                    │                    │
│  │ • Cart + Bill + WhatsApp     │                    │                    │
│  │ • Live Order Tracking        │                    │                    │
│  └──────────────┬───────────────┘                    │                    │
└─────────────────┼────────────────────────────────────┼────────────────────┘
                  │  REST / JSON + HttpOnly JWT Cookie │
┌─────────────────▼────────────────────────────────────▼────────────────────┐
│                    NEXT.JS API ROUTES (Node.js Runtime)                   │
│  /api/auth/*     /api/pages/*     /api/perfumes/*    /api/cart/*          │
│  /api/orders/*   /api/admin/pages /api/admin/perfumes /api/admin/orders   │
└─────────────────┬─────────────────────────────────────────────────────────┘
                  │  Prisma ORM (Indexed Fast Queries)
┌─────────────────▼─────────────────────────────────────────────────────────┐
│               SQLite Database (prisma/dev.db — Zero-Cost & Fast)          │
│  Users • PageContent • Perfumes • CartItems • Wishlist • Orders • Events  │
└───────────────────────────────────────────────────────────────────────────┘
```

### Technology Choices (Fast, Free, Production-Ready)
- **Framework:** Next.js 15 (App Router, TypeScript) — unified SSR/CSR full-stack, zero CORS overhead, instant deployment to Vercel/Render/Railway.
- **Database:** SQLite via Prisma ORM (free, ultra-fast local reads/writes, indexed on `email`, `slug`, `pageKey`, `orderNumber`; seamless `DATABASE_URL` swap to Turso/PostgreSQL for cloud hosting).
- **3D Engine:** Three.js (`three`) procedural luxury bottle renderer with:
  - Glass outer shell (`MeshPhysicalMaterial` with transmission, IOR, roughness, clearcoat)
  - Colored inner fragrance liquid volume
  - Burnished Gold (`#BFA15E`) or Obsidian (`#0F0F0F`) collar & cap
  - Volumetric particle mist & ambient spotlight glow
  - 360° interactive orbit drag, gentle idle levitation, and shape variants (`tall`, `short`, `rounded`, `obelisk`).
- **Styling:** Tailwind CSS + Custom CSS Design Tokens strictly locked to `#F2E8D6`, `#0F0F0F`, and `#BFA15E`.

---

## 2. Database Schema (ER Design)

1. **`User`**: `id`, `email` (unique, indexed), `name`, `phone`, `address`, `passwordHash`, `createdAt`, `updatedAt`
2. **`PageContent`**: `id`, `pageKey` (unique: `home`, `collection`, `drydown`, `maison`, `atelier`), `title`, `navLabel`, `eyebrow`, `headline`, `subheadline`, `slogan`, `bodyText`, `heroImageUrl`, `secondaryImageUrl`, `ctaText`, `ctaLink`, `announcementText`, `featuredSlugs` (JSON), `extraJson` (JSON), `updatedAt`
3. **`Perfume`**: `id`, `slug` (unique), `name`, `house`, `subtitle`, `description`, `priceInr`, `sizesJson` (`[{ml, priceInr}]`), `concentration`, `gender`, `family`, `projection`, `longevity`, `imageUrl`, `bottleShape` (`tall` | `short` | `rounded` | `obelisk`), `liquidHex`, `capStyle` (`gold` | `silver` | `black`), `topNotesJson`, `heartNotesJson`, `baseNotesJson`, `accordsJson`, `inStock`, `stockCount`, `featured`, `createdAt`, `updatedAt`
4. **`CartItem`**: `id`, `userId`, `perfumeId`, `sizeMl`, `quantity`, `unitPriceInr`, `updatedAt` (unique `(userId, perfumeId, sizeMl)`)
5. **`WishlistItem`**: `id`, `userId`, `perfumeId`, `createdAt`
6. **`Order`**: `id`, `orderNumber` (unique e.g. `TGP-2026-1042`), `userId`, `customerEmail`, `customerName`, `customerPhone`, `shippingAddress`, `whatsappTarget` (`7874848643` | `7046626097`), `subtotalInr`, `totalInr`, `noReturnAccepted` (boolean), `paymentStatus` (`Awaiting Payment` | `Paid (Verified)`), `trackingStage` (`Order Placed (WhatsApp)` | `Payment Confirmed` | `Hand-Poured & Bottled` | `Dispatched` | `Out for Delivery` | `Delivered`), `estimatedDelivery` (string date/time), `trackingNote`, `itemsJson`, `timelineJson`, `createdAt`, `updatedAt`

---

## 3. Low-Level Page-by-Page Design (All User & Admin Pages)

### User Module — 5 Core CMS-Connected Pages
1. **Page 1: Home (`/`)**
   - **Header (`#0F0F0F`):** Gold wordmark `THE GHOST PERFUMES`, links to the 5 pages (`Home`, `Collection`, `Drydown Lab`, `Maison`, `Atelier`), Cart badge, Orders, Account/Admin pill.
   - **Hero (`#0F0F0F` & `#F2E8D6` split):** Editable slogan, editorial display headline, CTA to Collection & 3D stage on right featuring a real-time interactive 3D perfume bottle with gold accents.
   - **Curated Ghost Signatures:** Featured perfumes pulled from Admin CMS `featuredSlugs` with 3D quick-inspect & instant filter jump.
   - **Drydown Teaser + Maison Philosophy Banner** (`#0F0F0F` dark band with `#BFA15E` accents).
2. **Page 2: Collection (`/collection`)**
   - **CMS Banner:** Editable title, slogan, hero image & curated header from Admin `collection` page record.
   - **Perfect Filter System (Left Rail / Collapsible Mobile Drawer):**
     - Search input (name, house, or any scent note)
     - Fragrance Family / Accord checkboxes (`Leather`, `Oud & Amber`, `Fresh Aquatic`, `Smoky Citrus`, `Woody Musk`, `Floral Noir`)
     - Note Pyramid Filter (Top / Heart / Base notes)
     - Concentration (`Extrait de Parfum`, `Eau de Parfum`, `Eau de Toilette`)
     - Projection (`Intimate`, `Moderate`, `Strong`)
     - Gender (`Unisex`, `Masculine`, `Feminine`)
     - Max Price slider (INR) + In-Stock toggle + Sort (`Featured`, `Price Low-High`, `Price High-Low`, `Newest`)
   - **3D Interactive Product Grid:** Every card displays high-contrast `#0F0F0F` typography on `#F2E8D6` with `#BFA15E` subtle `1px` borders, interactive 3D tilt/bottle preview, size selector, **Add to Cart** (triggers Auth Gate if logged out), and **Inspect in 3D (`/perfumes/[slug]`)**.
3. **Page 3: Drydown Lab (`/drydown`)**
   - **CMS Header:** Editable intro & scent laboratory slogan from Admin `drydown` page record.
   - **Exact CRS Drydown Section (`<section class="dd" id="drydown">`):** Loads `drydown.css` and `drydown.js` cleanly with `.dd` / `#dd-*` isolation, 3 launch perfumes, animated glass bottle + pump + mist cone, 0–360 min clock, Slow/Normal/Fast speed, 5 stages, note percentage bars, 6-hour SVG curve, accord profile, and projection meter.
4. **Page 4: Maison / Heritage (`/maison`)**
   - **CMS-Driven Shared Live Page:** Showcases brand story, craftsmanship, **Live Atelier Bulletin / Owner Notes** updated in real-time by Admin, ingredients showcase, and signature bottle architecture.
5. **Page 5: Atelier & Contact (`/atelier`)**
   - **CMS-Driven Page:** Editable boutique details, WhatsApp Concierge (`7874848643`, `7046626097`), private fragrance consultation info, and direct policy disclosure (**No Returns / Final Sale Policy**).

### Supporting User Commerce & Account Pages
6. **Product Detail (`/perfumes/[slug]`):** Full-screen interactive 3D Three.js bottle stage (orbit, zoom, cap/liquid gleam, spray particle burst), complete note pyramid, accords, size selector, **Add to Cart** (Auth-gated), and Wishlist toggle.
7. **Auth (`/auth`):** Enterprise Login & Register tabs (Email + Password + Name/Phone/Address for seamless delivery), preserves pending cart item on login, syncs cart/orders from DB by Email ID across all devices.
8. **Cart & WhatsApp Checkout (`/cart`):**
   - Itemized cart synced in DB.
   - Shipping contact form pre-filled from user's Email profile.
   - Mandatory **"No Returns Allowed — All Fragrance Orders Are Final Sale"** badge & acknowledgment shown clearly during payment/order confirmation.
   - **"Generate Order & Bill"** -> creates DB order -> shows **Download Bill (.html Invoice / .txt Receipt)** + **Confirm on WhatsApp** buttons for **7874848643** and **7046626097**.
9. **Orders & Live Tracking (`/orders`):**
   - Lists all orders tied to the logged-in Email ID.
   - Live status stepper (`Order Placed` -> `Payment Confirmed` -> `Bottled` -> `Dispatched` -> `Out for Delivery` -> `Delivered`), live **Delivery Date & Time ETA**, payment status, admin live note, Bill download button, and auto-refresh polling.

### Admin Module (`/admin` — Locked Strictly to `ADMIN_EMAIL`)
- **Access Guard:** Non-matching emails or unauthenticated visitors see a strict `403 Restricted — Owner Email Required` screen; APIs verify `session.email === ADMIN_EMAIL`.
- **Tab 1 — Page CMS Manager (All 5 User Pages):** Cards for `Home`, `Collection`, `Drydown Lab`, `Maison`, `Atelier`. Click any page -> live form to update Title, Eyebrow, Headline, Slogan, Body Copy, Hero/Secondary Image URLs, Announcement Banner, CTA text, and Featured Perfumes -> `Save Changes` persists to DB and updates the User Module instantaneously.
- **Tab 2 — Perfume Catalog Manager:** Add new perfume (with live 3D bottle preview of shape, liquid color, cap finish, notes, accords, sizes, price, stock, image URL), Edit existing perfume, or **Delete** perfume.
- **Tab 3 — Live Order & Delivery Tracking Manager:** View all customer WhatsApp orders, verify payment status, update tracking stage, set exact **Delivery Date & Time**, and post live tracking messages that immediately appear on the customer's `/orders` page.
