/* Service Worker: speichert die komplette App auf dem Gerät → funktioniert offline.
   Strategie: sofort aus dem Speicher antworten, im Hintergrund neue Version holen (stale-while-revalidate).
   Nach jeder Änderung an der App: VERSION hochzählen. */
const VERSION = 'kilern-v1';
const ASSETS = ['./', 'index.html', 'app.css', 'art.js', 'data.js', 'games.js', 'rechnen.js', 'app.js', 'manifest.webmanifest',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const isShell = req.mode === 'navigate' && (url.pathname.endsWith('/') || url.pathname.endsWith('/index.html'));
  const key = isShell ? 'index.html' : req;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(key, { ignoreSearch: true });
    const net = fetch(req).then(res => {
      if (res.ok && res.type === 'basic') cache.put(key, res.clone());
      return res;
    }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || new Response('Offline – bitte einmal mit Verbindung öffnen.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }));
});
