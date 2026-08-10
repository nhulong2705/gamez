# CLAUDE.md

This file gives Claude Code (claude.ai/code) the context it needs to work in this repository.

## What this repo is

This repo holds **VPP Minh Kim**, a point-of-sale / shop-management app for a Vietnamese
stationery shop ("Hộ kinh doanh VPP Minh Kim"). Everything currently lives in a single file:

- `vpp-quan-ly-ban-hang.jsx` — the entire application (~2,985 lines), a self-contained React
  component tree exported as `export default function App()`.
- `BAN-GIAO-CLAUDE-CODE.md` — the original Vietnamese handoff document written by Claude
  (claude.ai) describing what needs to change before this becomes a real, deployable product.
  **Read it before doing any structural work** — it is the source of truth for the migration
  plan referenced throughout this file.

There is no `package.json`, build tooling, test suite, or backend in this repo yet. The app is
currently a **Claude.ai "artifact"**, not a standalone deployable project — see the next section.

## The single most important fact about this codebase

`vpp-quan-ly-ban-hang.jsx` was built to run inside the Claude.ai artifact sandbox, which
provides a global `window.storage.get/set(key, isPublic)` API for persistence. **This API only
exists inside Claude.ai — it will not run in any real browser, Next.js app, or other
environment as-is.** All data (`products`, `orders`, `customers`, etc.) is persisted via two
tiny wrapper functions near the top of the file:

```js
async function loadKey(key) { ... await window.storage.get(key, false) ... }
async function saveKey(key, value) { ... await window.storage.set(key, JSON.stringify(value), false) ... }
```

Every "table" is stored as one JSON blob under a single key and loaded wholesale into React
state on mount (see the `useEffect` in `App()`). There is no real backend, no real auth, and no
real database — do not treat any of this as production-secure. See §4 of
`BAN-GIAO-CLAUDE-CODE.md` for the full list of things that must change before real deployment
(real DB, hashed passwords, server-side auth checks, image upload instead of inline base64,
etc.).

## Codebase structure (inside `vpp-quan-ly-ban-hang.jsx`)

The file is organized top-to-bottom in this order — use line numbers as a rough map, they will
drift as the file grows:

1. **Design tokens & constants** (~L1–104): color palette `C`, per-module color map `MOD`,
   Google Fonts import string `FONTS`, base64 logo `LOGO_DATA_URI`, formatters (`fmtVND`,
   `fmtDate`), Vietnamese number-to-words (`numberToVietnameseWords`, used for invoices), `uid()`
   for ID generation.
2. **Domain helper functions** (~L106–276): pure JS, no React dependency — debt/payment math
   (`getOrderPaid`, `getOrderDebt`, `getPaymentInfo`, `getCustomerDebt`), purchase-order debt
   math (`getPOPaid`, `getPODebt`, `getSupplierDebt`), returns/exchange math, bulk-import
   parsing (`parseProductFile`, `mapImportRow`, Excel via `xlsx`), image resizing
   (`resizeImageFile`), and seed data generators (`seedProducts`, `seedCustomers`, `seedOrders`,
   etc.) used only on first run when storage is empty.
3. **Storage wrappers** (~L278–280): `loadKey` / `saveKey` — **the only place that talks to
   `window.storage`**. Any port to a real backend replaces these two functions and the
   `persist*` callbacks that call them (see below), not the component logic.
4. **UI primitives** (~L282–356): `Badge`, `IconBtn`, `Button`, `Field`, `Modal`, `EmptyState`,
   `RulerRule`, plus the shared `inputStyle` object. All other screens build on these.
5. **`App()` shell** (~L361 onward): owns all top-level state (`products`, `customers`,
   `orders`, `suppliers`, `purchaseOrders`, `promotions`, `staff`, `currentUser`, `bizInfo`),
   loads everything from storage on mount (seeding if empty), exposes `persistX` callbacks that
   both `setState` and `saveKey` together, and renders the sidebar nav + the active page based
   on `tab` state and the logged-in user's `role`.
6. **Page/feature components**, one function each, roughly in the order they appear in the nav:
   `LoginScreen`, `Dashboard`, `ProductsPage` (+ `ImportModal`, `ProductForm`), `OrdersPage`
   (+ `InvoiceModal`, `NewOrderForm`, `ReturnModal`), `CustomersPage` (+ `DebtModal`,
   `CustomerForm`), `PurchasingPage` (+ `SupplierForm`, `PurchaseOrderForm`,
   `SupplierDebtModal`), `PromotionsPage` (+ `PromotionForm`), `StorefrontPage` (+
   `CartSummaryPanel`, the self-checkout "online store" view), `ReportsPage` (+
   `LedgerS1aModal` — the statutory revenue ledger, see §"Legal/compliance note" below),
   `StaffPage` (+ `StaffForm`).

There are no external files to navigate to — every component, helper, and style is a top-level
declaration in this one file. When asked to "find X", `Grep` inside `vpp-quan-ly-ban-hang.jsx`
rather than assuming a multi-file project layout.

## Data model

Each top-level state array corresponds to one conceptual "table," currently flattened into one
JSON blob per `window.storage` key:

| State / storage key | Nested arrays inside each record | Notes |
|---|---|---|
| `products` | — | `image` field is inline base64 (see §4 of the handoff doc — must move to object storage before production) |
| `customers` | — | |
| `orders` | `items[]`, `payments[]`, `returns[]` | `status`: `Đang xử lý` \| `Hoàn thành` \| `Đã hủy`; `channel`: `Tại quầy` \| `Website online` |
| `suppliers` | — | |
| `purchaseOrders` | `items[]`, `payments[]` | inbound stock, mirrors `orders` but for purchasing |
| `promotions` | — | `type`: `percent` \| `fixed` |
| `staff` | — | `pin` is a **plaintext 4-digit PIN**, not a real password — see security note below |
| `bizInfo` | — | shop name/address/tax code, used on invoices and the S1a-HKD ledger |

Debt, payment, and returns math is centralized in the pure helper functions listed above —
**always reuse these instead of recomputing totals inline**, and if you port this app to a real
backend, port these functions near-verbatim (they're already framework-agnostic).

## Security & auth — read before touching `LoginScreen` or `StaffPage`

`LoginScreen` authenticates by matching a staff member's name + 4-digit PIN against the
plaintext `staff` array. This is **not real authentication** — it's a role-switcher for a
single shared device (Chủ shop / admin vs. Nhân viên / staff). Do not present it as secure, do
not add features on the assumption that it is secure, and do not store anything sensitive
behind it. Role-based UI hiding (`navItems.filter(...roles.includes(currentUser.role))`) is the
only access control — there is no server, so nothing actually prevents a user from reaching
admin-only data. Real auth (hashed passwords, server-side authorization) is required before any
real deployment; see `BAN-GIAO-CLAUDE-CODE.md` §4.

## Legal/compliance note on `ReportsPage` / `LedgerS1aModal`

The "Sổ doanh thu Mẫu số S1a-HKD" report is formatted to match the layout required by Circular
152/2025/TT-BTC for household businesses, but it is a self-generated convenience export, **not**
tax software approved by Vietnam's tax authority. If a user says they'll use this for actual tax
filing, flag that they should have an accountant/lawyer review it, and that other statutory
ledgers (e.g. S2d-HKD) may be needed depending on the business's tax regime. Don't quietly
"improve" this ledger's numbers or layout without understanding the regulatory context.

## Conventions used throughout the file

- **Language**: all UI copy, comments, and status/enum string values (`"Hoàn thành"`, `"Đã hủy"`,
  `"Tại quầy"`, etc.) are in Vietnamese. Match this when adding features — don't introduce
  English strings into the UI, and match exact existing string values when adding new
  status/enum options since they're compared by string equality throughout.
- **Styling**: plain inline `style={{ ... }}` objects everywhere, no CSS modules, no Tailwind, no
  styled-components. Colors always come from the `C` token object (and per-module colors from
  `MOD`) — don't hardcode new hex values inline.
- **Icons**: `lucide-react`. **Charts**: `recharts`. **Excel import/export**: `xlsx`
  (`SheetJS`). These are the only external UI dependencies the file assumes.
- **Currency/date formatting**: always use `fmtVND` / `fmtDate`, never format inline.
- **IDs**: generated client-side via `uid()` (timestamp + random base36) — there is no
  server-assigned ID scheme yet.
- **State updates**: components never call `setProducts`/`setOrders`/etc. directly except inside
  `App()`. Child pages receive both the current array and a `persist*` callback as props (e.g.
  `ProductsPage({ products, persist, showToast })`) and call `persist(newArray)` to update +
  save in one step. Keep this pattern for new features rather than adding direct storage calls
  in child components.
- **Feedback**: transient UI feedback goes through `showToast(msg, tone)` (tone: `mint` success /
  `coral` error / `gold` warning), not `alert()`/`confirm()`.
- **Numbers formatting for monetary/tabular values**: wrapped in `className="num"` (uses IBM
  Plex Mono, tabular figures) — apply this class to any new money/quantity display.

## Development workflow

There is currently **no build system in this repo** — no `package.json`, no bundler config, no
test runner. To iterate on the JSX locally you'll need to scaffold one; there isn't an existing
convention to preserve. If the user asks you to make the app runnable outside Claude.ai, the
recommended path is already specified in `BAN-GIAO-CLAUDE-CODE.md` §6:

- **Frontend**: Next.js (App Router) + Tailwind CSS, splitting the current monolith into
  `/components` and `/app/(routes)` — but keep JSX structure, colors, and business logic intact
  during the split, don't rewrite behavior while refactoring.
- **Backend/DB**: Supabase (Postgres + Auth + Storage) — replaces `window.storage`,
  `LoginScreen`'s PIN check, and inline base64 images respectively.
- **Hosting**: Vercel.

Do not start this migration unprompted — confirm with the user first, since it's a large,
mostly-mechanical restructuring rather than a small fix, and the single-file version may still
be actively edited as a Claude.ai artifact in parallel.

### When making changes to `vpp-quan-ly-ban-hang.jsx` as-is

- There's no linter or test suite to run — validate changes by reading the affected component
  function carefully and checking prop names/shapes match how the parent calls it (`App()` wires
  every page's props by hand, so a renamed prop breaks silently at runtime, not at compile time).
- Preserve the `persist*` + `showToast` prop-passing convention (see above) for any new page or
  modal.
- If you add a new "table" (new top-level state), follow the existing pattern: add state in
  `App()`, add a seed function following `seedX()` naming, load/save it via `loadKey`/`saveKey`
  in the mount `useEffect`, and add a `persistX` callback — mirror an existing one (e.g.
  `persistPromotions`) rather than inventing a new pattern.
- Because `window.storage` doesn't exist outside Claude.ai artifacts, any change you make here
  can only be verified by the user re-running it inside Claude.ai (or by you completing the
  Next.js/Supabase migration first). Say so explicitly rather than claiming a change "works" if
  you haven't been able to run it.

## Non-goals / do not do without asking

- Don't silently start the Next.js/Supabase migration — it's a big, disruptive change (see
  workflow section above).
- Don't add a "real" auth system, payment processing, or any backend without the user
  explicitly asking — this is currently a single-file prototype and the user may want to keep
  it that way for a while.
- Don't treat the S1a-HKD ledger's numbers as authoritative for actual tax filing (see
  compliance note above).
