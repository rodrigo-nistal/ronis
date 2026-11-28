// Red primero y caché como respaldo: la app abre sin conexión y nunca sirve una versión vieja si hay red.
const C = 'ronis-v2';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'calc.js', 'ai.js', 'nube.js', 'mascota.js', 'icon.svg', 'manifest.webmanifest', 'version.txt'];

self.addEventListener('install', (e) => e.waitUntil(caches.open(C).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // cache: 'no-cache' revalida con el servidor: sin esto, la caché HTTP de GitHub Pages (~10 min) servía versiones viejas.
  e.respondWith(fetch(new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })).then((r) => {
    const copia = r.clone();
    caches.open(C).then((c) => c.put(e.request, copia));
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
