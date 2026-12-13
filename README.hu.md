# CantaTot

Román nyelvű webalkalmazás egyetlen HTML-fájlban, amely 90 hangszeren tanít játszani: fokozatos leckék, virtuális hangszer a képernyőn, gyakorlójátékok és személyre szabott gyakorlási terv (szint, napi percek, cél).

## Használat
Nyisd meg az `index.html` fájlt egy böngészőben. Szerver, telepítés és függőségek nélkül. A haladás helyben, a böngészőben mentődik (`localStorage`). 100%-ban offline működik: nincs külső kérés, nincs telemetria, a betűtípusok a rendszer betűtípusai.

![CantaTot](screenshot.png)

## Nyomkövetés nélkül (FFF kit)
A fájl tartalmazza az FFF „trade-free” kitet (`vendor/fff-kit-1.8.2.html`): kattints a láblécben a „Verzió” sorra az átláthatósági párbeszédablak megnyitásához (külső kérések: 0, engedélyek, méret, SHA-256). A CSP szabályzat build közben jön létre, minden beágyazott scripthez hash-sel, az `fff-info` SHA-256 értéke pedig ellenőrizhető a fájllal szemben.

## Szerkezet
- `index.html` – a teljes alkalmazás (generált).
- `src/` – a források: `css/app.css`, `js/core.js` (hang, útválasztás, személyre szabott terv) és hangszerenként egy modul a `js/instruments/` mappában.
- `vendor/` – az FFF kit és a service worker sablonja, a build során beépítve.
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – PWA (telepíthető, az első látogatás után offline működik; az ikonok újragenerálhatók a `node tools/make-icons.js` paranccsal).
- `screenshot.png` – az előnézeti kép (Open Graph / Twitter), 1280×800.
- `build-single.py` – újraépíti az `index.html` fájlt az `src/` mappából, hozzáadja a kitet, a CSP-t, a metaadatokat és a hash-t: `python3 build-single.py`.
- `MODULE_API.md` – egy hangszermodul szerződése; `BRIEF_COMMON.md` – a tartalmi követelmények.

## Korlátok
Minden hang szintetizált (Web Audio), nem felvétel. Nincs mikrofon, ezért az alkalmazás nem tudja értékelni, mit játszol. Néhány tartalom didaktikai egyszerűsítés, az alkalmazásban ennek megfelelően jelölve. Nem helyettesíti a tanárt.

## Licenc
Apache License 2.0 – lásd a [LICENSE](LICENSE) fájlt.
