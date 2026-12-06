# Software Requirements Specification (SRS)
## Project: THE GHOST PERFUMES — Luxury 3D Full-Stack Fragrance Platform & Drydown Experience
**SDLC Methodology:** V-Model (Verification & Validation)  
**Version:** 1.0  
**Date:** December 6, 2026  

---

## 1. Introduction & Purpose
This Software Requirements Specification (SRS) translates the Customer Requirement Specification (CRS) for **THE GHOST PERFUMES** into verifiable engineering, database, security, UI/UX, and acceptance specifications following the **V-Model**. Every requirement listed here maps directly to a design component and a corresponding Verification/Validation test case.

---

## 2. System Scope & Modules
The platform consists of three tightly integrated pillars:
1. **User Module (Public Storefront + Authenticated Commerce):**
   - 5+ CMS-connected pages (**Home**, **Collection**, **Drydown Lab**, **Maison / Heritage**, **Atelier / Contact**), plus **Product Detail**, **Auth (Login/Register)**, **Cart & WhatsApp Order**, and **Orders & Live Tracking**.
   - Public browsing with **zero login wall**; authentication required only when adding to cart, saving favorites, or placing orders.
   - Cross-device persistence keyed to the user's **Email ID** in a fast relational database.
2. **Email-Locked Admin Module (`/admin`):**
   - Strictly accessible **only** when authenticated with the owner's configured Email ID (`ADMIN_EMAIL`). Any other user receives `403 Forbidden`.
   - Full Page CMS Editor (select any of the 5 User pages and update text, slogans, hero copy, images, and featured products).
   - Full Perfume Catalog Manager (Create, Read, Update, Delete fragrances with 3D bottle attributes, notes, accords, stock, and pricing).
   - Live Order & Delivery Tracking Manager (update payment status, order stage, delivery date/time ETA, and courier notes).
3. **Standalone & Embedded Drydown Section:**
   - Implemented as the exact three-file deliverable (`drydown.css`, `drydown-section.html`, `drydown.js`) per CRS Sections 3–10, scoped under `.dd` / `#dd-*`, and also showcased inside the Drydown Lab page.

---

## 3. Functional Requirements Matrix

### 3.1 Visual Design & 3-Color Luxury System
| ID | Requirement | Verification Target |
|----|-------------|---------------------|
| SRS-UI-01 | Strictly enforce the 3-color palette: Warm Sand Ivory (`#F2E8D6`, 60%), Deep Obsidian Black (`#0F0F0F`, 30%), Rich Burnished Gold (`#BFA15E`, 10%). | CSS Token Audit & Contrast Check |
| SRS-UI-02 | Maintain WCAG AAA contrast: `#0F0F0F` text on `#F2E8D6` (15.8:1), `#BFA15E` accents/headings on `#0F0F0F` (7.4:1). Never use `#BFA15E` for small body text on `#F2E8D6`. | Automated & Visual Audit |
| SRS-UI-03 | Full 3D interactive bottle showcase (WebGL / Three.js) with realistic glass refraction, colored liquid, metallic gold/obsidian collar & cap, 360° drag rotation, mouse-tilt, and mist/glow atmosphere. | Browser Visual & Interaction Test |
| SRS-UI-04 | Responsive layout from `375px` / `400px` mobile to desktop without horizontal overflow. | Responsive Viewport Test |

### 3.2 User Module & Authentication
| ID | Requirement | Verification Target |
|----|-------------|---------------------|
| SRS-USR-01 | Visitors can browse all 5 storefront pages, view 3D perfumes, and use all filters without logging in. | Unauthenticated Crawl Test |
| SRS-USR-02 | Advanced multi-criteria Filter System: Fragrance Family/Accord, Concentration (Extrait/EDP/EDT), Notes (Top/Heart/Base), Price Range, Projection, Gender/Unisex, Search Query, and Sort. | Filter API & UI Test |
| SRS-USR-03 | Clicking "Add to Cart" or "Buy" while unauthenticated prompts Login / Register and stores intended item so it completes seamlessly after sign-in. | Auth Gate Flow Test |
| SRS-USR-04 | Email + Password authentication with secure `scrypt` password hashing, signed `HttpOnly` JWT session cookies, and DB-backed user records. | Auth Security Test |
| SRS-USR-05 | Cross-device state sync: Cart items, wishlist, profile details, and orders are persisted under the user's Email ID in DB so logging in from another device restores identical state. | Cross-Session Sync Test |

### 3.3 Cart, WhatsApp Ordering, Bill File & Live Tracking
| ID | Requirement | Verification Target |
|----|-------------|---------------------|
| SRS-ORD-01 | Cart supports add, quantity increment/decrement, size selection, remove, and live subtotal calculation. | Cart CRUD Integration Test |
| SRS-ORD-02 | Checkout clearly displays a **"No Returns Allowed / Final Sale"** policy notice prior to payment/order confirmation. | Checkout UI Acceptance Test |
| SRS-ORD-03 | Clicking **"Order on WhatsApp"** creates a persistent Order record, generates a **downloadable Order Bill / Invoice file** (`.html` printable receipt + `.txt` bill summary), and provides **"Confirm Order on WhatsApp"** buttons for both owner numbers: `+91 7874848643` and `+91 7046626097`. | WhatsApp URL & Bill Generation Test |
| SRS-ORD-04 | WhatsApp message pre-fills Order ID, Customer Name/Email/Phone/Address, itemized fragrances, total amount, and "No Returns" confirmation. | WhatsApp Payload Test |
| SRS-ORD-05 | **Orders Page** displays all user orders with **Live Order Tracking** (timeline steps, current status, estimated delivery date/time, payment verification state, and admin notes) auto-refreshing from DB. | Live Tracking Polling/Sync Test |

### 3.4 Admin Module (Email-Restricted)
| ID | Requirement | Verification Target |
|----|-------------|---------------------|
| SRS-ADM-01 | `/admin` routes and `/api/admin/*` endpoints strictly require `session.email.toLowerCase() === process.env.ADMIN_EMAIL.toLowerCase()`. | RBAC Unauthorized Rejection Test |
| SRS-ADM-02 | **Page CMS Manager**: Lists all 5 User Module pages (Home, Collection, Drydown Lab, Maison, Atelier). Clicking any page opens an editor for all page text, headlines, slogans, banners, image URLs, and featured catalog selection, immediately updating the live User site. | CMS Round-Trip Persistence Test |
| SRS-ADM-03 | **Shared Live Data Page**: Updates made in Admin to shared page sections immediately reflect on the corresponding User page. | Live Sync Verification |
| SRS-ADM-04 | **Catalog CRUD**: Admin can create new perfumes (full metadata, notes, accords, 3D bottle style/color/cap, sizes, price, stock, image), edit existing perfumes, and **delete** perfumes. User Collection & filters reflect changes immediately. | Perfume CRUD & Cascade Test |
| SRS-ADM-05 | **Order & Live Tracking Manager**: Admin views all WhatsApp orders, marks payment status, updates live tracking stage (`Pending WhatsApp`, `Payment Confirmed`, `Compounding & Bottling`, `Dispatched`, `Out for Delivery`, `Delivered`), sets exact **Delivery Date & Time ETA**, and adds live tracking notes visible to the customer. | Admin-to-User Tracking Sync Test |

### 3.5 Drydown Section (CRS FR-01 through FR-13 & NFR-01 through NFR-08)
| ID | Requirement | Verification Target |
|----|-------------|---------------------|
| SRS-DRY-01 | Delivered as 3 standalone files (`drydown.css`, `drydown-section.html`, `drydown.js`) using `.dd` and `#dd-*` isolation, plus integrated on the Drydown Lab page. | Isolation & File Audit |
| SRS-DRY-02 | Launch 3 perfumes: *Rasasi Hawas for Him*, *Armaf Club de Nuit Intense Man*, *Tom Ford Tuscan Leather* with distinct bottle shapes, liquid colors, caps, note pyramids, 5 accords, projection, and 5 stage descriptions. | AC-01, AC-02 |
| SRS-DRY-03 | Interactive sprayer click & Spray button triggers pump press, droplet burst, mist cone, and 0–360 min clock (Slow 2m/s, Normal 6m/s, Fast 20m/s), Pause/Resume, and 0–360 slider. | AC-03..AC-08 |
| SRS-DRY-04 | Dynamic note strength bars (Top/Heart/Base), strongest note indicator, stage log, 6-hour SVG evolution curve with marker, accord bars, projection meter, light/dark `data-theme`, reduced motion, and 400px touch/keyboard accessibility. | AC-09..AC-12 |

---

## 4. Non-Functional Requirements
- **Database Speed & Cost:** Free, zero-latency local SQLite via Prisma ORM (`prisma-client`) with indexed lookups on `email`, `slug`, `orderNumber`, and `pageKey` — instantly deployable locally or via Turso/LibSQL/Postgres in production.
- **Performance:** Server-side rendering + indexed DB queries + lightweight procedural 3D WebGL geometry (no heavy external `.glb` downloads required).
- **Security:** `scrypt` per-user salted password hashing, HMAC-SHA256 JWT in `HttpOnly`, `SameSite=Lax` cookies, strict server-side email verification on every Admin API call.
