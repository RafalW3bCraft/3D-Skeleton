# TENBIN coffee — Vision Document
> Last updated: April 2026 · Version 2.0

---

## 1. Brand & Project Identity

**Name:** TENBIN coffee  
**Tagline:** Where craftsmanship meets computation.  
**Positioning:** An AI-first specialty coffee e-commerce experience — immersive, cinematic, and technically extraordinary.  
**Target audience:** Specialty coffee enthusiasts, design-aware consumers, founders and CTOs who appreciate next-generation web experiences.

---

## 2. Design System

| Token | Value |
|---|---|
| Background | `#080706` / `#0A0908` |
| Gold | `#FFA726` |
| Gold Light | `#FFB74D` |
| Gold Dim | `#C77800` |
| Arabica Brown | `#3E2723` |
| Primary Font | Inter (300–700) |
| Code Font | Fira Code (300–600) |
| Radius | `0.5rem` |
| Glass panel | `rgba(255,255,255,0.025)` + `backdrop-blur-md` |

**Vibe:** Dark, minimalist, glassmorphic. Organic (coffee) meets futuristic (AI/tech). Every interaction is a cinematic event.

---

## 3. Tech Stack

### Frontend — `artifacts/tenbin-coffee/`
| Layer | Technology |
|---|---|
| Framework | React 19 + Vite 7 |
| Styling | Tailwind CSS 4 + tw-animate-css |
| Animation | Framer Motion |
| Routing | Wouter (SPA, hash-free) |
| State | Zustand (cart) + React Context (auth) |
| Data fetching | Tanstack React Query |
| Generated client | Orval → `lib/api-client-react/` |
| Type safety | TypeScript strict mode |
| 3D rendering | CSS 3D transforms (no WebGL yet) |

### Backend — `artifacts/api-server/`
| Layer | Technology |
|---|---|
| Runtime | Node.js + Express 5 |
| ORM | Drizzle ORM |
| Database | PostgreSQL (Replit-managed) |
| Sessions | `express-session` + `connect-pg-simple` |
| Auth | bcryptjs (12 rounds) |
| Logging | Pino |
| Build | esbuild (via `build.mjs`) |

### Shared Libraries
- `lib/db/` — shared Drizzle schema
- `lib/api-spec/` — OpenAPI YAML (source of truth)
- `lib/api-zod/` — generated Zod schemas
- `lib/api-client-react/` — generated React Query hooks

---

## 4. Implemented Features

### 4.1 Core Shopping Flow
- **Product Gallery** — horizontal scroll with snap, mouse-wheel-to-scroll on desktop, native swipe on touch
- **Product Detail Modal** — full 3D cube + specs grid + brewing pairings + Add to Cart CTA
- **Cart System** — Zustand store + localStorage persistence, `CartDrawer`, `CheckoutModal`, `FloatingCart`
- **Checkout Auth Gate** — unauthenticated users prompted to sign in/register before checkout
- **Pre-filled Checkout** — logged-in user's name/email auto-populated
- **Order Persistence** — orders saved to `tenbin_orders` PostgreSQL table, linked to `user_id`
- **My Orders page** — `/orders` — authenticated order history with status badges + track links
- **Order Tracking** — `/tracking/:orderId` — animated 5-stage timeline

### 4.2 3D Interactions
- **X-Ray Cube** — hover (desktop) / tap (touch) reveals floating coffee beans + wireframe glow + energy scan
- **Cube Auto-Rotate** — continuous rotation paused on interaction, resumes on release
- **Mouse-parallax Tilt** — product cards tilt to match cursor position on desktop
- **Floating Cart Cube** — 3D rotating cart button; orbiting bean particles when cart is non-empty
- **Logo Cube** — 3D navbar logo reacts to hover

### 4.3 UI / UX
- **Terminal Loader** — boot sequence typed in Fira Code on initial page load
- **Dynamic Hero** — time-of-day copy (morning/afternoon/evening/night) + pulsing "barista online" dot
- **Custom Cursor** — desktop only; context-aware modes: default, hover, cart (gold ☕), X-ray (dashed crosshair)
- **Cursor Trail** — steam-particle trail following cursor movement
- **Coffee Finder (AI Finder)** — 3-step roast quiz, Canvas-based Roast Profile Graph, wired to add-to-cart
- **Services Section** — feature blocks
- **Footer** — brand consistency

### 4.4 Auth System
- **Register** — password strength meter, confirm-password validation, terminal animation on submit
- **Login** — terminal animation, session cookie set via `tenbin_sid`
- **Session Restore** — `GET /api/auth/me` on app mount
- **Logout** — destroys server session + clears cookie + resets client state
- **Route Guards** — Login/Register redirect to `/` if already authenticated; Orders redirects to `/login` if not

### 4.5 Accessibility
- **Touch device detection** — `useIsTouch()` hook using `(hover: none) and (pointer: coarse)` media query
- **Custom cursor disabled** on touch devices (`@media (hover: hover) and (pointer: fine)`)
- **Minimum 44×44px touch targets** for all interactive elements on touch devices
- **Touch-native scrolling** — gallery uses native `pan-x` scroll on touch
- **Cube touch controls** — touchstart/touchmove/touchend for rotation; long-press or tap for X-ray
- **FloatingCart touch** — drag to rotate, tap to open
- **`-webkit-tap-highlight-color: transparent`** to remove default tap flash
- **`aria-label`** on icon-only buttons and the floating cart
- **`role="button"` + keyboard handlers** on product cards (`Enter`/`Space` to open)
- **Semantic HTML** — headings hierarchy, `<main>`, `<section>`, `<nav>`

### 4.6 Database
```sql
tenbin_users    (id SERIAL PK, name, email UNIQUE, password_hash, created_at, last_login)
tenbin_sessions (sid PK, sess JSONB, expire)       -- connect-pg-simple managed
tenbin_orders   (id SERIAL PK, order_id UNIQUE, user_id FK, items JSONB,
                 shipping JSONB, subtotal, shipping_cost, total, status, created_at)
```
All tables auto-created on API server startup via `runMigrations()`.

---

## 5. Completion Requirements (Gaps & Roadmap)

### 5.1 Critical — Must Complete
| # | Feature | Notes |
|---|---|---|
| C1 | **Real product data** | Replace Lorem Ipsum placeholder text and "Test-Shop" names with actual TENBIN coffee products |
| C2 | **Payment integration** | Stripe Checkout — no real payment processing currently |
| C3 | **Rate limiting** | API endpoints exposed without rate limiting (brute-force risk on `/api/auth/login`) |
| C4 | **Email confirmation** | No order confirmation email sent to user |
| C5 | **Input validation** | Backend needs Zod validation on all request bodies |

### 5.2 High Priority — Should Complete
| # | Feature | Notes |
|---|---|---|
| H1 | **Password reset flow** | No forgot-password / reset capability |
| H2 | **Admin panel** | No way to update order status without direct DB access |
| H3 | **Product images** | Gallery uses 3D cubes only — no real product photography |
| H4 | **Inventory tracking** | No stock management; any quantity can be ordered |
| H5 | **CORS hardening** | Verify CORS config restricts to frontend domain in production |

### 5.3 Nice to Have — Future Enhancements
| # | Feature | Notes |
|---|---|---|
| N1 | **WebGL / Three.js** | Upgrade CSS 3D to real Three.js for richer bean simulation and GLSL shaders |
| N2 | **Real-time tracking** | WebSocket/SSE for live order status updates |
| N3 | **AI recommendations** | Connect to an AI API (OpenAI/Anthropic) for personalized quiz reasoning |
| N4 | **Reactive background** | Coffee plant / abstract 3D ecosystem that reacts to cart and scroll |
| N5 | **Internationalization** | Multi-currency, multi-language support |
| N6 | **PWA / Offline** | Service worker for offline browsing |
| N7 | **Dark/light mode** | Currently dark-only |

---

## 6. Bug Scan & Fix Plan

### 6.1 Known Bugs & Issues

| ID | Severity | Component | Issue | Fix |
|---|---|---|---|---|
| B01 | HIGH | `CheckoutModal` | `genOrderId()` generates order ID client-side — could produce duplicates under race conditions | Move order ID generation to server-side (`uuid` or `nanoid`) |
| B02 | HIGH | `Gallery` | `handleAddToCart` type signature accepts `React.MouseEvent | React.TouchEvent` but `e.stopPropagation()` works on both — verify no event delegation conflicts | Test on touch devices to confirm no double-fire |
| B03 | MED | `Cube3D` | `startAutoRotate` defined inline inside `useEffect` — causes re-creation on each render; extract to `useCallback` | Extract to `useCallback` with stable refs |
| B04 | MED | `FloatingCart` | `ORBITAL_BEANS` array uses `Math.random()` at module level — values frozen on first import, can't change between renders | Move inside component or use `useState` initializer |
| B05 | MED | `auth.tsx` store | `fetch("/api/auth/me")` on mount has no error boundary — network failures silently caught, user left in loading state | Add explicit error state + retry logic |
| B06 | LOW | `Cursor` | Trail state (`setTrails`) fires on every `mousemove` — could cause jank on slow devices | Throttle with `requestAnimationFrame` |
| B07 | LOW | `Hero` | `NeuralGrid` canvas doesn't clean up on unmount if `resize` observer fires post-unmount | Guard with `mounted` flag |
| B08 | LOW | `Gallery` | `scrollPct` state update fires on every scroll event — no throttle | Debounce with `requestAnimationFrame` |

### 6.2 Security Audit Checklist

| Item | Status | Action |
|---|---|---|
| Passwords hashed with bcrypt (12 rounds) | ✅ Done | — |
| Session secret via environment variable | ✅ Done | — |
| `httpOnly` cookie for session | ✅ Done | — |
| HTTPS in production | ✅ Handled by Replit deployment | — |
| SQL injection prevention | ✅ Drizzle parameterized queries | — |
| XSS — no `dangerouslySetInnerHTML` | ✅ None used | — |
| Rate limiting on auth endpoints | ❌ Missing | Add `express-rate-limit` middleware |
| CSRF protection | ❌ Missing | Add `csurf` or `SameSite=Strict` cookie policy |
| Input validation on API bodies | ❌ Missing | Add Zod schema validation to all routes |
| Order ID generated server-side | ❌ Missing | Use `nanoid()` server-side (see B01) |
| CORS restricted to frontend domain | ⚠️ Review | Verify in production config |

---

## 7. Agent & AI Command System

Use these commands in chat to trigger specific agent behaviors:

### 7.1 Analysis Commands
```
analyze          — Scan codebase for bugs, dead code, and opportunities
analyze:security — Run security audit against checklist in Section 6.2
analyze:perf     — Profile render bottlenecks and animation jank
analyze:a11y     — Audit accessibility: ARIA, focus management, touch targets
analyze:types    — Check TypeScript strict errors across all packages
```

### 7.2 Planning Commands
```
plan             — Break the next feature into ordered tasks with dependencies
plan:sprint      — Prioritize from Gaps (Section 5) into a ranked sprint list
plan:roadmap     — Generate 3-month feature roadmap from vision.md
plan:migrate     — Plan DB schema changes with migration steps
```

### 7.3 Iteration Commands
```
iterate:ui <component>   — Generate 3 design variants for a component on canvas
iterate:copy             — Refresh all placeholder Lorem Ipsum with real brand copy
iterate:mobile           — Review and improve touch/mobile experience
iterate:perf             — Optimize animations, reduce re-renders, lazy-load sections
```

### 7.4 Fix Commands
```
fix              — Fix all HIGH severity bugs from Section 6.1
fix:bug <ID>     — Fix specific bug by ID (e.g. fix:bug B03)
fix:security     — Apply all missing security controls from Section 6.2
fix:types        — Resolve all TypeScript errors
fix:a11y         — Apply ARIA fixes and keyboard navigation
```

### 7.5 Build Commands
```
build            — Full production build check (tsc + vite build + api build)
build:feature <name>  — Implement a named feature end-to-end (frontend + backend)
build:api <endpoint>  — Scaffold new API route with Zod validation + OpenAPI spec
build:page <name>     — Create a new page with routing + auth guard
build:component <name> — Create a reusable component following project conventions
```

### 7.6 Make Commands (Utility)
```
make:migration   — Generate Drizzle migration SQL from schema diff
make:types       — Run Orval codegen (API spec → Zod + React Query hooks)
make:screenshot  — Capture current state of app to canvas
make:docs        — Update replit.md and vision.md with latest changes
make:clean       — Remove dead code, unused imports, and redundant files
```

---

## 8. Development Workflow & Good Practices

### 8.1 File & Folder Conventions
```
artifacts/tenbin-coffee/src/
  components/          — Reusable, single-responsibility UI components
  components/ui/       — shadcn-style primitive components (card, toast, tooltip)
  hooks/               — Custom React hooks (use-toast, use-mobile, use-pointer)
  pages/               — Route-level page components (thin, delegate to components)
  store/               — Global state (auth.tsx, cart.tsx)
  lib/                 — Pure utilities (utils.ts, no side effects)
  index.css            — Tailwind theme + global base styles only
  main.tsx             — App entry point (StrictMode + mount)
  App.tsx              — Router + providers only (no UI logic)
```

### 8.2 Component Standards
- **One component per file**, named export only (no default exports for shared components)
- **Props interface** defined above every component; no anonymous inline types
- **`React.memo`** for pure presentational components that receive stable props
- **`useCallback`** for event handlers passed to children
- **No inline styles** unless dynamic (use Tailwind classes for static styles)
- **`data-*` attributes** for cross-component communication (e.g. `data-cart`, `data-xray`)

### 8.3 State Management Rules
- **Cart state** → Zustand store (`store/cart.tsx`) with localStorage sync
- **Auth state** → React Context (`store/auth.tsx`); never store in localStorage
- **UI state** → local `useState` inside the component that owns it
- **Server state** → React Query hooks from generated `lib/api-client-react/`
- **No prop drilling** beyond 2 levels — lift to store or Context

### 8.4 Animation Standards
- **Framer Motion** for all DOM animations
- **`AnimatePresence`** required for any mount/unmount animation
- **Spring physics** (`stiffness`, `damping`) preferred over duration-based tweens for natural feel
- **`will-change: transform`** implied by Framer Motion — don't add manually
- **Cancel RAF loops** in cleanup functions (`return () => cancelAnimationFrame(raf.current)`)
- **Reduce motion** — respect `prefers-reduced-motion` for users with vestibular disorders

### 8.5 Touch & Accessibility Standards
- **Touch detection** — always use `useIsTouch()` hook (`hooks/use-pointer.ts`), not `ontouchstart` sniffing
- **Minimum touch target** — 44×44px for all interactive elements on touch devices
- **`aria-label`** on all icon-only buttons, inputs without visible labels
- **Keyboard navigation** — `tabIndex`, `onKeyDown` (`Enter`/`Space`) for custom interactive elements
- **Focus ring** — never `outline: none` without a custom `:focus-visible` replacement
- **`-webkit-tap-highlight-color: transparent`** globally — no default browser tap flash

### 8.6 API & Backend Standards
- **All routes** must have Zod request body validation before DB operations
- **Auth middleware** (`requireAuth`) applied at the router level, not per-route
- **Error responses** must be consistent: `{ error: string, code?: string }`
- **No secrets in code** — all via Replit environment variables
- **Migrations** — never mutate schema without a migration; run via `runMigrations()`

### 8.7 TypeScript Rules
- **Strict mode** always enabled
- **No `any`** — use `unknown` + type guards
- **Prefer discriminated unions** over optional flags
- **Type imports** — use `import type { X }` for type-only imports
- **Generated types** — never hand-edit files in `lib/api-zod/` or `lib/api-client-react/`; run codegen

### 8.8 Code Hygiene (make:clean checklist)
- Remove unused imports (ESLint `no-unused-vars`)
- Remove commented-out code blocks
- Remove `console.log` statements (use Pino on server, remove on client)
- Remove placeholder data (`Lorem Ipsum`, `Test-Shop`, `BATCH-04x` with fake names)
- Consolidate duplicate logic into shared utilities
- Keep files under 300 lines; split if larger

---

## 9. Architecture Overview

```
┌─────────────────────────────────────────────────┐
│                  Browser (Client)                │
│                                                  │
│  React + Vite                                    │
│  ┌──────────────────────────────────────────┐    │
│  │  App.tsx — Router + Providers            │    │
│  │  ├── AuthProvider (auth.tsx)             │    │
│  │  ├── CartProvider (cart.tsx)             │    │
│  │  └── WouterRouter                        │    │
│  │      ├── /          → Home.tsx           │    │
│  │      ├── /login     → Login.tsx          │    │
│  │      ├── /register  → Register.tsx       │    │
│  │      ├── /orders    → Orders.tsx         │    │
│  │      └── /tracking/:id → Tracking.tsx    │    │
│  └──────────────────────────────────────────┘    │
│                        │                         │
│              /api/* (proxied via Vite)            │
└──────────────────────────┼──────────────────────┘
                           │
┌──────────────────────────▼──────────────────────┐
│              Express API Server (:8080)           │
│                                                  │
│  app.ts — session middleware + CORS + logging    │
│  ├── routes/auth.ts                              │
│  │   ├── POST /api/auth/register                 │
│  │   ├── POST /api/auth/login                    │
│  │   ├── POST /api/auth/logout                   │
│  │   └── GET  /api/auth/me                       │
│  └── routes/orders.ts                            │
│      ├── POST /api/orders  (auth required)       │
│      ├── GET  /api/orders  (auth required)       │
│      └── GET  /api/orders/:id (public)           │
│                        │                         │
└──────────────────────────┼──────────────────────┘
                           │
┌──────────────────────────▼──────────────────────┐
│             PostgreSQL (Replit DB)                │
│                                                  │
│  tenbin_users     tenbin_sessions  tenbin_orders │
└─────────────────────────────────────────────────┘
```

---

## 10. Deployment

- **Platform:** Replit Deployments (`.replit.app` domain)
- **API server** runs on `PORT` env var (default 8080)
- **Frontend** served by Vite dev server in development; static build in production
- **Database:** Replit PostgreSQL — connection string via `DATABASE_URL` secret
- **Sessions:** stored in `tenbin_sessions` PostgreSQL table (7-day expiry)
- **Secrets required:**
  - `DATABASE_URL` — PostgreSQL connection string
  - `SESSION_SECRET` — cryptographically random string for session signing

To deploy: ensure both secrets are set, then publish via Replit Deployments.

---

*This document is the living specification for TENBIN coffee. Update it via `make:docs` after any significant feature addition or architectural change.*
