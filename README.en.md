# CantaTot

A web app in Romanian, in a single HTML file, that teaches you to play 90 instruments: progressive lessons, an on-screen virtual instrument, training games and a personalized practice plan (level, minutes per day, goal).

## Usage
Open `index.html` in a browser. No server, no installation, no dependencies. Progress is saved locally in the browser (`localStorage`). It works 100% offline: no external requests, no telemetry, and the fonts are the system's own.

![CantaTot](screenshot.png)

## Tracking-free (FFF kit)
The file includes the "trade-free" FFF kit (`vendor/fff-kit-1.8.2.html`): click the "Version" line in the footer to open the transparency dialog (external requests: 0, permissions, size, SHA-256). The CSP policy is generated at build time with a hash for each inline script, and the SHA-256 in `fff-info` can be checked against the file.

## Structure
- `index.html` – the complete app (generated).
- `src/` – the sources: `css/app.css`, `js/core.js` (audio, routing, personalized plan) and one module per instrument in `js/instruments/`.
- `vendor/` – the FFF kit and the service worker template, included at build time.
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – PWA (installable, works offline after the first visit; icons are regenerated with `node tools/make-icons.js`).
- `screenshot.png` – the preview image (Open Graph / Twitter), 1280×800.
- `build-single.py` – rebuilds `index.html` from `src/`, adding the kit, CSP, metadata and hash: `python3 build-single.py`.
- `MODULE_API.md` – the contract of an instrument module; `BRIEF_COMMON.md` – the content requirements.

## Limits
All sounds are synthesized (Web Audio), not recordings. There is no microphone, so the app cannot judge what you play. Some content is a didactic simplification, marked as such in the app. It does not replace a teacher.

## License
Apache License 2.0 – see the [LICENSE](LICENSE) file.
