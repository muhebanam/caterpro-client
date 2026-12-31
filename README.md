# CaterPro — Client

> A catering marketplace for Bangladesh: verified partners, fixed per-person pricing, full menus, and payment only after the event is served.

- **Live site:** https://caterpro-client-topaz.vercel.app
- **Client repository:** https://github.com/muhebanam/caterpro-client
- **Server repository:** https://github.com/muhebanam/caterpro-server
- **API base URL:** https://caterpro-api-prdb.onrender.com (proxied through the site origin at `/api`)

---

## What this project is

CaterPro connects event hosts with catering businesses. Three roles use the platform:

| Role | What they do |
| --- | --- |
| **Customer** | Browse packages, read full menus, request a booking, track the event, pay after completion, review the service |
| **Catering manager** | Publish packages with menus and fixed pricing, accept or reject requests, progress events to completion, track revenue |
| **Admin** | Authorise managers, manage users/categories/packages, monitor every booking and transaction |

The booking flow is deliberately narrow:

1. Customer requests a package with event date, venue and guest count.
2. Backend calculates the total (`price per person × guests`) — the client can never set it.
3. Manager confirms the date, then moves the event through **Preparation → In progress → Completed**.
4. Only after **Completed** does the customer pay the full amount through the gateway.
5. Payment is verified server-side, then the customer can leave a review.

No quotations, no negotiation, no advance or partial payment.

---

## Key features

**Public site**
- Editorial landing page with hero, live featured packages, 4-step process, category grid, benefits, testimonials and partner CTA.
- `/packages` with **backend-driven** search, category filter, price-range filter, sorting and pagination.
- Package detail page with gallery, category, fixed price, minimum guests, grouped menu, partner info, related packages.
- Booking request modal with live estimate (server recalculates).
- About, Contact, Become a partner pages, custom 404 and access-restricted page.
- Floating **CaterPro Assistant** AI chat (Gemini-backed, grounded in live packages).

**Authentication**
- BetterAuth (email/password + optional Google), HTTP-only cookies, JWT plugin.
- New accounts always start as `customer`; manager access requires admin approval.
- Role-based protected dashboards, session survives refresh, secure logout.

**Customer dashboard**
- Overview with totals, pending/confirmed/completed counts, total paid and status chart.
- Explore packages, booking list and detail with event timeline.
- Cancel pending requests, pay after completion, payment history, review form, profile editor.

**Manager dashboard**
- Overview with revenue chart, status mix, most booked packages and awaiting-payment alert.
- Package CRUD with **menu items created inside the package** (add/edit/remove rows).
- Request queue with accept/reject and notes, event workflow control.
- Payments list with revenue, successful transactions and pending amounts.
- Business profile with logo upload and contact details.

**Admin dashboard**
- Platform statistics and charts powered by MongoDB aggregation pipelines.
- Manager authorisation (by email or partner application), activate/deactivate, per-manager packages/bookings drill-down.
- Customer search, role changes, account activation.
- All packages with search/filter, menu preview, visibility toggle and edit.
- Category CRUD, all bookings with manager/date/payment filters, transaction monitoring.

**UX / quality**
- Skeleton loading states everywhere, toast notifications, empty states, confirmation dialogs.
- Fully responsive (mobile drawer nav, scrollable dashboard tables).
- Custom design system: Fraunces + Manrope, cream/terracotta/saffron palette, arch frames, ticket cards.
- Framer Motion transitions, accessible focus states, semantic headings.

---

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 3.4, daisyUI 4 (custom `caterpro` theme) |
| Animation | Framer Motion |
| Auth client | BetterAuth (`better-auth/react`, JWT client plugin) |
| Charts | Recharts |
| Icons | lucide-react |
| Toasts | sonner |
| Utilities | clsx, tailwind-merge, zod |
| Testing | Vitest |

Notable npm packages: `next`, `react`, `better-auth`, `framer-motion`, `recharts`, `sonner`, `lucide-react`, `daisyui`, `tailwindcss`, `zod`, `clsx`, `tailwind-merge`, `vitest`.

---

## Getting started

Requirements: Node.js 20+, npm 10+, and the CaterPro API running (see the server repo).

```bash
npm install

# configure environment
cp .env.example .env.local
# NEXT_PUBLIC_API_URL=http://localhost:5000
# NEXT_PUBLIC_SITE_URL=http://localhost:3000

npm run dev          # http://localhost:3000
```

The API must allow this origin (`CLIENT_URL` in the server `.env`).

### Demo accounts (after running the server seed)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@caterpro.app` | `CaterPro@123` |
| Manager | `manager@caterpro.app` | `CaterPro@123` |
| Customer | `customer@caterpro.app` | `CaterPro@123` |

---

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint (flat config, next/core-web-vitals) |
| `npm test` | Vitest unit tests for formatting/query helpers |

---

## Project structure

```
src/
├── app/
│   ├── (site)/                 # public marketing, auth, packages, payment pages
│   │   ├── page.tsx            # home
│   │   ├── packages/           # listing + [id] detail
│   │   ├── login, register
│   │   ├── become-a-partner, about, contact
│   │   ├── payment/            # gateway simulator, success, failed
│   │   └── unauthorized
│   ├── dashboard/
│   │   ├── layout.tsx          # auth + role guard + shell
│   │   ├── customer/           # overview, packages, bookings, profile
│   │   ├── manager/            # overview, packages, bookings, events, payments, profile
│   │   └── admin/              # overview, managers, customers, packages, categories, bookings, transactions
│   ├── not-found.tsx
│   └── globals.css             # design tokens + component classes
├── components/
│   ├── ui.tsx                  # buttons/badges/modal/skeleton/charts primitives
│   ├── layout/                 # navbar, footer, logo, providers
│   ├── home/                   # hero, featured, categories, process, testimonials, AI widget
│   ├── packages/               # card, browser, detail, booking form
│   └── dashboard/              # shell, charts, package form, image uploader
└── lib/
    ├── api.ts                  # fetch wrapper + JWT token retrieval
    ├── auth-client.ts          # BetterAuth client with jwtClient
    ├── session.tsx             # SessionProvider / useSession
    ├── format.ts               # BDT, dates, status metadata, menu grouping
    └── types.ts                # shared API types
```

---

## How the client talks to the API

1. `authClient` (BetterAuth) handles sign-up, sign-in, Google OAuth and logout over HTTP-only cookies.
2. `getAccessToken()` fetches a short-lived JWT from `${API_URL}/api/auth/token` using the cookie.
3. Every protected request sends `Authorization: Bearer <jwt>`.
4. The Express API verifies the JWT against the BetterAuth JWKS endpoint and loads the user's role server-side.
5. Search, filtering, sorting, pagination and all totals are computed by the API — never from URL state alone.

---

## Deployment (Vercel)

This project is live at https://caterpro-client-topaz.vercel.app with the API at https://caterpro-api-prdb.onrender.com.

1. Push this repository to GitHub.
2. Import it in Vercel, framework preset **Next.js**.
3. Add environment variables:
   - `NEXT_PUBLIC_API_URL` → the site origin (e.g. `https://caterpro-client-topaz.vercel.app`)
   - `NEXT_PUBLIC_SITE_URL` → the site origin
   - `API_PROXY_URL` → the API origin (e.g. `https://caterpro-api-prdb.onrender.com`)
4. Deploy, then set `CLIENT_URL` on the API to the Vercel domain and redeploy the API.
5. Add the Vercel domain to Google OAuth authorised origins if Google login is enabled.

### Why `API_PROXY_URL` and same-origin requests

`next.config.ts` rewrites `/api/:path*` to the API origin. The browser therefore calls the **same origin** as the site, so BetterAuth's `SameSite=None` session cookie is first-party and works in browsers that block third-party cookies. `NEXT_PUBLIC_API_URL` points at the site origin; `API_PROXY_URL` is only used server-side by the rewrite and by server components.

Local development skips the proxy: `NEXT_PUBLIC_API_URL=http://localhost:5000` is called directly.

Full step-by-step (API + Atlas + gateway + AI keys) is in the repository root `docs/DEPLOYMENT.md`.

---

## Notes

- Payment is simulated only when the API is configured with `PAYMENT_MODE=mock`; production uses SSLCommerz.
- The AI assistant degrades gracefully to a rules-based recommender over live package data when `GEMINI_API_KEY` is missing.
- All prices are BDT and calculated server-side.
