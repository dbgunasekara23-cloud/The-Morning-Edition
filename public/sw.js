// The Morning Edition — Secure PWA Service Worker (v3)
// Architecture: Private Broad-Sheet Application
// Strict Rule: Zero persistence of authenticated content or API tokens.

const CACHE_NAME = 'tme-static-v3';

// Only safe, public, non-authenticated static shell assets
const STATIC_ASSETS = [
  '/manifest.webmanifest',
  '/manifest.json',
  '/offline.html',
  '/icons/icon-192x192.png?v=3',
  '/icons/icon-512x512.png?v=3',
  '/icons/icon-maskable-512x512.png?v=3',
  '/icons/apple-touch-icon.png?v=3',
  '/favicon.ico',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  // 1. Non-GET requests: Network directly
  if (req.method !== 'GET') {
    return;
  }

  const url = new URL(req.url);

  // 2. Cross-origin requests (Supabase, external news sources, Unsplash, Gemini, etc.):
  // NEVER cache external or Supabase database traffic
  if (url.origin !== self.location.origin) {
    return;
  }

  // 3. Application API endpoints (/api/*): NEVER cache API data or publication endpoints
  if (url.pathname.startsWith('/api/')) {
    return;
  }

  // 4. Navigation requests (HTML documents):
  // ALWAYS fetch fresh from network to preserve authentication, RLS, and owner security.
  // If user is completely offline, fall back to neutral /offline.html.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() => {
        return caches.match('/offline.html');
      })
    );
    return;
  }

  // 5. Static shell assets (/icons/*, /manifest.*, /offline.html):
  // Cache-first with network fallback
  if (
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/manifest.webmanifest' ||
    url.pathname === '/manifest.json' ||
    url.pathname === '/offline.html' ||
    url.pathname === '/favicon.ico'
  ) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
          }
          return res;
        });
      })
    );
    return;
  }

  // 6. Default for all other internal requests: Network only
  return;
});
