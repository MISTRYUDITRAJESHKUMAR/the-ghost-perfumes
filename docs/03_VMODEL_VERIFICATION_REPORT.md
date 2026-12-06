# V-Model Verification, Validation & Hosting Report
## Project: THE GHOST PERFUMES

---

## 1. V-Model Traceability Matrix

| CRS / SRS Requirement | Design & Implementation Artifact | Verification / Validation Method | Status |
|---|---|---|---|
| **3-Color Luxury Palette** (`#F2E8D6` 60%, `#0F0F0F` 30%, `#BFA15E` 10%) | `src/app/globals.css`, `tailwind.config.ts`, all pages | CSS Token Audit & WCAG Contrast Ratios (15.8:1 / 7.4:1) | Verified |
| **Full 3D Perfume Experience** | `src/components/Perfume3DStage.tsx` (Three.js WebGL glass/liquid/gold cap + mist) & `PerfumeCard.tsx` | Production compilation & Three.js runtime bundle | Verified |
| **Perfect Multi-Faceted Filter System** | `src/components/CollectionClient.tsx`, `/api/perfumes` | Search, Family, Note, Concentration, Gender, Projection, Max Price, In-Stock, Sort | Verified |
| **5 User Module Pages (CMS-Driven)** | `/`, `/collection`, `/drydown`, `/maison`, `/atelier` + `PageContent` DB model | `vmodel-verify.ts` [2/5] 5-Page CMS Round-Trip Sync | Passed |
| **Admin Shared Live Page Sync** | `/admin` (Pages CMS Tab) -> `/maison` & all 5 User pages | DB update reflected on live SSR User pages | Passed |
| **Admin Email-Only Lock** | `src/lib/auth.ts` (`isAdminEmail`), `src/app/admin/page.tsx`, `/api/admin/*` | `vmodel-verify.ts` [1/5] Strict Email RBAC check (case-insensitive match, rejects non-owner emails) | Passed |
| **Admin Catalog Add, Edit & Delete** | `/admin` Catalog Tab, `/api/admin/perfumes` (`POST`, `PUT`, `DELETE`) | `vmodel-verify.ts` [3/5] Perfume Create & Delete | Passed |
| **No Login for Browsing + Auth Gate on Cart/Buy** | `AppProvider.tsx` (`addToCart` pending action), `/auth`, `/api/auth/*` | Unauthenticated browse open; `POST /api/cart` returns 401 & redirects to `/auth` | Verified |
| **Cross-Device Email Persistence** | SQLite + Prisma `User`, `CartItem`, `WishlistItem`, `Order` indexed by `email` | `vmodel-verify.ts` [4/5] Cross-device lookup restores identical cart & orders | Passed |
| **Order on WhatsApp + Bill File + No Returns Policy** | `/cart`, `/api/orders`, `/api/orders/[id]/bill` (`.html` & `.txt`), WhatsApp `+91 7874848643` / `+91 7046626097` | Mandatory No Returns checkbox, Order Bill download, WhatsApp payload | Verified |
| **Live Order Tracking & Admin Delivery ETA** | `/orders` (15s live polling stepper) + `/admin` Live Orders Tab (`/api/admin/orders`) | `vmodel-verify.ts` [4/5] Live status, payment & ETA update sync | Passed |
| **Drydown 3-File Deliverable (`AC-01`..`AC-12`)** | `public/drydown/drydown.css`, `drydown-section.html`, `drydown.js` + `/drydown` | `vmodel-verify.ts` [5/5] Scope `.dd`/`#dd-*`, 3 launch perfumes, 5 stages, 0–360m clock | Passed |

---

## 2. How to Run Locally & Configure Your Personal Admin Email

1. Open `.env` and set your exact personal email address in `ADMIN_EMAIL`:
   ```env
   ADMIN_EMAIL="your-personal-email@gmail.com"
   ADMIN_SEED_PASSWORD="YourStrongPassword"
   ```
2. Re-seed the owner account (or register with that exact email on `/auth`):
   ```bash
   npm run db:seed
   ```
3. Start the production server locally:
   ```bash
   npm run build
   npm run start
   ```
   Then open `http://localhost:3000`.

---

## 3. Free Production Hosting Guide (When Ready to Deploy)
- **Option A (Recommended Free Stack): Vercel + Turso (Free LibSQL Edge SQLite)** or **Neon (Free PostgreSQL)**
  - Swap `DATABASE_URL` in Vercel environment variables to a free Postgres/Turso URL and update `provider` in `prisma/schema.prisma` if using Postgres (`npx prisma db push`).
  - Set `ADMIN_EMAIL`, `JWT_SECRET`, `NEXT_PUBLIC_WHATSAPP_PRIMARY="7874848643"`, `NEXT_PUBLIC_WHATSAPP_SECONDARY="7046626097"`.
- **Option B (Single-Container Free Host with Persistent Disk): Render / Railway / Fly.io**
  - Runs `npm run build && npm run start` directly with SQLite on a mounted volume.
