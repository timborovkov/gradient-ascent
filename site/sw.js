// Service worker: precaches the game shell for PWA installability and offline play.
const CACHE = 'gradient-ascent-v1';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './favicon.svg',
  './css/style.css',
  './analytics.js',
  './js/data1.js',
  './js/data2.js',
  './js/kit.js',
  './js/labs.js',
  './js/figs.js',
  './js/world.js',
  './js/game.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
];
const THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.min.js';

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(async cache => {
      await cache.addAll(SHELL);
      try { await cache.add(THREE_URL); } catch {}
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Never intercept analytics.
  if (url.hostname === 'www.googletagmanager.com' || url.hostname === 'www.google-analytics.com') return;

  // Cache-first for versioned CDN library and Google Fonts.
  if (url.origin !== self.location.origin) {
    if (url.href === THREE_URL || url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
      event.respondWith(
        caches.match(request).then(cached => cached || fetch(request).then(res => {
          if (res.ok || res.type === 'opaque') {
            const copy = res.clone();
            caches.open(CACHE).then(cache => cache.put(request, copy));
          }
          return res;
        }))
      );
    }
    return;
  }

  // Network-first with cache fallback for same-origin assets so updates propagate immediately when online.
  event.respondWith(
    fetch(request).then(res => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(cache => cache.put(request, copy));
      }
      return res;
    }).catch(() =>
      caches.match(request).then(cached =>
        cached || (request.mode === 'navigate' ? caches.match('./index.html') : undefined)
      )
    )
  );
});
