# Deployment

Documentation only — nothing described here has been deployed, and no hosting account, domain, or paid resource was created while writing it.

## 1. Environment variables

Both are validated implicitly (the app will misbehave obviously, not silently, if either is wrong — see the smoke tests below).

| Variable | Required | Notes |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | yes | The production backend's full API base URL, e.g. `https://api.example.com/api/v1`. `NEXT_PUBLIC_*` vars are baked into the client bundle at build time — changing this after a build requires a rebuild, not just a restart. |
| `AUTH_COOKIE_NAME` | yes | Must exactly match the backend's `COOKIE_NAME`. Read server-side only, in `src/proxy.js`, for the coarse logged-in-or-not redirect — never exposed to the browser. |

## 2. Hosting

Any host that runs `next build` then `next start` works (Vercel, Netlify, Railway, a plain VM with a process manager — this app makes no Vercel-specific assumptions). Build command: `npm run build`. Start command: `npm start`.

Two things this app specifically needs, regardless of host:
- **HTTPS.** The service worker (`public/sw.js`) registers via `navigator.serviceWorker.register()`, which browsers only honor on `https://` or `localhost` — on a plain `http://` production deploy, offline support and the install prompt silently never activate (the rest of the app still works, just without the PWA features).
- **Same registrable domain as the backend, or a reverse proxy that makes it look that way** — see the backend's `docs/DEPLOYMENT.md` §3 for why; it's the same constraint from the frontend's side, not a separate one.

## 3. PWA-specific production checks

The manifest, icons, and service worker are already committed in `public/` — there's no build step that generates them, so there's nothing extra to configure here beyond serving the app over HTTPS. After deploying:
- Confirm `/manifest.webmanifest` and `/sw.js` both return `200` from the production URL (not a 404 from a misconfigured static-file route on your host).
- Open the deployed URL in Chrome DevTools → Application → Manifest, and confirm it loads with no errors.
- On an actual iPhone, open the deployed URL in Safari (not Chrome — iOS only supports "Add to Home Screen" from Safari) and confirm `/settings/install` shows the "Add to Home Screen" instructions, then actually add it and confirm it opens full-screen, not inside Safari's UI chrome.
- Turn off WiFi/cellular on a device that already has the app open, add a transaction, confirm the "Saved offline — it'll sync once you're back online" toast appears, then reconnect and confirm it syncs (the pending-count badge in the header should drop to zero, and the transaction should appear in the list).

## 4. Production smoke-test checklist

Run after every deploy, against the real deployed URL:

- [ ] `/` (landing page) loads with no console errors.
- [ ] Register a new account, confirm redirect to `/dashboard`.
- [ ] `/dashboard`, `/accounts`, `/transactions`, `/budgets`, `/recurring`, `/analytics`, `/settings` all load with no console errors and no visible layout breakage.
- [ ] Add a transaction via the quick-add dialog; confirm it appears on `/transactions` and the relevant account's balance updates.
- [ ] Toggle dark mode (the moon/sun icon in the header) and confirm every page you check in this list still reads correctly in both themes.
- [ ] The PWA checks in §3 above.
- [ ] Log out, confirm redirect to `/login` and that `/dashboard` redirects back to `/login?next=/dashboard` when visited unauthenticated.
