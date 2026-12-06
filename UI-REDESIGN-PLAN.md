# UI Redesign Plan — Expense Tracker frontend

Direction: a restrained, light-first fintech product UI in the register of Linear / Stripe /
Mercury / Ramp — not the warm editorial/serif direction applied in the previous session. This
plan replaces that direction; nothing below is additive to it.

## Phase 0 — Audit findings

**Confirmed bug: the sidebar doesn't "disappear," it was never there.**
`src/app/dashboard/layout.js` is the only layout that renders `UserShell`. In Next.js App Router a
layout only wraps its own route segment and that segment's children. `transactions/`, `accounts/`,
`budgets/`, `recurring/`, `analytics/`, `categories/`, and `settings/` (+ its two children) are all
**siblings** of `dashboard/`, not children of it — so none of them were ever inside `UserShell`.
Confirmed live (logged in, 1440px, every route): `dashboard` → sidebar present (`aside nav a`
count 7); every other route listed above → **0 sidebar links, 0 header**, page content rendered
alone against the bare root layout.

This is also a real auth gap, not just cosmetic: `src/proxy.js`'s `matcher` only covers
`/dashboard/:path*` and `/admin/:path*`. The seven routes above have **no middleware protection
at all** — an unauthenticated visitor loading `/transactions` directly gets served the page shell
(the page's own API calls will fail, but there's no redirect to `/login`).

**Fix:** move `dashboard` and the seven sibling routes into one route group,
`src/app/(app)/`, with a single shared layout (route groups don't change the URL). Update
`proxy.js`'s matcher to cover all of them.

**"Incorrect serif font rendering":** not a loading bug — `Newsreader` loads correctly (confirmed
via computed `font-family` in a real page: `"Newsreader, \"Newsreader Fallback\""`, no FOUT/fallback
failure). It's a design mismatch: `CardTitle` hardcodes `font-heading`, so **every** card title
app-wide — stat labels, budget cards, settings rows — renders in a literary serif, which reads
wrong for a dense data product. Fix: drop the separate serif family entirely; `font-heading`
becomes an alias for the one interface sans, so every existing `font-heading` call site (there are
many) keeps working with zero per-file changes.

**Next.js dev-mode issues found:**
- A recurring console warning on every page using `<Button render={<Link .../>}>`: Base UI's
  `nativeButton` prop defaults `true`, which is wrong once `render` swaps in a non-`<button>`
  element. Fixed at the component level (`Button` now defaults `nativeButton` to `false` whenever
  a custom `render` is supplied, still overridable).
- Turbopack can serve stale compiled CSS after some edits (seen previously this session) — not a
  code bug; noted so a stuck-looking style change is diagnosed as a dev-server cache issue
  (`rm -rf .next` + restart), not chased as a CSS bug.
- No React hydration errors or uncaught exceptions found across all 10 authenticated routes
  (registered a real test user, visited each at 1440px, checked `pageerror`/console — none).

**Before screenshots:** captured for all 10 authenticated routes at 1440px
(`dashboard`, `transactions`, `accounts`, `budgets`, `recurring`, `analytics`, `categories`,
`settings`, `settings/integrations`, `settings/install`) — on request, available in the session's
scratchpad; not committed to the repo.

**Dashboard-specific, matches the brief's Phase 3 complaint:** four identical equal-weight cards
(Total balance / Income / Expenses / Net savings), then a huge empty canvas below — no chart, no
account list, no budget snapshot, despite the data existing (`/analytics/dashboard` already
returns `accounts` with derived balances; `/analytics/by-category` and `/analytics/trends` already
power the existing Analytics page). The dashboard just wasn't using what the API already provides.

## Phase 1 — Design system (new tokens)

Replacing the warm-paper/ink/serif tokens with a light-first neutral-slate + restrained-emerald
system. One font family (Geist, via `next/font/google` — available in this Next version) for
everything, Geist Mono kept for figures.

| Token | Light (default) | Notes |
|---|---|---|
| `--background` | `#F7F8FA` | off-white canvas |
| `--card` / `--popover` | `#FFFFFF` | white surfaces, depth via `--border` not shadow |
| `--foreground` | `#0F172A` | near-black slate, not pure black |
| `--muted-foreground` | `#64748B` | secondary text |
| `--border` / `--input` | `#E2E8F0` | hairline only, no heavy shadows |
| `--primary` | `#047857` (emerald-700) | restrained accent; `#FFFFFF` label passes 4.5:1 |
| `--ring` | `#059669` | focus ring |
| `--positive` (income) | `#047857` | text-safe contrast on white |
| `--negative` (expense) | `#B91C1C` | text-safe contrast on white |
| `--chart-1..5` | emerald, slate, sky, amber, light-slate | restrained, no rainbow |
| `--radius` | `0.5rem` (8px base) | `--radius-md` ≈ 6.4px, `--radius-lg` = 8px |

Dark mode is kept working (same token names, a dark set already exists) but is no longer the
primary target; its accent is re-tinted to the same emerald family for consistency rather than
redesigned from scratch.

`font-heading` → the one sans family (no second typeface). `layout.js` drops `Newsreader` and
`Instrument Sans`, loads `Geist` + `Geist_Mono` only. `viewport.themeColor` and
`manifest.webmanifest` updated to the new background/accent.

## Phase 2 — Shared layout (structural fix + redesign)

- New route group `src/app/(app)/` holding `dashboard/`, `transactions/`, `accounts/`, `budgets/`,
  `recurring/`, `analytics/`, `categories/`, `settings/` (incl. its two children) — moved with
  `git mv` to keep history. One `layout.js` there: the existing auth-guard logic
  (`useCurrentUser` + redirect), now rendering a new `AppShell` instead of `UserShell`.
- `proxy.js` matcher extended to every route above, so the coarse cookie-presence redirect (the
  real enforcement is still the backend's `requireAuth`) actually covers them.
- `AppShell` (replaces `UserShell`): sticky sidebar, ~232px, collapsible (persisted choice,
  collapses to icon rail), active-item state by background + text color (no border-left hack),
  grouped nav (Overview / Money / Settings), compact header bar (page title slot via a small
  context, notification bell, theme toggle, avatar menu), main content independently scrollable
  (`overflow-y-auto` on the content pane, not the whole page). Mobile: bottom bar kept (already
  functional), sidebar becomes a slide-over.
- `AdminShell` is left structurally alone for this pass (out of explicit scope) but inherits the
  new tokens automatically since it only references CSS variables, not literal colors.

## Phase 3 — Dashboard redesign

- Balance hierarchy: Total balance leads (larger, own row), Income/Expenses/Net savings as a
  secondary compact row — not four equal boxes.
- Date-range control (reuses `getDashboardSummary`'s existing `startDate`/`endDate` params — no
  backend change): This month / Last month / Last 30 days / Last 90 days.
- Cash flow: a compact area/bar chart from `/analytics/trends` (already fetched elsewhere in the
  app, same shape reused).
- Spending breakdown: top categories from `/analytics/by-category`, as a ranked list with inline
  bars (not a second pie chart fighting the cash-flow chart for attention).
- Recent transactions: compact table (not the current divided-row list), right-aligned amounts,
  green/red by type.
- Account summaries: from the `accounts` array `getDashboardSummary` already returns.
- Budget snapshot: top 1–2 budgets nearest their limit, from the existing `useBudgets` hook.
- Empty state (no transactions yet): one real action ("Add your first transaction"), no empty
  charts rendered.

## Phases 4–9 (transactions, accounts, budgets/recurring, analytics, settings, UX polish)

Not started — per the brief's own execution order, these wait until the dashboard is approved.
Each will follow the same token set and `AppShell` and will get its own before/after screenshots.

## Verification run each phase

`npm run lint`, `npm run build`, then a real headless-Chrome pass (Playwright, logged in) at
1440/1024/768/390 on every touched route, checking: sidebar present, no console errors, no
horizontal overflow, empty/populated states both look intentional.
