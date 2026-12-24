/* UkuZoo – Offline-Speicher. Bei jeder Änderung am Spiel VERSION erhöhen. */
const VERSION = 'ukuzoo-0.2.1';
const FILES = ['./', 'index.html', 'style.css', 'audio.js', 'art.js', 'levels.js', 'app.js', 'manifest.webmanifest',
  'fonts/grandstander.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('ukuzoo-') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
/* Erst das Netz (immer aktuell), ohne Netz aus dem Speicher */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); } return r; })
    .catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
