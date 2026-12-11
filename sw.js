/* sw.js — Service Worker de PelisTino (PWA)
   Estrategia: RED PRIMERO CON BYPASS DE LA CACHÉ HTTP (fetch cache:'reload')
   para todo lo propio (páginas, panel-core.js, manifest...). Así, al publicar
   cambios en GitHub se reciben SIEMPRE al instante en cualquier plataforma
   (Android/Chrome, iOS/Safari, escritorio), sin esperar a que caduque la caché.
   La caché local solo se usa como respaldo cuando NO hay conexión.

   Los streams y los CDN de terceros (hls.js / mpegts.js) NO se tocan: pasan
   directos. El propio sw.js tampoco se cachea. */
const CACHE = 'pelistino-v5'; // súbela (v6, v7...) si cambias la estructura del shell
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

  // Nunca interceptamos el propio service worker (debe llegar siempre de la red).
  if (url.pathname.endsWith('/sw.js')) return;

  // RED PRIMERO con bypass de la caché HTTP: `cache:'reload'` ignora la caché
  // del navegador, así el móvil recibe la última versión en cuanto la publicas.
  e.respondWith(
    fetch(req, { cache: 'reload' })
      .then(function (res) {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
        }
        return res;
      })
      .catch(function () {
        // Sin conexión: tiramos de la copia guardada (o del index para navegación).
        return caches.match(req).then(function (m) {
          if (m) return m;
          if (req.mode === 'navigate') return caches.match('./index.html');
        });
      })
  );
});
