// App-shell service worker. Deliberately does NOT cache API responses —
// authenticated financial data is never stored by the SW. Offline writes are
// queued in IndexedDB by the app itself (see src/lib/offlineQueue.js) and
// synced back once online, not handled here.
const CACHE_NAME = 'expense-tracker-shell-v1';
const OFFLINE_URL = '/offline.html';
const PRECACHE_URLS = [OFFLINE_URL, '/manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

function isApiRequest(url) {
  // Never cache or intercept backend API calls — they must always hit the
  // network (or fail loudly) so the app's own offline queue is what handles
  // writes, not a stale cached read.
  return url.pathname.startsWith('/api') || url.origin !== self.location.origin;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (isApiRequest(url)) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match(OFFLINE_URL))
    );
    return;
  }

  // Runtime cache-first for same-origin static assets (Next's hashed
  // /_next/static chunks, icons, fonts) — populated as they're requested,
  // not precached, since their filenames are build-hash-dependent.
  if (url.pathname.startsWith('/_next/static') || url.pathname.startsWith('/icons/')) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
      )
    );
  }
});
