# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

A single individual tracking their own personal finances across multiple accounts (bank, cash, wallet/UPI). The job: log every expense/income fast enough that it actually gets logged, see a true multi-account picture in one place, and set simple budgets without spreadsheet overhead. Confirmed via interview (2026-12-06).

## Product Purpose

An expense tracker that unifies every account a person actually uses (bank, cash, wallet) into one dashboard, with categorized transactions, monthly budgets, recurring-transaction automation, and an Apple Shortcuts/Back Tap integration for near-instant capture on iPhone. Success means a transaction actually gets logged in the moment it happens, instead of being forgotten or batched later.

## Positioning

Multi-account tracking plus Apple Back Tap instant capture — log an expense in a couple of seconds via iPhone Back Tap, across bank/cash/wallet accounts in one place, for ₹0/month. Confirmed via interview (2026-12-06): this mechanism (not the free price alone) is the primary differentiator from a generic expense tracker.

## Operating Context

- Web app (Next.js App Router) with a PWA layer: installable, offline transaction queueing (IndexedDB, synced on reconnect/foreground), service worker caching the app shell only (never authenticated API responses).
- Apple Shortcuts integration: a per-user Bearer integration token (generated in Settings → Integrations) lets an iOS Shortcut call a small integration API (type → category → item → account → create transaction) so Back Tap can trigger logging without opening the app.
- Separate admin panel (`/admin/*`) for user/category/announcement management — internal tool, not customer-facing.
- Currency: INR (₹), India-first defaults (timezone Asia/Kolkata), though the schema supports other currencies per account.

## Capabilities and Constraints

- Confirmed functionality: accounts (cash/bank/credit_card/wallet/savings/other) with derived (not stored) balances; categories with personal + global defaults and category items; transactions (expense/income/transfer) with category/item snapshots so renames never corrupt history; budgets (overall + per-category, monthly); recurring transactions; CSV/PDF export; notifications; admin console.
- Technical constraints (do not change in this engagement): no backend API, database schema, or business-logic changes; Next.js App Router, JS (no TS), Tailwind v4 (CSS-var tokens, no config file), shadcn/ui on Base UI primitives, RTK Query is not used here — data fetching is TanStack Query (`src/features/`) and direct service calls; Motion for React already installed and in use app-wide (`MotionConfig reducedMotion="user"`).
- Auth/session is an HttpOnly cookie; this app never stores or reads a token.
- Undecided / explicitly out of scope for this engagement: no new backend-dependent features that aren't already documented below.

## Brand Commitments

- Name stays "Expense Tracker" — no renaming. A professional wordmark/logo may be designed for it.
- Light theme is the primary theme (dark theme exists and must keep working, per existing `globals.css` tokens, but isn't the design focus of this engagement).
- Emerald green stays the restrained brand accent (existing `--primary: #047857` / `--ring: #059669` family) — refine, don't replace, the hue.
- Visual register: premium fintech (Mercury, Ramp, Linear, Stripe, Monarch Money, Copilot Money as inspiration for interaction/craft quality) but an **original** visual identity — not a copy of any one of them.

## Evidence on Hand

- Pre-launch / personal project — confirmed via interview (2026-12-06). **No real users, testimonials, customer counts, "trusted by" claims, or security/compliance claims exist and none may be invented or implied anywhere, including the landing page.**
- No real financial data, screenshots, or demo videos exist to show. Any transaction feed, chart, or balance shown in marketing contexts must be built from illustrative data and clearly labeled as illustrative (not implied as a real user's data).
- No existing logo/wordmark file — the current landing page uses a plain text wordmark only.

## Product Principles

1. Fast capture beats comprehensive capture — every design decision should protect the "log it in 2 seconds" path (in-app and via Back Tap), not bury it under more fields.
2. One true multi-account picture — never let any view imply a single account is the whole financial picture.
3. Honest about being free and pre-launch — no manufactured urgency, social proof, or security theater; credibility comes from craft and clarity, not claims.
4. Admin is an internal tool, not a product surface — it earns precision and restraint (Operate mode), not marketing energy.
5. Motion serves comprehension and feedback, never decoration for its own sake — especially outside the public landing page.

## Accessibility & Inclusion

No product-specific accessibility requirement was established beyond standard web accessibility (keyboard navigation, focus management, reduced-motion support) already referenced in the existing codebase's `MOTION-DESIGN.md`.
