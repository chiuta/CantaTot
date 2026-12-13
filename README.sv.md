# CantaTot

<!-- langs -->
**[Română](README.md)** · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [中文](README.zh.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [বাংলা](README.bn.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [اردو](README.ur.md) · [Bahasa Indonesia](README.id.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Nederlands](README.nl.md) · [Ελληνικά](README.el.md) · [Čeština](README.cs.md) · [Svenska](README.sv.md) · [ไทย](README.th.md) · [فارسی](README.fa.md)
<!-- /langs -->

Webbapp på rumänska, i en enda HTML-fil, som lär dig spela 90 instrument: stegvisa lektioner, ett virtuellt instrument på skärmen, träningsspel och en personlig övningsplan (nivå, minuter per dag, mål).

## Användning
Öppna `index.html` i en webbläsare. Ingen server, ingen installation, inga beroenden. Framstegen sparas lokalt i webbläsaren (`localStorage`). Fungerar 100 % offline: inga externa anrop, ingen telemetri, typsnitten är systemets egna.

![CantaTot](screenshot-sv.png)

## Utan spårning (FFF kit)
Filen innehåller det ”trade-free” FFF-kitet (`vendor/fff-kit-1.8.2.html`): tryck på raden ”Version” i sidfoten för att öppna transparensdialogen (externa anrop: 0, behörigheter, storlek, SHA-256). CSP-policyn genereras vid bygget med en hash för varje inline-skript, och SHA-256 i `fff-info` kan kontrolleras mot filen.

## Struktur
- `index.html` – hela appen (genererad).
- `src/` – källorna: `css/app.css`, `js/core.js` (ljud, routing, personlig plan) och en modul per instrument i `js/instruments/`.
- `vendor/` – FFF-kitet och mallen för service workern, inkluderade vid bygget.
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – PWA (installerbar, fungerar offline efter första besöket; ikonerna återskapas med `node tools/make-icons.js`).
- `screenshot-sv.png` – förhandsvisningsbilden (Open Graph / Twitter), 1280×800.
- `build-single.py` – bygger om `index.html` från `src/`, lägger till kitet, CSP, metadata och hashen: `python3 build-single.py`.
- `MODULE_API.md` – kontraktet för en instrumentmodul; `BRIEF_COMMON.md` – kraven på innehåll.

## Begränsningar
Alla ljud är syntetiserade (Web Audio), inte inspelningar. Det finns ingen mikrofon, så appen kan inte bedöma vad du spelar. Visst innehåll är didaktiska förenklingar, markerade som sådana i appen. Ersätter inte en lärare.

## Licens
Apache License 2.0 – se filen [LICENSE](LICENSE).
