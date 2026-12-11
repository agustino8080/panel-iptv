/* sw.js — Service Worker de PelisTino (PWA)
   Cachea el "shell" (páginas + panel-core.js + iconos) para que la app
   abra al instante y funcione sin conexión. NO toca los streams ni los CDN:
   cualquier petición a otro origen se deja pasar tal cual. */
const CACHE = 'pelistino-v4';
const SHELL = [
  './',
  './index.html',
  './general.html',
  './peliculas.html',
  './series.html',
  './ninos.html',
  './adultos.html',
  './panel-core.js',
  './pwa.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) {
        // add individual tolerante a fallos (no rompe la instalación si falta uno)
        return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () {}); }));
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE; })
          .map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Solo gestionamos nuestro propio origen; streams HTTP y CDNs pasan directo.
  if (url.origin !== self.location.origin) return;

  // Navegación: red primero, caché como respaldo (offline).
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(function (res) {
          const copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
          return res;
        })
        .catch(function () {
          return caches.match(req).then(function (m) { return m || caches.match('./index.html'); });
        })
    );
    return;
  }

  // Recursos estáticos: red primero (para recibir los cambios al instante),
  // y caché como respaldo si no hay conexión.
  e.respondWith(
    fetch(req).then(function (res) {
      const copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () {
      return caches.match(req);
    })
  );
});
