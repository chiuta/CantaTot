# CantaTot

<!-- langs -->
**[Română](README.md)** · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [中文](README.zh.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [বাংলা](README.bn.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [اردو](README.ur.md) · [Bahasa Indonesia](README.id.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Nederlands](README.nl.md) · [Ελληνικά](README.el.md) · [Čeština](README.cs.md) · [Svenska](README.sv.md) · [ไทย](README.th.md) · [فارسی](README.fa.md)
<!-- /langs -->

Webová aplikace v rumunštině v jediném souboru HTML, která tě naučí hrát na 90 nástrojů: postupné lekce, virtuální nástroj na obrazovce, tréninkové hry a osobní plán cvičení (úroveň, minuty denně, cíl).

## Použití
Otevři `index.html` v prohlížeči. Bez serveru, bez instalace, bez závislostí. Postup se ukládá lokálně v prohlížeči (`localStorage`). Funguje 100% offline: žádné externí požadavky, žádná telemetrie, písma jsou systémová.

![CantaTot](screenshot-cs.png)

## Bez sledování (FFF kit)
Soubor obsahuje kit „trade-free“ FFF (`vendor/fff-kit-1.8.2.html`): klepnutím na řádek „Verze“ v patičce otevřeš dialog transparentnosti (externí požadavky: 0, oprávnění, velikost, SHA-256). Politika CSP se generuje při sestavení s hashem pro každý inline skript a SHA-256 z `fff-info` lze ověřit proti souboru.

## Struktura
- `index.html` – kompletní aplikace (generovaná).
- `src/` – zdroje: `css/app.css`, `js/core.js` (audio, směrování, osobní plán) a jeden modul na nástroj v `js/instruments/`.
- `vendor/` – kit FFF a šablona service workeru, zahrnuté při sestavení.
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – PWA (instalovatelná, po první návštěvě funguje offline; ikony se znovu vygenerují příkazem `node tools/make-icons.js`).
- `screenshot-cs.png` – náhledový obrázek (Open Graph / Twitter), 1280×800.
- `build-single.py` – znovu sestaví `index.html` ze `src/`, přidá kit, CSP, metadata a hash: `python3 build-single.py`.
- `MODULE_API.md` – kontrakt modulu nástroje; `BRIEF_COMMON.md` – požadavky na obsah.

## Omezení
Všechny zvuky jsou syntetizované (Web Audio), nejde o nahrávky. Mikrofon neexistuje, takže aplikace nedokáže vyhodnotit, co hraješ. Některé obsahy jsou didaktická zjednodušení, v aplikaci takto označená. Nenahrazuje učitele.

## Licence
Apache License 2.0 – viz soubor [LICENSE](LICENSE).
