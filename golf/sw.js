const CACHE = 'golfmeter-v13';
const FILES = ['./', 'index.html', 'hulp.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css', 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('golfmeter') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = e.request.url;
  if (e.request.method !== 'GET') return;
  if (/tile|arcgisonline|overpass/.test(url)) return;     // kaarten en baangegevens altijd live
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request.url, {cache:'no-cache'}).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});

// Knoppen in de melding (ook op de Galaxy Watch)
self.addEventListener('notificationclick', e => {
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const mine = list.filter(c => c.url.includes('/golf/'));
    if (e.action) { mine.forEach(c => c.postMessage({ type: 'golfcmd', cmd: e.action })); return; }
    e.notification.close();
    if (mine[0]) return mine[0].focus();
    return self.clients.openWindow('./');
  })());
});
