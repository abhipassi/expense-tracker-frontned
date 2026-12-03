# Frontend Progress

## Phase 1 — Project foundation: Completed (local implementation, not committed, not pushed, not deployed)

- Next.js App Router scaffold (JS, Tailwind v4, shadcn/ui initialized with `button`, `input`, `label`, `card`, `separator`, `avatar`, `dropdown-menu`, `sonner`, `skeleton`).
- Centralized Axios instance (`src/lib/axios.js`) with cookie-based auth and double-submit CSRF header injection on mutating requests.
- TanStack Query provider + `useAuth` hooks (`useCurrentUser`, `useLogin`, `useRegister`, `useLogout`, `useForgotPassword`, `useResetPassword`).
- Auth screens: login, register, forgot-password, reset-password — React Hook Form + Zod validation, toasts on success, server error display.
- `src/proxy.js` (Next 16's route-middleware convention) does a coarse cookie-presence redirect for `/dashboard/*`, `/admin/*`, `/login`, `/register`.
- `UserShell` (sidebar desktop / bottom nav mobile) and `AdminShell` (sticky sidebar, independently scrollable content) layouts, each with a client-side `useCurrentUser()` guard — real enforcement is the backend's `requireAuth`/`requireAdmin`.
- Placeholder dashboard and admin overview pages.
- Public landing page.

## Manually tested (this session)
- `npm run lint` and `npm run build` both pass.
- With backend running: registered a user via the API, confirmed `/dashboard` loads with the session cookie, `/login` redirects to `/dashboard` when already authenticated, and `/dashboard` redirects to `/login?next=/dashboard` with no cookie.
- Not yet tested in an actual browser (only via curl simulating cookies) — recommend a manual click-through before Phase 2 to confirm the admin-redirect-on-non-admin client guard, toasts, and form validation render correctly.

## Known limitations
- `/admin` is reachable by any authenticated (non-admin) user at the HTTP level until client JS runs and redirects them — there is no real data to protect yet, but this must not be mistaken for backend enforcement once admin APIs exist.
- No automated tests yet.

## Phase 2 — Core financial functionality: Completed
- Accounts page: list with derived balances, create/edit/archive.
- Categories page: global + personal, hide/reorder (`UserCategoryPreference`), create/edit/archive personal categories.
- `QuickTransactionDialog`: type → amount → category → item → account entry order per spec, category-item picker merges global/personal/recently-used, "save for future" vs one-off custom item.
- Transactions page: filterable/paginated list, duplicate action, delete action.
- Budgets page: CRUD, utilization bar per budget.
- Recurring page: CRUD, pause/resume/cancel.

## Phase 3 — Apple Shortcuts integration (frontend half): Completed
- `settings/integrations` page: generate a token (raw value shown once, never shown again), list existing tokens (name/last-used/expiry, never the token itself), revoke.
- `docs/` includes the Shortcuts recipe for chaining the integration endpoints (verify → categories → items → accounts → create transaction) with an idempotency key per Shortcut run. Not yet run end-to-end on a physical iPhone — not claimed as verified until that happens.

## Phase 4 — Dashboard, budgets and analytics: Completed
- Dashboard: summary cards, recent transactions, budget utilization snapshot.
- Analytics page: trends chart, by-category/by-item/by-account breakdowns, month-over-month comparison — one API call per widget, backed by the backend's single-aggregation endpoints.

## Phase 5 — Admin panel (frontend): Completed
- `admin/` routes behind `AdminShell` + client-side `useCurrentUser()` role guard (real enforcement is the backend's `requireAdmin`): dashboard (aggregate counts only), users (suspend/activate), categories (global category/item management), announcements (create/publish/unpublish), settings (maintenance mode, registration toggle, etc.), audit logs (read-only).

## Phase 6 — Advanced functionality: Completed
- Recurring transactions UI (see Phase 2).
- Notification bell (`UserShell`): unread-count badge, dropdown list, mark-as-read on click, 60s poll via `useNotifications`.
- CSV/PDF export from the Transactions page (export dropdown, scoped to the current filter).

## Phase 7 — PWA & offline support: Completed
- `manifest.webmanifest` + icon set (512/192/maskable/apple-touch/favicons, generated from one source SVG via macOS `qlmanage`/`sips`, no extra dependencies).
- Service worker (`public/sw.js`): app-shell caching only — network-first-with-offline-fallback for navigation, cache-first for static assets, explicit pass-through (never cached) for `/api` and cross-origin requests.
- Offline transaction queue: `src/lib/offlineQueue.js` (IndexedDB, namespaced by `userId`, cleared on logout) + `src/hooks/useOfflineSync.js` (syncs on mount, `online`, and `visibilitychange`, plus a manual "sync now" button — deliberately not Background Sync, per the spec's note that it's unreliable on iOS). `QuickTransactionDialog` falls back to queuing when `axios`'s interceptor flags a request as a network error rather than a server error.
- `settings/install` page: platform-aware install instructions (Android/desktop `beforeinstallprompt`, iOS manual "Add to Home Screen" — no programmatic prompt exists on iOS Safari) + pending-sync status/manual sync button.

## Phase 8 — UI polish: Completed
- Dark mode (`next-themes`, `ThemeProvider` + `ThemeToggle`, hydration-safe `mounted` guard).
- Page-transition fade (`motion/react`, `AnimatePresence` keyed by pathname) with `MotionConfig reducedMotion="user"` plus a CSS `prefers-reduced-motion` override for the non-Motion (shadcn/tw-animate-css) animations.
- Icon-only buttons given `aria-label`s across 13 files for screen-reader/accessibility coverage.

## Phase 9 — Security audit: Completed
See the backend's `docs/SECURITY.md` for the substantive findings (ReDoS, IDOR, maintenance-mode lockout, export validation, backend lint config) — all backend-side fixes. On the frontend side: confirmed the axios instance never stores a token itself (session is an HttpOnly cookie, per this repo's own `CLAUDE.md` rule) and that the offline queue is cleared on logout so one user's queued transactions can never leak into another user's session on a shared device.

## Phase 10 — Deployment preparation: Completed (docs only — nothing deployed)
See `docs/DEPLOYMENT.md`: env var table, hosting guidance, PWA-specific production checks (HTTPS required for service worker + install prompt), 11-item smoke-test checklist. Per the original instructions, no hosting account, domain, or paid resource was created, and nothing was deployed anywhere.

## Session: Export dropdown silently did nothing (Base UI `Menu.Item` has no `onSelect`)
Added an Export dropdown (CSV/PDF) to the Transactions page to surface a backend feature that had no frontend UI yet. Clicking either item closed the menu but never fired a request — confirmed via Playwright with both `response` and `request` listeners that **no HTTP request was ever dispatched**. Root-caused by reading Base UI's actual source (`node_modules/@base-ui/react/menu/item/useMenuItem.js` and `MenuItem.d.ts`): unlike Radix, Base UI's `Menu.Item` only recognizes an `onClick` prop — there is no `onSelect` concept at all, and since the component renders a plain `<div>`, passing `onSelect` is just inert (React's native `select` DOM event never fires from a click). This was a latent bug in 4 places, including the pre-existing "Log out" menu item in `UserShell`, which had never actually been verified at the handler level despite earlier session notes describing it as a working reference pattern.

Fixed at the wrapper level (`src/components/ui/dropdown-menu.jsx`'s `DropdownMenuItem`) rather than at each call site: it now accepts `onSelect` and forwards it as `onClick` to `MenuPrimitive.Item` (falling back to an explicit `onClick` if both are given), so existing and future `onSelect={...}` usages work without every caller needing to know Base UI's actual prop name. Re-verified via Playwright end to end: CSV export, PDF export, and logout (via the avatar dropdown) all now work, with zero console/page errors.

## Pending (future phases)
None outstanding from the original Phase 0 plan — Phases 1-10 are functionally complete locally. Remaining open items are the ones already called out above: Apple Shortcuts has not been run on a real iPhone, and no automated test suite exists (manual/Playwright verification only, consistent with the backend's own documented limitation).

## Session: real-browser bug hunt (Base UI, not Radix)

This shadcn/ui install is built on `@base-ui/react`, not Radix. `npm run build` and `npm run lint` passing is not enough to catch this — only an actual rendered page does. Found and fixed via a headless Playwright run (system Chrome) against the real dev server, covering register → create account → quick-add transaction → transactions list → analytics → budgets → recurring → settings/integrations:

- **Nested invalid `<button>` + hydration failures on `/dashboard`, `/accounts`, `/transactions`, `/settings/integrations`, admin pages, and `UserShell`.** Root cause: the Radix `asChild` pattern (wrap a child element, it becomes the rendered node) doesn't exist on Base UI primitives — doing it anyway left a literal `asChild` attribute in the DOM and a `<button>` nested inside the primitive's own `<button>`. Fixed every occurrence (11 files) by switching to Base UI's real pattern: `<Trigger render={<Button .../>}>children</Trigger>`, where the trigger's own children become the rendered element's children.
- **422 on transaction creation.** `QuickTransactionDialog` was sending `itemId: ""` / `categoryId: ""` / `toAccountId: ""` for fields the user left unset; the backend's Zod schemas use `.min(1).optional()`, which accepts "absent" but rejects an empty string. Fixed at the submit call sites (`QuickTransactionDialog`, budgets page) to send `undefined` instead of `''` for unset optional fields, so they're dropped by `JSON.stringify` rather than sent empty.
- **"Base UI: Select changing from uncontrolled to controlled."** Several `useForm()` calls left Select-bound fields (`categoryId`, `accountId`, `itemId`, `toAccountId`) out of `defaultValues`, so they started `undefined` and flipped to a string once chosen. Fixed by defaulting them to `''` in `defaultValues` (and in the post-submit `reset()` calls) so they're controlled from the first render — combined with the 422 fix above, since `''` now has to be stripped before the request goes out, not before.
- **"Could not validate that a segment has instant navigation"** on `/dashboard`. This app's protected pages are 100% client-rendered, auth-gated data with no static shell to speak of, so Next's Cache Components / Partial Prerendering (`cacheComponents`/`partialPrefetching` in `next.config.mjs`) had nothing to offer here and only produced this dev-mode noise. Removed both flags. That also removed the original constraint that forced `new Date()`/`currentMonth()` in `analytics/page.js` and `budgets/page.js` to be computed in a post-mount `useEffect` instead of directly — simplified both back to a lazy `useState(fn)` initializer, which also happened to fix a real `npm run lint` error (`react-hooks/set-state-in-effect`) those effects were tripping.

After all of the above: `npm run build` and `npm run lint` are clean (0 errors; only a few pre-existing, harmless React Compiler "incompatible library" warnings about `react-hook-form`'s `watch()`), and the full Playwright flow reports zero console/page errors.
