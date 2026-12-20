const CACHE = 'fietsteller2-v28';
// stem Ciska (ElevenLabs): alle aanwijzingen vooraf in de cache, zodat ze ook zonder internet werken
const STEM = 'aan berekend best daarna-fl daarna-fr daarna-keer daarna-l daarna-r daarna-sl daarna-sr herber hervat kp-1 kp-10 kp-11 kp-12 kp-13 kp-14 kp-15 kp-16 kp-17 kp-18 kp-19 kp-2 kp-20 kp-21 kp-22 kp-23 kp-24 kp-25 kp-26 kp-27 kp-28 kp-29 kp-3 kp-30 kp-31 kp-32 kp-33 kp-34 kp-35 kp-36 kp-37 kp-38 kp-39 kp-4 kp-40 kp-41 kp-42 kp-43 kp-44 kp-45 kp-46 kp-47 kp-48 kp-49 kp-5 kp-50 kp-51 kp-52 kp-53 kp-54 kp-55 kp-56 kp-57 kp-58 kp-59 kp-6 kp-60 kp-61 kp-62 kp-63 kp-64 kp-65 kp-66 kp-67 kp-68 kp-69 kp-7 kp-70 kp-71 kp-72 kp-73 kp-74 kp-75 kp-76 kp-77 kp-78 kp-79 kp-8 kp-80 kp-81 kp-82 kp-83 kp-84 kp-85 kp-86 kp-87 kp-88 kp-89 kp-9 kp-90 kp-91 kp-92 kp-93 kp-94 kp-95 kp-96 kp-97 kp-98 kp-99 nu-fl nu-fr nu-keer nu-l nu-r nu-sl nu-sr over-100-fl over-100-fr over-100-keer over-100-l over-100-r over-100-sl over-100-sr over-150-fl over-150-fr over-150-keer over-150-l over-150-r over-150-sl over-150-sr over-200-fl over-200-fr over-200-keer over-200-l over-200-r over-200-sl over-200-sr over-50-fl over-50-fr over-50-keer over-50-l over-50-r over-50-sl over-50-sr pauze start stop tussen volg-1 volg-10 volg-11 volg-12 volg-13 volg-14 volg-15 volg-16 volg-17 volg-18 volg-19 volg-2 volg-20 volg-21 volg-22 volg-23 volg-24 volg-25 volg-26 volg-27 volg-28 volg-29 volg-3 volg-30 volg-31 volg-32 volg-33 volg-34 volg-35 volg-36 volg-37 volg-38 volg-39 volg-4 volg-40 volg-41 volg-42 volg-43 volg-44 volg-45 volg-46 volg-47 volg-48 volg-49 volg-5 volg-50 volg-51 volg-52 volg-53 volg-54 volg-55 volg-56 volg-57 volg-58 volg-59 volg-6 volg-60 volg-61 volg-62 volg-63 volg-64 volg-65 volg-66 volg-67 volg-68 volg-69 volg-7 volg-70 volg-71 volg-72 volg-73 volg-74 volg-75 volg-76 volg-77 volg-78 volg-79 volg-8 volg-80 volg-81 volg-82 volg-83 volg-84 volg-85 volg-86 volg-87 volg-88 volg-89 volg-9 volg-90 volg-91 volg-92 volg-93 volg-94 volg-95 volg-96 volg-97 volg-98 volg-99 volgpunt'.split(' ').map(n => '../fiets/stem/' + n + '.mp3');
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', '../fiets/leaflet-rotate.js',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css', 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES).then(() => c.addAll(STEM).catch(() => {}))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('fietsteller2-v') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = e.request.url;
  if (e.request.method !== 'GET') return;
  // kaarttegels, zoeken en routes altijd live ophalen
  if (/tile|nominatim|brouter|overpass|open-meteo/.test(url)) return;
  if (e.request.mode === 'navigate') {   // pagina: eerst online (nieuwste versie), offline uit cache
    e.respondWith(fetch(e.request.url, {cache:'no-cache'}).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
    return;
  }
  if (url.includes('/stem/')) {          // geluidjes: uit de cache, anders ophalen en bewaren
    e.respondWith(caches.match(e.request, {ignoreSearch:true}).then(r => r || fetch(e.request).then(f => { const c = f.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return f; })));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});

// Knoppen Pauze / Doorgaan / Stop in de melding (ook op de Galaxy Watch)
self.addEventListener('notificationclick', e => {
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const mine = list.filter(c => c.url.includes('/fiets2/'));
    if (e.action) { mine.forEach(c => c.postMessage({ type: 'cmd', cmd: e.action })); return; }
    e.notification.close();
    if (mine[0]) return mine[0].focus();
    return self.clients.openWindow('./');
  })());
});
