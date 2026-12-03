# Expense Tracker — Frontend

Next.js (App Router, JS) frontend for the multi-user expense tracker: public landing page, auth, user app, and admin panel.

## Setup

1. `cp .env.example .env.local` and adjust `NEXT_PUBLIC_API_URL` if the backend isn't on the default port.
2. Make sure `expense-tracker-backend` is running (see its own README) — this app has no functionality without it.
3. `npm install && npm run dev`

## Commands

```bash
npm run dev     # http://localhost:3000
npm run build
npm start
npm run lint
```

## Docs

See `docs/PROGRESS.md` for current status.
