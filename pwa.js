/* pwa.js — Registra el Service Worker y muestra el botón "Instalar app".
   Se incluye en TODAS las páginas (index + categorías) para que el PWA
   funcione estés donde estés dentro del panel. */
(function () {
  // 1) Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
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
