/* pwa.js — Registra el Service Worker, AUTO-ACTUALIZA la app cuando publicas
   cambios y muestra el botón "Instalar app".
   Se incluye en TODAS las páginas (index + categorías).
   Probado para Android (Chrome/Edge/Samsung), iOS (Safari) y escritorio. */
(function () {
  // ¿La página ya estaba controlada por un worker? Si no, es la 1ª vez.
  var hadController = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
  var refreshing = false;

  function isStandalone() {
    try {
      return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
             window.navigator.standalone === true;
    } catch (e) { return false; }
  }

  function toast(text) {
    var t = document.createElement('div');
    t.textContent = text;
    t.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:100000;' +
      'background:#00f2ff;color:#001316;border-radius:999px;padding:10px 18px;' +
      'font:600 13px system-ui;box-shadow:0 8px 24px rgba(0,0,0,.45)';
    document.body.appendChild(t);
    return t;
  }

  // 1) Service Worker + auto-actualización
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      // updateViaCache:'none' → el propio sw.js se descarga SIEMPRE de la red
      // (evita que un navegador móvil sirva un sw.js cacheado y no detecte la
      // nueva versión). Es la clave para que la app instalada se actualice.
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(function (reg) {
        function check() { reg.update().catch(function () {}); }

        // Busca actualizaciones ahora, cada minuto, al volver a primer plano y al enfocar.
        check();
        setInterval(check, 60000);
        document.addEventListener('visibilitychange', function () {
          if (document.visibilityState === 'visible') check();
        });
        window.addEventListener('focus', check);
        window.addEventListener('online', check);

        // Cuando aparece una versión nueva, avisar.
        reg.addEventListener('updatefound', function () {
          var nuevo = reg.installing;
          if (!nuevo) return;
          nuevo.addEventListener('statechange', function () {
            if (nuevo.state === 'installed' && hadController && !refreshing) {
              toast('Actualizando a la última versión…');
            }
          });
        });
      }).catch(function () {});
    });

    // Cuando el worker nuevo toma el control, recargar (solo en actualizaciones,
    // nunca en la primera instalación para no recargar de más).
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (refreshing) return;
      if (!hadController) { hadController = true; return; }
      refreshing = true;
      location.reload();
    });
  }

  var deferred = null;

  function mkButton() {
    if (document.getElementById('tino-install')) return;
    var b = document.createElement('button');
    b.id = 'tino-install';
    b.type = 'button';
    b.textContent = '⬇ Instalar app';
    b.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:99999;background:#00f2ff;color:#001316;border:0;border-radius:999px;padding:12px 18px;font-weight:700;font-size:14px;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.45)';
    b.onclick = function () {
      if (!deferred) {
        // iOS Safari y algunos navegadores no emiten beforeinstallprompt.
        alert('Para instalar: abre el menú del navegador y elige "Instalar aplicación" o "Añadir a pantalla de inicio".');
        return;
      }
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; b.remove(); });
    };
    document.body.appendChild(b);
  }

  // 2) Botón de instalación (Android/Chrome/Edge)
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    mkButton();
  });

  window.addEventListener('appinstalled', function () {
    deferred = null;
    var b = document.getElementById('tino-install');
    if (b) b.remove();
  });

  // 3) Fallback multiplataforma: iOS Safari / Firefox no emiten beforeinstallprompt,
  // así que mostramos el botón igualmente si la app NO está ya instalada.
  window.addEventListener('load', function () {
    setTimeout(function () {
      if (deferred || isStandalone() || document.getElementById('tino-install')) return;
      mkButton();
    }, 2500);
  });

  // 4) Indicador de versión (para confirmar en el móvil si la app actualizó).
  // Muestra la versión del Service Worker que está EN EJECUCIÓN: se deduce del
  // nombre de la caché activa (p. ej. `pelistino-v5` → v5). Si aún no hay caché,
  // cae al número de versión del sw.js publicado en el servidor.
  function mkVersionBadge(ver) {
    if (document.getElementById('tino-ver')) return;
    var b = document.createElement('div');
    b.id = 'tino-ver';
    b.textContent = 'v' + ver;
    b.title = 'Versión del panel en ejecución (cache pelistino-v' + ver + ')';
    b.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:99998;background:rgba(18,26,34,.9);' +
      'color:#8aa0b2;border:1px solid #22303c;border-radius:999px;padding:3px 9px;' +
      'font:600 11px ui-monospace,Menlo,Consolas,monospace;pointer-events:none';
    document.body.appendChild(b);
  }

  function showVersion() {
    var running = (window.caches && caches.keys)
      ? caches.keys().then(function (ks) {
          var hit = ks.filter(function (k) { return /^pelistino-v\d+$/.test(k); })[0];
          return hit ? hit.replace('pelistino-v', '') : null;
        }).catch(function () { return null; })
      : Promise.resolve(null);

    running.then(function (v) {
      if (v) { mkVersionBadge(v); return; }
      // Sin caché aún: leemos la versión del sw.js publicado.
      fetch('sw.js?cb=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.text() : ''; })
        .then(function (t) {
          var m = /pelistino-v(\d+)/.exec(t || '');
          mkVersionBadge(m ? m[1] : '?');
        })
        .catch(function () {});
    });
  }

  window.addEventListener('load', showVersion);
})();
