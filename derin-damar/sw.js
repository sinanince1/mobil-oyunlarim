/* Derin Damar — çevrimdışı önbellek. Oyunu güncellediğinde SURUM'u artır. */
const SURUM = 'derin-damar-v3';
const DOSYALAR = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('derin-damar-') && k !== SURUM).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Önce önbellek (anında açılır), arka planda ağdan tazele (güncellemeler bir sonraki açılışta gelir).
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(caches.open(SURUM).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
