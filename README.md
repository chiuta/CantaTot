# CantaTot

<!-- langs -->
**Română** · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [中文](README.zh.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [বাংলা](README.bn.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [اردو](README.ur.md) · [Bahasa Indonesia](README.id.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Nederlands](README.nl.md) · [Ελληνικά](README.el.md) · [Čeština](README.cs.md) · [Svenska](README.sv.md) · [ไทย](README.th.md) · [فارسی](README.fa.md)
<!-- /langs -->

Aplicație web în limba română, într-un singur fișier HTML, care te învață să cânți la 90 de instrumente: lecții progresive, instrument virtual pe ecran, jocuri de antrenament și un plan de exersare personalizat (nivel, minute pe zi, scop).

## Folosire
Deschide `index.html` într-un browser. Fără server, fără instalare, fără dependențe. Progresul se salvează local, în browser (`localStorage`). Funcționează 100% offline: nicio cerere externă, fără telemetrie, fonturile sunt cele ale sistemului.

![CantaTot](screenshot.png)

## Fără urmărire (FFF kit)
Fișierul include kitul „trade-free” FFF (`vendor/fff-kit-1.8.2.html`): apasă pe linia „Versiune” din subsol ca să deschizi dialogul de transparență (cereri externe: 0, permisiuni, dimensiune, SHA-256). Politica CSP e generată la build cu hash pentru fiecare script inline, iar SHA-256 din `fff-info` se poate verifica împotriva fișierului.

## Structură
- `index.html` – aplicația completă (generată).
- `src/` – sursele: `css/app.css`, `js/core.js` (audio, rutare, plan personalizat) și un modul pe instrument în `js/instruments/`.
- `vendor/` – kitul FFF și șablonul service worker-ului, incluse la build.
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – PWA (instalabilă, funcționează offline după prima vizită; pictogramele se regenerează cu `node tools/make-icons.js`).
- `screenshot.png` – imaginea de previzualizare (Open Graph / Twitter), 1280×800.
- `build-single.py` – reconstruiește `index.html` din `src/`, adaugă kitul, CSP, metadate și hash-ul: `python3 build-single.py`.
- `MODULE_API.md` – contractul unui modul de instrument; `BRIEF_COMMON.md` – cerințele de conținut.

## Accesibilitate și tastatură
Legătură „Sari la conținut”, file cu navigare prin săgeți / Home / End (model WAI-ARIA), focusul trece la conținut după fiecare navigare, titlul paginii urmează instrumentul, corzile de pe prima pagină se cântă cu tastele 1–6, mișcare redusă respectată, ținte tactile de 44 px pe ecrane tactile. Textele noi se adaugă în `src/js/i18n-extra.js` (se îmbină peste pachetele de limbă; `School.i18n.extend`).

## Teste
`node tests/logic.test.mjs` (fără dependențe: muzică, plan, magazin, paritate i18n) și `node tests/a11y.test.mjs` (necesită playwright; verifică `index.html` construit). După modificări: `python3 build-single.py`.

## Limite
Toate sunetele sunt sintetizate (Web Audio), nu înregistrări. Nu există microfon, deci aplicația nu poate evalua ce cânți. Unele conținuturi sunt simplificări didactice, marcate ca atare în aplicație. Nu înlocuiește un profesor.

## Licență
Apache License 2.0 – vezi fișierul [LICENSE](LICENSE).
