# CLAUDE.md

This file gives Claude Code (claude.ai/code) the context it needs to work in this repository.

## What this repo is

**VPP Minh Kim** — a point-of-sale / shop-management app for a Vietnamese stationery shop
("Hộ kinh doanh VPP Minh Kim"). It's a real deployable product: **Next.js 14 (App Router)** on
the frontend, **Supabase (Postgres + Auth + Storage)** as the backend, deployable to Vercel.

This is the second generation of the app. The first generation was a single-file React
component (`vpp-quan-ly-ban-hang.jsx`) built to run only inside a Claude.ai "artifact" sandbox,
using a `window.storage` API that doesn't exist anywhere else. That file, and the Vietnamese
handoff doc that came with it, are kept for reference under `legacy/` — **do not import from or
run `legacy/`**, it's dead code. Every screen, component, and business rule from it has been
ported into `src/` against a real database; `legacy/BAN-GIAO-CLAUDE-CODE.md` is still useful as
background on *why* certain decisions were made (see its §4 "Việc BẮT BUỘC phải làm lại" — this
migration is that list, done).

## Tech stack

- **Frontend**: Next.js 14 App Router, plain React (no Tailwind — the original design used
  hand-written inline `style={{}}` objects with a shared color-token object, and that convention
  was kept as-is during the port rather than rewritten into a utility-CSS system)
- **Backend**: Supabase — Postgres for data, Supabase Auth for login, Supabase Storage for
  product photos
- **Charts**: `recharts`. **Icons**: `lucide-react`. **Excel import/export**: `xlsx` (SheetJS)
- **Hosting target**: Vercel (not yet deployed — see "Deploying" below)

## First-time setup

1. `npm install`
2. Create a Supabase project (supabase.com), then in its SQL Editor run the entire contents of
   `supabase/schema.sql` once. It creates every table, all Row Level Security policies, the
   atomic RPC functions orders/purchasing rely on, and the `product-images` Storage bucket.
3. Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` from your Supabase project's Settings → API, and
   `SUPABASE_SERVICE_ROLE_KEY` (same page — keep this one server-only, never expose it to the
   client, never commit it).
4. Create the first login: Supabase dashboard → Authentication → Add user (email + password),
   then in the SQL Editor:
   ```sql
   insert into staff (id, name, role) values ('<that user's UUID>', 'Chủ shop', 'admin');
   ```
   After that, the admin can create every other staff account from the app's Staff page — no
   more manual SQL needed.
5. `npm run dev`, sign in at `/login`.

## Codebase structure

```
src/
  app/
    layout.jsx              root layout: fonts, globals.css
    globals.css              base reset, .num (tabular-figure) class, print styles, grid-paper bg
    login/page.jsx            Supabase Auth sign-in (client component)
    api/staff/route.js        service-role-only: create/delete a staff login
    (app)/                    route group for every authenticated screen
      layout.jsx               server component: loads the caller's `staff` row, renders Sidebar
      page.jsx                 "/" — Dashboard
      products/page.jsx
      orders/page.jsx
      purchasing/page.jsx      suppliers + purchase orders (admin-only)
      customers/page.jsx
      promotions/page.jsx      admin-only
      reports/page.jsx         admin-only; includes the S1a-HKD ledger
      staff/page.jsx           admin-only
      storefront/page.jsx      customer-facing self-checkout, same nav as everything else
  components/
    ui/            generic primitives: Badge, Button, IconBtn, Field, Modal, EmptyState, RulerRule
    layout/        Sidebar, ToastProvider, PageHeader, StatCard, StatusBadge, ChannelBadge, PaymentBadge
    dashboard/, products/, orders/, customers/, purchasing/, promotions/, storefront/, reports/, staff/
                    one folder per module, mirroring the routes above — each page component fetches
                    its own data on mount rather than receiving it via props from a single app-wide store
  lib/
    supabase/client.js         browser Supabase client
    supabase/server.js         Server Component / Route Handler Supabase client (cookie-based session)
    supabase/admin.js          service-role client — import ONLY from src/app/api/** (server-only)
    supabase/middleware.js     session refresh + redirect-to-/login, called by src/middleware.js
    design-tokens.js           C (color palette), MOD (per-module colors), panelStyle, inputStyle
    format.js                  fmtVND, fmtDate, numberToVietnameseWords, uid, todayISO, daysAgo, isSameDay
    debt.js                    getOrderPaid/getOrderDebt/getPaymentInfo/getCustomerDebt and the
                                purchase-order equivalents — the single source of truth for money math
    import.js                  bulk product import parsing (xlsx) + template download
    image.js                   client-side image resize before Storage upload
    data/*.js                  one file per table: all Supabase reads/writes live here, nowhere else
supabase/
  schema.sql        the entire DB schema, RLS policies, and RPC functions — the source of truth
                     for the data model; re-run it (it's idempotent) after pulling schema changes
legacy/              first-generation single-file artifact + its handoff doc — reference only
```

## Data model

One table per module, matching `src/lib/data/*.js` one-to-one. Full definitions, RLS policies,
and RPC functions are in `supabase/schema.sql` — treat that file as the source of truth and keep
it and the `lib/data/*.js` layer in sync whenever either changes.

| Table(s) | `lib/data/` file | Notes |
|---|---|---|
| `products` | `products.js` | `image_url` → uploaded to the `product-images` Storage bucket, not inline base64 |
| `customers` | `customers.js` | |
| `suppliers` | `suppliers.js` | admin-only (RLS) |
| `promotions` | `promotions.js` | any staff can read (to validate a code at checkout); only admins write |
| `staff` | `staff.js` + `app/api/staff/route.js` | `id` = the matching `auth.users.id`; creating/deleting a login needs the service-role key, so it goes through the API route, never the browser client |
| `business_settings` | `bizInfo.js` | singleton row (`id = 1`); read by all staff, written by admins |
| `orders`, `order_items`, `order_payments`, `order_returns` | `orders.js` | multi-table writes (create an order, record a return/exchange) go through the `create_order` / `process_order_return` Postgres RPC functions so stock + totals can never end up half-updated |
| `purchase_orders`, `po_items`, `po_payments` | `purchaseOrders.js` | same RPC pattern via `create_purchase_order` |

`lib/debt.js`'s functions (`getOrderPaid`, `getOrderDebt`, `getPaymentInfo`, `getCustomerDebt`,
`getPOPaid`, `getPODebt`, `getPOPaymentInfo`, `getSupplierDebt`, `getOrderReturnedAmount`) are
pure and framework-agnostic — **always reuse these instead of recomputing totals inline**, same
rule as the original artifact.

## Auth & authorization

Real Supabase Auth (email + password), replacing the original artifact's plaintext 4-digit PIN
screen. Two layers, both required — neither one alone is enough:

1. **`src/middleware.js`** (`lib/supabase/middleware.js`) refreshes the session on every request
   and redirects signed-out visitors to `/login`. This only knows "is there a valid session," not
   the user's role.
2. **`src/app/(app)/layout.jsx`** loads the caller's `staff` row (name + role) server-side and
   refuses to render the app if it's missing. This is what decides which nav items and pages a
   given user sees — but it is a UX convenience, **not** the actual security boundary.

The real security boundary is **Row Level Security in `supabase/schema.sql`**. Every table
requires `is_staff()` (any logged-in staff row) at minimum; `suppliers`, `purchase_orders` and
their children, and writes to `promotions`/`staff`/`business_settings` additionally require
`is_admin()`. This matters because Supabase's anon key is public by design — client-side role
checks (nav filtering, page gating) are there so the UI makes sense, but a determined user could
call the Supabase REST API directly, and RLS is what actually stops them. **When adding a new
table or a new admin-only feature, add the RLS policy in the same change — don't rely on hiding
a button.**

Creating or deleting a staff login needs `auth.admin.*` calls, which need the service-role key.
That key lives only in `SUPABASE_SERVICE_ROLE_KEY` (server env, never `NEXT_PUBLIC_`) and is only
ever read in `src/app/api/staff/route.js`, which itself re-checks the caller is an admin before
doing anything (defense in depth on top of RLS, since this route bypasses RLS entirely via the
service-role client).

## Conventions

- **Language**: all UI copy and status/enum string values (`"Hoàn thành"`, `"Đã hủy"`,
  `"Tại quầy"`, `"percent"`/`"fixed"`, etc.) are in Vietnamese and are compared by string equality
  throughout the codebase — match existing values exactly when adding new ones, and keep new UI
  copy in Vietnamese.
- **Styling**: inline `style={{ ... }}` objects, always built from `C` (color palette) and `MOD`
  (per-module accent colors) in `lib/design-tokens.js` — don't hardcode new hex values, and don't
  introduce Tailwind or CSS modules into one part of the app while the rest stays inline-styled.
- **Data access**: components never call `supabase.from(...)` directly — always go through
  `lib/data/*.js`. If a new mutation touches more than one table (or needs to be atomic with a
  stock change), add a Postgres function to `supabase/schema.sql` and call it via
  `supabase.rpc(...)` from the relevant `lib/data/*.js` file, following `create_order` /
  `process_order_return` / `create_purchase_order` as examples — don't do multi-step
  read-modify-write from the client for anything money- or stock-related.
- **Page shape**: each `app/(app)/<module>/page.jsx` is a thin wrapper that renders one
  `components/<module>/<Module>Page.jsx` client component, which fetches its own data in a
  `useEffect` on mount and re-fetches (or optimistically patches local state) after mutations.
  Keep new modules consistent with this pattern rather than lifting shared state into a
  context/store.
- **Feedback**: transient UI feedback goes through `useToast()` (from
  `components/layout/ToastProvider`) → `showToast(msg, tone)` (`tone`: `"mint"` success / `"coral"`
  error / `"gold"` warning), never `alert()`/`confirm()`.
- **Money/quantity formatting**: always `fmtVND`/`fmtDate` from `lib/format.js`, and wrap the
  rendered value in `className="num"` (IBM Plex Mono, tabular figures) — never format inline.
- **IDs**: Postgres `gen_random_uuid()` server-side now, not the old client-generated `uid()`
  (`lib/format.js` still exports `uid()` for any leftover non-persisted, purely-local list keys,
  but it should not be used for anything written to the database).

## Legal/compliance note on the S1a-HKD ledger

`components/reports/LedgerS1aModal.jsx` formats revenue data to match the layout required by
Circular 152/2025/TT-BTC for household businesses, but it's a self-generated convenience export,
**not** tax software approved by Vietnam's tax authority. If a user says they'll use this for
actual tax filing, flag that they should have an accountant/lawyer review it, and that other
statutory ledgers (e.g. S2d-HKD) may be needed depending on the business's tax regime. Don't
quietly "improve" this ledger's numbers or layout without understanding the regulatory context.

## Development workflow

- `npm run dev` — dev server. `npm run build` — production build (also runs type/lint checks via
  Next's build step). `npm run lint` — ESLint only (`next/core-web-vitals` config in
  `.eslintrc.json`).
- No test suite exists yet. Validate changes by running the dev server and exercising the
  affected flow — most business logic (debt math, RPC calls) is straightforward enough to
  eyeball, but anything touching `create_order`/`process_order_return`/`create_purchase_order`
  should be checked against a real Supabase project, since those are the places stock and totals
  can drift out of sync if the SQL and the client-side item mapping disagree.
- After changing `supabase/schema.sql`, re-run the whole file against your dev Supabase project
  (it's written to be idempotent — `create table if not exists`, `create or replace function`,
  `drop policy if exists` + recreate) rather than hand-writing a migration diff.
- If you add a new "module" (new top-level table/feature), mirror an existing one end-to-end:
  a table + RLS policy in `supabase/schema.sql`, a `lib/data/<module>.js` CRUD file, a
  `components/<module>/<Module>Page.jsx`, and an `app/(app)/<module>/page.jsx` wrapper. Add it to
  `NAV_ITEMS` in `components/layout/Sidebar.jsx` with the correct `roles` array.

## Deploying

Not yet deployed. To ship it: push to GitHub, import the repo in Vercel, set the three
`NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY` env
vars in the Vercel project settings (same values as `.env.local`), deploy. No other
infrastructure is needed — Supabase is already fully managed.

## Non-goals / do not do without asking

- Don't add Realtime multi-device sync, Excel/PDF report export beyond the S1a-HKD ledger,
  loyalty points, or end-of-day cash reconciliation — these were explicitly deferred in the
  original migration plan (`legacy/BAN-GIAO-CLAUDE-CODE.md` §5) and haven't been requested since.
- Don't treat the S1a-HKD ledger's numbers as authoritative for actual tax filing (see compliance
  note above).
- Don't add a second styling system (Tailwind, CSS modules, styled-components) alongside the
  existing inline-style convention without discussing it first — it would make the codebase
  inconsistent module-by-module.
- Don't modify anything under `legacy/` as if it were live code — it isn't imported by anything
  and only exists for historical reference.
