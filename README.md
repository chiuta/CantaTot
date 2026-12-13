# CantaTot

Aplicație web în limba română, într-un singur fișier HTML, care te învață să cânți la 90 de instrumente: lecții progresive, instrument virtual pe ecran, jocuri de antrenament și un plan de exersare personalizat (nivel, minute pe zi, scop).

## Folosire
Deschide `index.html` într-un browser. Fără server, fără instalare, fără dependențe. Progresul se salvează local, în browser (`localStorage`). Fonturile se încarcă de la Google Fonts, iar fără rețea apar cele implicite.

## Structură
- `index.html` – aplicația completă (generată).
- `src/` – sursele: `css/app.css`, `js/core.js` (audio, rutare, plan personalizat) și un modul pe instrument în `js/instruments/`.
- `build-single.py` – reconstruiește `index.html` din `src/`: `python3 build-single.py`.
- `MODULE_API.md` – contractul unui modul de instrument; `BRIEF_COMMON.md` – cerințele de conținut.

## Limite
Toate sunetele sunt sintetizate (Web Audio), nu înregistrări. Nu există microfon, deci aplicația nu poate evalua ce cânți. Unele conținuturi sunt simplificări didactice, marcate ca atare în aplicație. Nu înlocuiește un profesor.

## Licență
Apache License 2.0 – vezi fișierul [LICENSE](LICENSE).
