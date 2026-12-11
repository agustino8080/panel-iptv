# PelisTino · Panel IPTV

![version](https://img.shields.io/badge/version-1.0.0-00f2ff)
![PWA](https://img.shields.io/badge/PWA-instalable-5a0fc8)
![sin backend](https://img.shields.io/badge/backend-ninguno-0a0f14)

Panel web de canales IPTV por categorías, 100% del lado del cliente (**sin backend**).
Reproduce HLS (`.m3u8`), MPEG-TS (`.ts`) y MP4/MKV, permite pegar tus propios embeds,
usar proxy de salida y se puede **instalar como app (PWA)**.

![PelisTino · Panel IPTV](capturas/panel.png)

## Características

- Multipágina: **General (TV en vivo), Películas, Series, Niños y Adultos**.
- Reproductor con **HLS.js** (`.m3u8`), **mpegts.js** (`.ts`) y `<video>` nativo (MP4/MKV).
- Overlay de URL sobre cada reproductor y botón **Copiar** (copian la URL que se reproduce).
- Agregar / editar canales pegando embed o URL (se guardan en `localStorage`).
- **Proxy** opcional (Vercel Edge, corsproxy.io o personalizado) para saltar el bloqueo de
  contenido mixto (streams HTTP abiertos desde una página HTTPS).
- **Panel de adultos** protegido con clave (acceso de 24 h).
- **PWA**: instalable en el móvil, con icono y a pantalla completa.

## Estructura

| Archivo | Descripción |
|---|---|
| `index.html` | Página principal (menú de categorías) |
| `general.html` · `peliculas.html` · `series.html` · `ninos.html` · `adultos.html` | Páginas de categoría |
| `panel-core.js` | Lógica compartida (reproductor, proxy, guardado) |
| `manifest.webmanifest` · `sw.js` · `pwa.js` | PWA (manifiesto, service worker, registro) |
| `icon-192.png` · `icon-512.png` · `icon-maskable-512.png` | Iconos de la app |

Cada página de categoría solo define sus variables al inicio: `window.CAT`,
`window.PAGE_TITLE`, `window.NEED_PIN`, `window.SEED_VER` y `window.SEED`.

## Despliegue en GitHub Pages

1. Sube **todos** los archivos a la **raíz** de un repo público.
2. **Settings → Pages → Branch: `main` / `(root)` → Save**.
3. Queda en `https://TUUSUARIO.github.io/REPOSITORIO/`.

## Instalar como app (PWA)

Abre la URL en el móvil (requiere **HTTPS**) y pulsa **"Instalar app"**; en iOS Safari:
Compartir → *Añadir a pantalla de inicio*.

> **Actualizaciones:** el Service Worker sirve los archivos propios en modo
> *red primero* con bypass de la caché HTTP (`cache:'reload'`), así que al
> publicar cambios en GitHub la app instalada recibe la versión nueva en la
> siguiente apertura (o cada minuto / al volver a primer plano), sin esperar a
> que caduque la caché. Solo si cambias la **lista del shell** sube la versión
> del caché en `sw.js` (`pelistino-v5` → `pelistino-v6`).

## Agregar canales

Desde la web, pega el embed/URL y pulsa **Agregar canal**; o edita `window.SEED` en el HTML
y sube `window.SEED_VER` para forzar la recarga.

## Formatos y proxy

| Extensión | Reproductor |
|---|---|
| `.m3u8` | HLS.js |
| `.ts`, `.m2ts` | mpegts.js |
| `.mp4`, `.webm`, `.m4v`, `.mkv` | `<video>` nativo |

Las URLs **sin extensión** se corrigen a `.m3u8`, **excepto** las de tipo IPTV
(`/live/`, `/movie/`, `/series/` o que terminan en un ID numérico), que se dejan tal cual.

Si abres el panel por **HTTPS** y tus streams son **HTTP**, activa el **Proxy de salida**
(Vercel Edge, corsproxy.io o personalizado con `{url}`) para evitar el bloqueo de contenido
mixto. La elección se guarda en `localStorage`.

## Privacidad y aviso legal

Todo funciona en el navegador (sin servidor); los canales y preferencias se guardan en
`localStorage`. Este proyecto es solo un **reproductor** de uso personal: no aloja ni
distribuye contenido, únicamente reproduce direcciones que tú agregues. Los derechos de los
canales pertenecen a sus propietarios.
