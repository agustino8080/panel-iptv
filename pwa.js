/* pwa.js — Registra el Service Worker, muestra el botón "Instalar app"
   y AUTO-ACTUALIZA la app cuando publicas cambios.
   Se incluye en TODAS las páginas (index + categorías). */
(function () {
  // ¿La página ya estaba controlada por un worker? Si no, es la 1ª vez.
  var hadController = !!navigator.serviceWorker.controller;
  var refreshing = false;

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
      navigator.serviceWorker.register('./sw.js').then(function (reg) {
        // Busca actualizaciones ahora, cada minuto y al volver a primer plano.
        reg.update().catch(function () {});
        setInterval(function () { reg.update().catch(function () {}); }, 60000);
        document.addEventListener('visibilitychange', function () {
          if (document.visibilityState === 'visible') reg.update().catch(function () {});
        });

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
})();
