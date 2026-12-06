const CACHE_NAME = 'ucc-teacher-v83-clean-payroll-deduct';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './logo.png',
  'https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS).catch(() => {}))
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = req.url || '';
  if (url.includes('script.google.com') || url.includes('script.googleusercontent.com')) return;

  // Stale-While-Revalidate for ALL files including HTML:
  // Opens in 0ms from cache immediately, while updating silently in background (zero waiting, zero mid-session reload!)
  event.respondWith(
    caches.match(req).then(cached => {
      const netFetch = fetch(req, { cache: 'no-store' }).then(res => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
      return cached || netFetch;
    })
  );
});
