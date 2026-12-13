# CantaTot

Aplicación web en español, en un único archivo HTML, que te enseña a tocar 90 instrumentos: lecciones progresivas, instrumento virtual en pantalla, juegos de entrenamiento y un plan de práctica personalizado (nivel, minutos al día, objetivo).

## Uso
Abre `index.html` en un navegador. Sin servidor, sin instalación, sin dependencias. El progreso se guarda localmente, en el navegador (`localStorage`). Funciona 100 % sin conexión: ninguna petición externa, sin telemetría, las fuentes son las del sistema.

![CantaTot](screenshot.png)

## Sin rastreo (FFF kit)
El archivo incluye el kit «trade-free» FFF (`vendor/fff-kit-1.8.2.html`): pulsa la línea «Versión» del pie de página para abrir el diálogo de transparencia (peticiones externas: 0, permisos, tamaño, SHA-256). La política CSP se genera en la compilación con un hash para cada script en línea, y el SHA-256 de `fff-info` se puede verificar contra el archivo.

## Estructura
- `index.html` – la aplicación completa (generada).
- `src/` – las fuentes: `css/app.css`, `js/core.js` (audio, enrutamiento, plan personalizado) y un módulo por instrumento en `js/instruments/`.
- `vendor/` – el kit FFF y la plantilla del service worker, incluidos en la compilación.
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – PWA (instalable, funciona sin conexión tras la primera visita; los iconos se regeneran con `node tools/make-icons.js`).
- `screenshot.png` – la imagen de vista previa (Open Graph / Twitter), 1280×800.
- `build-single.py` – reconstruye `index.html` a partir de `src/`, añade el kit, la CSP, los metadatos y el hash: `python3 build-single.py`.
- `MODULE_API.md` – el contrato de un módulo de instrumento; `BRIEF_COMMON.md` – los requisitos de contenido.

## Límites
Todos los sonidos son sintetizados (Web Audio), no grabaciones. No hay micrófono, así que la aplicación no puede evaluar lo que tocas. Algunos contenidos son simplificaciones didácticas, marcadas como tales en la aplicación. No sustituye a un profesor.

## Licencia
Apache License 2.0 – consulta el archivo [LICENSE](LICENSE).
