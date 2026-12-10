# Kottravai 🌿
### Sustainable Corporate Gifting, Made Smarter.

<p align="center">
  <strong>Discover. Customize. Gift Sustainably.</strong>
</p>

Kottravai is a full-stack B2B sustainable corporate gifting platform built with React, TypeScript, Express, Firebase, and Gemini AI. It connects organizations with handcrafted Indian artisan goods—helping HR teams, procurement leads, and event planners discover curated collections, build bespoke hampers, generate server-verified quotations, and manage bulk corporate gifting orders in one unified workspace.

---

## 🌱 About the Platform

Traditional corporate gifting often requires juggling spreadsheets, manual vendor quotes, and generic plastic-heavy merchandise. Kottravai replaces that workflow with an editorial storefront and B2B operations portal showcasing authentic regional craft clusters across Tamil Nadu—including Mathalamparai coconut shell ware, Surandai terracotta pottery and clay jewelry, Sankarankovil banana fiber & palmyra baskets, pit-loom organic textiles, and sand-cast brassware.

---

## ✨ Implemented Features

### 1. Storefront & 100-Product Artisan Catalogue (`/`, `/shop`, `/product/:id`)
- **100 Curated Sustainable SKUs** across 5 categories (`Home & Living`, `Textiles`, `Wellness`, `Eco Essentials`, `Corporate Gifts`) with live Firestore stock and price syncing.
- **Interactive Hero Craft Stage** featuring multi-chapter transitions across regional craft traditions (`Woven & Cane`, `Terracotta`, `Coconut Shell`, `Corporate Hampers`).
- **Editorial Shop Experience**: Single-row category tab bar with live counts, search across craft/material/SKU, MOQ & budget range filters, price sorting, stock toggle, URL query sync, and 24-item pagination with unique studio photography across featured and Page 1 cards.
- **Product Detail Pages**: Multi-image galleries, materials & care breakdowns, MOQ & bulk lead-time specifications, direct cart addition, and one-click prefilled quote/hamper actions.

### 2. Split-Screen Authentication & Protected Action Flows (`AuthModal`, `/login`, `/register`, `/forgot-password`)
- **Editorial Split-Screen Modal**: Warm cream, terracotta, and earthy brown split-screen layout pairing hamper photography with Login and Sign Up tabs.
- **Visitor-First Timing**: Lets guests browse freely; appears once after 25 seconds for unauthenticated visitors, respects session dismissal and cooldowns, never interrupts signed-in users, and opens immediately when triggering protected actions (saving custom hampers, requesting quotes, placing bulk orders, opening the Customer Dashboard, or tracking orders) with automatic post-login continuation.
- **Firebase Authentication**: Email/password registration with email verification, password reset links, and Google Sign-In (with automatic redirect fallback when browser popups are blocked).

### 3. AI-Powered Gift Concierge (`/recommendations`)
- **Hybrid Scoring + Gemini Advisory**: Combines deterministic multi-attribute scoring (`POST /api/recommendations/score`) with server-side Gemini AI synthesis (`POST /api/recommendations/ai-brief` via `@google/genai`) based on occasion, per-unit budget, quantity, recipient tier, sustainability focus, and branding needs.
- Returns curated product matches with tailored advisory summaries, eco-packaging suggestions, and product-specific rationale, plus direct links into the Custom Hamper Builder or Quote Calculator.

### 4. Custom Hamper Builder (`/create-hamper`)
- **3-Step Curation Workflow**: Select reusable packaging (`Woven Palm-Leaf Box`, `Handloom Linen Pouch`, or `Recycled Kraft Keepsake Box`), mix and match from 19 individual artisan pieces across categories, and configure corporate branding (`Greeting Card`, `Logo Belly Band`, `Wooden Tag`) and batch quantity.
- Validates item prices and persists saved hampers via a server-authoritative endpoint (`POST /api/hampers`).

### 5. Automated Quotations, Cart & Bulk Ordering (`/quote`, `/cart`, `/orders`)
- **Tiered Volume Discounts**: Automatic bulk pricing tiers (`5%` for 50+, `10%` for 150+, `15%` for 300+ units) plus packaging and branding add-ons.
- **Server-Authoritative Validation**: All quotation estimates (`POST /api/quotes`) and bulk orders (`POST /api/orders`) verify catalogue pricing, stock availability, and minimum order quantities (MOQ) server-side before committing to Firestore via authenticated Bearer tokens.

### 6. Customer Dashboard (`/dashboard`)
- Manage company profile and delivery details.
- View personal saved custom hampers, submitted quotations (including admin-approved totals), and live bulk order progress (`Submitted` → `Under Review` → `Artisan Batching` → `Dispatched`).

### 7. Administrator & Evaluator Console (`/admin/login`, `/admin`)
- **Clean Split-Screen Admin Portal**: Supports verified administrator email/password login, **Sign In with Google** (with role verification), and a one-click **Continue with Evaluator Demo** option for scoped review.
- **Role-Based Access Control (RBAC)**: Distinguishes `customer`, `evaluator`, and `admin` roles across both Express API routes and Firestore Security Rules—allowing evaluators to review and manage operations without exposing primary admin management or destructive customer data deletion.
- **Operations Management**: Live catalogue inventory/pricing editor, quote review and approval, order status updates, and customer enquiry inbox (`/contact`).

### 8. Performance & Delivery Optimizations
- **Bundle & Route Code-Splitting**: All secondary pages and the authentication modal load via `React.lazy` + `Suspense`, while Vite `manualChunks` splits `react`, `firebase`, and `motion` into cacheable vendor chunks (keeping the main entry chunk at ~236 KB).
- **Image Optimization & Deferred Preloading**: Studio photography compressed to progressive web JPEGs (~66–131 KB), lazy-loaded by default in `SafeImage` (with eager `fetchPriority="high"` reserved for above-the-fold hero frames), and `IntersectionObserver`-deferred preloading on the bottom cursor photo-trail section.
- **Server Compression & Caching**: Express `compression()` middleware (gzip/brotli) with 1-year `immutable` cache headers on hashed production assets and 7-day caching on media directories.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite 8 |
| Styling & Motion | Tailwind CSS v4, Motion (`motion/react`) |
| Backend | Node.js, Express 4 (`server.ts`, `tsx`), `compression` |
| Database & Auth | Firebase Authentication, Cloud Firestore, Firebase Admin SDK |
| AI Integration | Google Gemini API (`@google/genai`) |
| Security & Validation | Firestore Security Rules, TypeScript `tsc --noEmit`, ESLint |

---

## 🏗️ System Architecture

```text
                VISITORS / CUSTOMERS / ADMIN / EVALUATOR
                                   |
                                   v
                      KOTTRAVAI SPA (React + Vite)
                Code-Split Routes + Lazy AuthModal + StoreContext
                                   |
            +----------------------+----------------------+
            |                                             |
            v                                             v
   EXPRESS SERVER (server.ts)                   FIREBASE CLIENT SDK
   - Compression & Asset Caching                - Email / Google Auth
   - /api/recommendations/* (Gemini AI)         - Live Firestore Sync
   - /api/quotes, /api/hampers, /api/orders     - Ownership & RBAC Rules
   - Bearer Token + Server Price Checks
            |                                             |
            +----------------------+----------------------+
                                   |
                                   v
                    CLOUD FIRESTORE & FIREBASE AUTH
```

---

## 📂 Routes & Modules

| Route | Module | Description |
|---|---|---|
| `/` | `HomePage` | Hero craft stage, categories, featured picks, brand story, and cursor photo trail |
| `/shop` | `ShopPage` | Filterable, searchable, paginated 100-item sustainable product catalogue |
| `/product/:id` | `ProductDetailsPage` | Product gallery, artisan specs, bulk MOQ, and quick quote/hamper triggers |
| `/recommendations` | `RecommendationsPage` | Weighted + Gemini AI corporate gifting concierge |
| `/create-hamper` | `CreateHamperPage` | Interactive 3-step custom hamper builder |
| `/quote` | `QuoteRequestPage` | Instant B2B quotation calculator & submission |
| `/cart` | `CartPage` | Multi-item gift bag with MOQ validation |
| `/orders` | `BulkOrdersPage` | Bulk order placement & live tracking |
| `/dashboard` | `CustomerDashboardPage` | Customer profile, hampers, quotes, and orders |
| `/admin/login` | `AdminLoginPage` | Split-screen admin, Google Sign-In, and Evaluator Demo portal |
| `/admin` | `AdminOrdersPage` | Catalogue, quotation approval, order fulfillment, and enquiries console |
| `/about`, `/sustainability`, `/contact` | Editorial & Support | Craft cluster story, material pillars, and enquiry form |

---

## 🔐 Security Highlights

- Verified Firebase ID tokens passed via `Authorization: Bearer <token>` headers for protected backend routes (`/api/quotes`, `/api/hampers`, `/api/orders`, `/api/auth/session-role`, `/api/admin/*`).
- Authoritative server-side pricing, MOQ, and stock validation prevents client-side price tampering.
- Strict `firestore.rules` enforce document ownership (`ownerUid`) for customers, scoped operational permissions for evaluators, and full administrative privileges strictly for verified administrators.
- Primary-admin-only endpoints reject `evaluator` and `customer` roles with `403`.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v20+ recommended)
- npm
- Configured Firebase project (`firebase-applet-config.json` & Firestore rules deployed)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and populate the required server variables:

```env
GEMINI_API_KEY=your_gemini_api_key
FIREBASE_API_KEY=your_firebase_web_api_key
EVALUATOR_DEMO_PASSWORD=your_evaluator_demo_password
PORT=3000
NODE_ENV=development
```

> Note: Keep secrets out of version control. Firebase client web configuration lives in `firebase-applet-config.json`, and authorized preview/production hostnames must be listed under **Firebase Console → Authentication → Settings → Authorized domains** for Google Sign-In.

### 3. Available Scripts
```bash
npm run dev      # Start unified Express + Vite dev server on port 3000
npm run lint     # Type-check codebase with TypeScript (tsc --noEmit)
npm run build    # Build optimized production bundle into dist/
npm start        # Run production Express server serving dist/ and API routes
```

---

## 👨‍💻 Author

**SANJIT SR**  
Computer Science and Engineering  
Sri Eshwar College of Engineering, Coimbatore  

**GitHub:** [@sanjitsr2025cse-code](https://github.com/sanjitsr2025cse-code)

---

<p align="center">
  <strong>Kottravai 🌿</strong><br>
  Sustainable Gifting. Smarter Business.
</p>
