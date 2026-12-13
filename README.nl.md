# CantaTot

<!-- langs -->
**[Română](README.md)** · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [中文](README.zh.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [বাংলা](README.bn.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [اردو](README.ur.md) · [Bahasa Indonesia](README.id.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Nederlands](README.nl.md) · [Ελληνικά](README.el.md) · [Čeština](README.cs.md) · [Svenska](README.sv.md) · [ไทย](README.th.md) · [فارسی](README.fa.md)
<!-- /langs -->

Webapp in het Roemeens, in één enkel HTML-bestand, waarmee je leert spelen op 90 instrumenten: stapsgewijze lessen, een virtueel instrument op het scherm, oefenspellen en een persoonlijk oefenplan (niveau, minuten per dag, doel).

## Gebruik
Open `index.html` in een browser. Geen server, geen installatie, geen afhankelijkheden. Je voortgang wordt lokaal in de browser opgeslagen (`localStorage`). Werkt 100% offline: geen enkel extern verzoek, geen telemetrie, en de lettertypen zijn die van het systeem.

![CantaTot](screenshot-nl.png)

## Zonder tracking (FFF-kit)
Het bestand bevat de “trade-free” FFF-kit (`vendor/fff-kit-1.8.2.html`): tik op de regel “Versiune” in de voettekst om het transparantiedialoog te openen (externe verzoeken: 0, rechten, grootte, SHA-256). Het CSP-beleid wordt bij de build gegenereerd met een hash voor elk inline script, en de SHA-256 uit `fff-info` kun je controleren aan de hand van het bestand.

## Structuur
- `index.html` – de complete app (gegenereerd).
- `src/` – de bronnen: `css/app.css`, `js/core.js` (audio, routering, persoonlijk plan) en een module per instrument in `js/instruments/`.
- `vendor/` – de FFF-kit en het service-workersjabloon, bij de build opgenomen.
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – PWA (installeerbaar, werkt offline na het eerste bezoek; de pictogrammen worden opnieuw gegenereerd met `node tools/make-icons.js`).
- `screenshot-nl.png` – de voorbeeldafbeelding (Open Graph / Twitter), 1280×800.
- `build-single.py` – bouwt `index.html` opnieuw op uit `src/`, voegt de kit, CSP, metadata en de hash toe: `python3 build-single.py`.
- `MODULE_API.md` – het contract van een instrumentmodule; `BRIEF_COMMON.md` – de eisen aan de inhoud.

## Beperkingen
Alle klanken zijn gesynthetiseerd (Web Audio), geen opnames. Er is geen microfoon, dus de app kan niet beoordelen wat je speelt. Sommige inhoud is een didactische vereenvoudiging, en dat is in de app als zodanig aangegeven. Het vervangt geen leraar.

## Licentie
Apache License 2.0 – zie het bestand [LICENSE](LICENSE).
