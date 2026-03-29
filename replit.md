# TENBIN coffee — Specialty Coffee E-Commerce

## Artifact
- **react-vite** web app at `artifacts/tenbin-coffee/` (preview path: `/`)
- Brand name: **TENBIN coffee**
- Stack: React + Vite, Framer Motion, Tailwind CSS, Inter + Fira Code fonts

## Implemented Features (as of March 2026)
- Full cart flow: CartContext (localStorage), CartDrawer, CheckoutModal (terminal animation → confetti → Order ID), FloatingCart (3D rotating cube)
- Product Gallery with click-to-expand 3D detail modal (ProductDetailModal)
- X-Ray cube hover reveal: transparent faces, floating beans, wireframe glow, "◈ X-RAY ACTIVE" tag
- Hero: time-of-day dynamic copy (morning/afternoon/evening/night), pulsing "barista online" dot
- Navbar: live cart badge count + wouter SPA navigation (no full page reloads)
- Cursor: context-aware (default, hover, cart=gold, cube=dashed crosshair + X/Y lines)
- Tracking page: `/tracking/:orderId` with animated 5-stage timeline
- Coffee Finder: roast quiz wired to real add-to-cart
- Loader: terminal-style boot sequence
- Brand unified as "TENBIN coffee" everywhere
- **Auth gate on checkout**: unauthenticated users see login/register prompt before checkout
- **Pre-filled checkout form**: logged-in user's name & email auto-populated
- **Order persistence**: orders saved to `tenbin_orders` DB table; linked to user account
- **My Orders page**: `/orders` — authenticated order history with status badges + track links
- **Auto-redirect guards**: Login/Register redirect to home if already authenticated; Orders redirects to login if not
- **DB auto-migration**: all 3 tables created on API startup via `runMigrations()`

## Key Files
- `src/store/cart.tsx` — CartContext + useReducer + localStorage
- `src/store/auth.tsx` — AuthContext with session-based user state (login, register, logout)
- `src/App.tsx` — routes: `/`, `/login`, `/register`, `/orders`, `/tracking/:orderId`
- `src/components/Cube3D.tsx` — 3D draggable cube, X-ray reveal
- `src/components/Gallery.tsx` — horizontal scroll gallery + ProductDetailModal
- `src/components/CartDrawer.tsx`, `CheckoutModal.tsx`, `FloatingCart.tsx`
- `src/components/Navbar.tsx` — live cart badge + user avatar dropdown + wouter navigate
- `src/pages/Login.tsx` — `/login` — terminal-animated login, redirect if already authed
- `src/pages/Register.tsx` — `/register` — password strength meter, redirect if already authed
- `src/pages/Orders.tsx` — `/orders` — authenticated order history, redirect to login if not authed
- `src/pages/Tracking.tsx` — `/tracking/:orderId`
- `src/components/Cursor.tsx` — custom cursor with cart/xray modes
- `artifacts/api-server/src/lib/db.ts` — pool + runMigrations() (creates all 3 tables)
- `artifacts/api-server/src/routes/orders.ts` — POST /api/orders, GET /api/orders, GET /api/orders/:id

---

## Auth & Session System

### Architecture
- **Frontend**: `AuthContext` in `src/store/auth.tsx`
  - Fetches `/api/auth/me` on mount to restore session
  - Exposes `user`, `login()`, `register()`, `logout()` to all components
  - `AuthProvider` wraps app above `CartProvider` in `App.tsx`
- **Backend**: Express API server at `artifacts/api-server/`
  - Session middleware: `express-session` + `connect-pg-simple` (PostgreSQL session store)
  - Sessions stored in `tenbin_sessions` table, cookie name `tenbin_sid` (7-day expiry)
  - Passwords hashed with `bcryptjs` (12 rounds)
  - Auth routes: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
  - Order routes: `POST /api/orders` (auth required), `GET /api/orders` (auth required), `GET /api/orders/:orderId` (public)

### Database Tables (PostgreSQL via Replit DB)
```sql
tenbin_users    (id SERIAL PK, name, email UNIQUE, password_hash, created_at, last_login)
tenbin_sessions (sid PK, sess JSONB, expire)  -- auto-created by connect-pg-simple
tenbin_orders   (id SERIAL PK, order_id UNIQUE, user_id FK→tenbin_users, items JSONB,
                 shipping JSONB, subtotal, shipping_cost, total, status DEFAULT 'processing', created_at)
```
All tables are auto-created on API server startup via `runMigrations()` in `src/lib/db.ts`.

### Frontend Proxy
- Vite dev server proxies `/api/*` → `http://localhost:8080` (API server)
- `credentials: "include"` on all auth fetches so session cookies travel correctly

### Auth Flow
1. **Register**: `POST /api/auth/register` → bcrypt hash → insert into `tenbin_users` → set session → return user → navigate to home
2. **Login**: `POST /api/auth/login` → look up by email → bcrypt verify → update `last_login` → set session → return user → navigate to home
3. **Session restore**: `GET /api/auth/me` on app mount → returns user from session cookie → sets auth state
4. **Logout**: `POST /api/auth/logout` → destroy session → clear `tenbin_sid` cookie → null out user state

### Checkout + Orders Flow
1. **Checkout auth gate**: `openCheckout()` checks `user` from AuthContext — if null, shows auth-gate stage with Sign In / Create Account buttons that close modal and navigate
2. **Pre-fill form**: when `checkoutOpen` and `user` is set, form state is seeded with `user.name` and `user.email`
3. **Place order**: terminal animation runs → `POST /api/orders` (session-auth required) → order saved to `tenbin_orders` with `user_id` FK
4. **My Orders**: `GET /api/orders` (session-auth required) → returns user's last 20 orders sorted by date → displayed at `/orders`
5. **Track**: from confirmed modal or orders page → `navigate("/tracking/:orderId")`

### Navbar Auth UI
- **Logged out**: "Sign In" text link + gold "Join →" pill button
- **Logged in**: Avatar circle (initials, amber) + first name + dropdown with: My Orders, AI Concierge, Sign out
- Mobile menu shows same state with inline user info block

### Login / Register Page Design
- Full dark `#0A0908` background with subtle gold grid overlay
- Glassmorphic card with corner bracket decorations
- Terminal animation on submit (typed lines appear sequentially, green on success)
- Password strength bar on register (Weak / Fair / Strong)
- Confirm password border turns green on match, red on mismatch
- Navigation: Login → Register and Register → Login cross-links

---

# 3D Coffee Shop E-Commerce Website - Ultimate Research & Strategy

## 1. Project Overview & Agency Positioning
**Objective:** Build the world’s most immersive, interactive 3D e‑commerce website for a coffee brand – a benchmark for AI‑first web development.  
**Target Feeling (FOMO):** The site must evoke awe and immediate desire from founders and CTOs, showcasing what’s possible when 3D, AI, and storytelling converge.

**Core Philosophy:** Every interaction is a **cinematic event**. The 3D environment reacts to the user’s journey, making the website feel alive.

---

## 2. Design System & Aesthetics
- **Typography:** Inter (primary) for clean readability; Fira Code (secondary) for tech accents, dynamic AI copy, and interactive prompts.
- **Vibe:** Dark, minimalist, glass‑morphic, with glowing gold accents. Organic (coffee) meets futuristic (AI/tech).
- **Color Palette:** Deep charcoal (`#0A0A0A`), warm coffee brown (`#4A2C2C`), cream (`#F5F0E6`), gold (`#D4AF37`). Glass panels: `rgba(10,10,10,0.6)` with blur.

---

## 3. Core 3D Elements & Interactions (Now with Cinematic Animation)

### A. The "X-Ray" Product Reveal – Skeleton Fluid Dissolve
- **Trigger:** Hover, click, or scroll‑into‑view.
- **Animation:** The cube’s faces dissolve via a **custom GLSL shader** that uses noise to create a fluid, organic transition. As the solid material fades, a glowing wireframe skeleton remains, then reveals floating coffee beans inside.
- **Beans Behavior:** Each bean is a low‑poly model with a reflective material. They rotate gently and drift in a slow, chaotic motion. When the user moves the mouse, beans shift as if pushed by a magnetic field (parallax).
- **Camera Reaction:** On trigger, the camera subtly zooms in 10% and then returns to original position, adding dramatic emphasis.

### B. Horizontal Parallax Product Gallery – Infinite Depth
- **Scroll Hijack:** Vertical scroll drives a horizontal movement along a track of 3D cubes. Each cube represents a product.
- **Parallax Layers:** 
  - *Foreground:* Cubes move fastest.
  - *Mid‑ground:* Floating particles (coffee dust) move at 0.5x speed.
  - *Background:* A large, rotating coffee plant model moves at 0.2x speed, creating a sense of vast depth.
- **On‑Click Zoom:** Clicking a cube triggers a **smooth camera fly‑through** to a close‑up view, where a product detail overlay (3D modal) appears with “Add to Cart”.

### C. The "Find Your Coffee" Interactive Journey – Morphing Environment
- **Wizard UI:** A series of 3D‑based choices (rotating dials, dragging beans into a grinder, etc.) that affect the entire scene in real time.
- **Reactive Environment:**
  - Flavor selection changes the **color palette** of the lighting (e.g., fruity → warm orange, nutty → earthy brown).
  - Roast level changes the **particle system** (light roast → delicate gold particles, dark roast → rich ember sparks).
- **AI Recommendation:** After selection, a custom‑textured cube emerges from the ground with a smooth scale‑up animation, accompanied by a voice‑over effect (optional) and typed dynamic copy using Fira Code.

### D. 3D Cart & Checkout Flow – The Living Cart
- **Floating Cart Cube:** A 6x6x6 cube rotates in the corner of the screen. As items are added, small bean‑shaped particles orbit it, and the cube pulses with a gold glow.
- **Cart Expansion:** Clicking the cube triggers a **morphing animation**: the cube expands into a larger, transparent container that displays a list of items. Each list item has a mini 3D preview (a smaller rotating cube). The transition uses GSAP to scale and reposition the cube into a modal‑like interface.
- **Checkout Modal:** A glass panel overlays the scene. While filling in details, the background 3D scene dims and the floating cart cube rotates slowly, awaiting completion. The “Pay” button triggers a **Stripe Checkout** pop‑up or embedded Elements.
- **Order Confirmation:** On success, a **celebration sequence**:
  - The cart cube explodes into golden particles that rain down.
  - The main product cube glows and emits a soft sound (optional).
  - A “Thank You” message with the order ID appears, typed in Fira Code.

### E. 3D Order Tracking – Animated Journey Map
- **Concept:** A stylized 3D conveyor belt or path with stages (Roasting → Packaging → Shipping → Delivery).
- **Visuals:** The customer’s cube (the purchased product) moves along the path, its position determined by the real‑time order status (via API polling or WebSocket). Each stage is marked by an animated icon (bean, truck, house).
- **Interactive:** Users can click on any stage to see a pop‑up with estimated time and details. While moving, the cube leaves a trail of glowing particles.
- **Camera Motion:** The camera follows the cube as it progresses, creating a dynamic “tracking shot” effect.

### F. **NEW: Living Background – Reactive 3D Ecosystem**
- **Concept:** A persistent 3D environment that sits behind all sections, reacting to the user’s journey.
- **Model:** A stylized coffee plant (or a coffee roaster machine) with animated leaves and moving parts. Alternatively, an abstract geometric structure that pulsates with energy.
- **Reactivity:**
  - **Scroll progress:** The plant grows or rotates in sync with scroll (e.g., leaves unfurl as user moves down).
  - **Cart items:** Each addition makes the plant emit a ring of particles or change its leaf color.
  - **Quiz choices:** The plant’s flowers change color based on the selected flavor profile.
  - **Tracking status:** The plant “blooms” when an order is delivered.
- **Technical:** The background model is rendered in the same Three.js canvas but placed behind all interactive elements (using `renderOrder` or separate scene layers). It reacts to global state via Zustand.

---

## 4. Advanced Animation Choreography

All animations are orchestrated with **GSAP** and **Framer Motion** for DOM, and **React Three Fiber’s useFrame** for 3D elements. The following principles apply:

- **Transitions:** Every state change (section to section, modal open/close) uses a **camera ease‑in/out** with a slight rotational shift.
- **Micro‑interactions:** Buttons and UI elements have a “breathing” pulse (scale 0.98 → 1.02) on hover, and a soft click sound (optional).
- **Particle Systems:** All interactions generate particles (beans, dust, sparks) that fade out gracefully.
- **Scroll‑Linked Animations:** Using `useScroll` from `@react-three/drei` to animate 3D objects based on scroll position (e.g., the background plant rotates with scroll).
- **Smooth Cursor:** Custom cursor with a trailing glow that interacts with 3D objects (e.g., when hovering over the cart cube, the cursor transforms into a grabbing hand).

---

## 5. UI/UX & Dynamic Copy (AI‑Driven)

- **Terminal Loader:** On initial load, a full‑screen terminal window (Fira Code) displays “AI constructing environment...”, “Compiling shaders...”, etc., building anticipation.
- **Contextual Messages:** Based on user’s local time, weather (via browser geolocation or IP), the site greets them with a message: “Good morning, London. A light roast to start your day?” This is fetched from an AI service or pre‑computed.
- **Personalized Recommendations:** After the quiz, the recommended product page includes a message: “We think you’ll love this blend because...” with AI‑generated reasoning.

---

## 6. Secure Build & Technical Architecture (Optimized for High Performance)

- **Frontend:**
  - **React + Vite** with SWC for fast compilation.
  - **Three.js / React Three Fiber** with `@react-three/drei` helpers.
  - **GSAP** for complex animations, **Lenis** for smooth scroll.
  - **Zustand** for state management (cart, quiz, tracking, background reactivity).
  - **Stripe.js** for payments.
  - **WebSockets (Socket.io)** for real‑time tracking updates.

- **Backend (Node.js + Express or Next.js API):**
  - **Endpoints:**
    - `POST /api/quiz` – returns AI recommendation.
    - `POST /api/checkout` – creates Stripe session.
    - `GET /api/orders/:id` – order status.
    - `POST /api/register` (optional) for order tracking.
  - **Database:** PostgreSQL (orders, products). Use Redis for session storage if needed.
  - **Real‑time:** Socket.io rooms for order updates.

- **Performance Optimizations:**
  - **Lazy loading:** All 3D models and heavy textures loaded on demand (via `useGLTF` with `useMemo`).
  - **Texture compression:** Use Basis Universal or WebP.
  - **Level of detail (LOD):** Simplified models for mobile.
  - **Bundle splitting:** Dynamic imports for each section (e.g., the tracking page loads only when visited).
  - **WebGL fallback:** Detect WebGL; if unsupported, show static 2D images and disable 3D interactions.

- **Security:**
  - **Environment variables** for API keys.
  - **Stripe Checkout** ensures PCI compliance.
  - **Rate limiting** on API endpoints.
  - **CORS** configured only for the frontend domain.

---

## 7. Enhanced Features & Interactions Checklist

| Feature | Description | Animation & Interactivity |
|--------|-------------|--------------------------|
| X‑Ray Reveal | Cube dissolves to reveal beans | Custom shader, bean physics, camera zoom |
| Horizontal Gallery | Scroll‑driven product showcase | Multi‑layer parallax, click‑to‑zoom |
| Bean Finder Quiz | 3D UI choices + AI recommendation | Real‑time environment morphing, dynamic texture update |
| 3D Cart Cube | Floating cart with orbiting beans | Morphing expansion, particle effects, glow pulses |
| Secure Checkout | Stripe modal with 3D background | Dimmed scene, celebration sequence |
| 3D Order Tracking | Animated journey map | Moving cube, particle trail, clickable stages |
| Living Background | Reactive coffee plant / abstract model | Grows with scroll, reacts to cart & quiz |
| AI Dynamic Copy | Personalized messages | Weather‑based greeting, quiz reasoning |
| Terminal Loader | Full‑screen loading sequence | Fira Code typing animation |
| Custom Cursor | Context‑aware cursor | Trail, transformation on hover |

---

## 8. Development & Animation Guidelines for Agent

When building the site, the agent must adhere to these high‑standard practices:

- **Reusable Components:** Create a `ProductCube` component that accepts texture, onXRayTrigger, and onAddToCart callbacks. Use React.memo to avoid re‑renders.
- **Shader Authoring:** Write GLSL code in separate `.glsl` files or use `string` templates. Ensure uniform updates are efficient.
- **State Synchronization:** Use Zustand for global state; background reactivity should subscribe to the store and update the 3D model’s material/position via `useFrame`.
- **Camera Control:** Implement a custom camera manager that responds to events (e.g., onXRay trigger, modal open) using `useThree` and `lerp` for smooth transitions.
- **Particle Systems:** Use `Points` with custom shader for high‑performance particles. Reuse same geometry across multiple emitters.
- **Mobile Fallback:** Use `useMediaQuery` to detect mobile and reduce particle count, disable certain shader effects, and simplify animations.
- **Testing:** Write unit tests for cart logic and quiz state; use Playwright for e2e testing of the 3D interactions (basic visual checks).

---

## 9. Conclusion

This document now represents the **ultimate roadmap** for a world‑class 3D e‑commerce experience. By incorporating a reactive background ecosystem, cinematic animation choreography, and a complete shopping flow, the final product will not only impress but also convert. The site will serve as a powerful testament to the capabilities of AI‑first web development, leaving every visitor with a lasting sense of wonder and, ultimately, a desire to purchase (and to hire the agency behind it).