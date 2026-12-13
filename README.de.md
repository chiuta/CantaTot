# CantaTot

Web-App auf Deutsch in einer einzigen HTML-Datei, die dir beibringt, 90 Instrumente zu spielen: aufbauende Lektionen, virtuelles Instrument auf dem Bildschirm, Trainingsspiele und ein persönlicher Übungsplan (Niveau, Minuten pro Tag, Ziel).

## Verwendung
Öffne `index.html` in einem Browser. Ohne Server, ohne Installation, ohne Abhängigkeiten. Der Fortschritt wird lokal im Browser gespeichert (`localStorage`). Funktioniert zu 100 % offline: keine externen Anfragen, keine Telemetrie, die Schriften sind die des Systems.

![CantaTot](screenshot.png)

## Ohne Tracking (FFF kit)
Die Datei enthält das „trade-free“-Kit FFF (`vendor/fff-kit-1.8.2.html`): Tippe in der Fußzeile auf die Zeile „Version“, um den Transparenzdialog zu öffnen (externe Anfragen: 0, Berechtigungen, Größe, SHA-256). Die CSP-Richtlinie wird beim Build mit einem Hash für jedes Inline-Skript erzeugt, und der SHA-256 aus `fff-info` lässt sich gegen die Datei prüfen.

## Struktur
- `index.html` – die vollständige App (generiert).
- `src/` – die Quellen: `css/app.css`, `js/core.js` (Audio, Routing, persönlicher Plan) und ein Modul pro Instrument in `js/instruments/`.
- `vendor/` – das FFF-Kit und die Vorlage des Service Workers, beim Build eingebunden.
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – PWA (installierbar, funktioniert nach dem ersten Besuch offline; die Icons werden mit `node tools/make-icons.js` neu erzeugt).
- `screenshot.png` – das Vorschaubild (Open Graph / Twitter), 1280×800.
- `build-single.py` – baut `index.html` aus `src/` neu auf, fügt Kit, CSP, Metadaten und Hash hinzu: `python3 build-single.py`.
- `MODULE_API.md` – der Vertrag eines Instrumentenmoduls; `BRIEF_COMMON.md` – die inhaltlichen Anforderungen.

## Grenzen
Alle Klänge sind synthetisiert (Web Audio), keine Aufnahmen. Es gibt kein Mikrofon, daher kann die App nicht bewerten, was du spielst. Manche Inhalte sind didaktische Vereinfachungen und in der App entsprechend gekennzeichnet. Sie ersetzt keine Lehrkraft.

## Lizenz
Apache License 2.0 – siehe Datei [LICENSE](LICENSE).
