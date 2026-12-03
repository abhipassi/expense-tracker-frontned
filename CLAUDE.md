# CLAUDE.md — expense-tracker-frontend

## Overview
Next.js (App Router, JS) frontend for the multi-user expense tracker: public landing page, auth, user app, and admin panel (same repo, separate routes/layouts). All business logic and data live in the independent `expense-tracker-backend` repo — this app only renders UI and calls its REST API.

## Stack
Next.js App Router, JavaScript (no TS), Tailwind v4, shadcn/ui, Axios, TanStack Query, React Hook Form + Zod, Lucide icons, Motion (added as needed).

## Coding rules
- JavaScript only, ES Modules, no TypeScript.
- All API calls go through the single Axios instance in `src/lib/axios.js` — don't create ad hoc fetch calls.
- Server state (anything from the API) lives in TanStack Query, not component state or a global store. Don't duplicate server data into other state.
- No Redux — only introduce it if a real cross-cutting client-state need shows up.
- The session is an HttpOnly cookie set by the backend; this app never stores or reads an auth token itself.
- Any route under `/dashboard/*` or `/admin/*` is "protected" two ways: `src/proxy.js` does a coarse pre-check (cookie presence only, for UX), and each layout (`src/app/dashboard/layout.js`, `src/app/admin/layout.js`) does the real client-side check via `useCurrentUser()`. Neither is real security — the backend's `requireAuth`/`requireAdmin` middleware is the actual enforcement. Never assume a role check here is sufficient on its own.

## Commands
```bash
npm run dev
npm run build
npm start
npm run lint
```

## Structure
`src/app` (routes: `(auth)/*`, `dashboard/*`, `admin/*`, landing at `/`), `src/components/{ui,layouts,common}`, `src/hooks`, `src/services` (API calls per resource), `src/providers`, `src/lib`, `src/validations` (Zod schemas for forms), `src/constants`. `src/proxy.js` is this Next.js version's route-middleware convention (renamed from `middleware.js` in Next 16).

## Load-bearing rules
- `npm run build` uses Turbopack with `root` pinned explicitly in `next.config.mjs` — this folder sits under `$HOME`, which is also an unrelated project's root, so root auto-detection must not be left to walk up into that project.
- Any client component calling `useSearchParams()` must be wrapped in `<Suspense>` (Next.js 16 requirement) — see `src/app/(auth)/login/page.js` and `reset-password/page.js` for the pattern.
- `agentRules: false` in `next.config.mjs` disables Next's auto-generated `AGENTS.md` — this project's own `CLAUDE.md` is the one to keep updated.
