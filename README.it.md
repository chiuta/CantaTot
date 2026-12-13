# CantaTot

<!-- langs -->
**[Română](README.md)** · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [中文](README.zh.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [বাংলা](README.bn.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [اردو](README.ur.md) · [Bahasa Indonesia](README.id.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Nederlands](README.nl.md) · [Ελληνικά](README.el.md) · [Čeština](README.cs.md) · [Svenska](README.sv.md) · [ไทย](README.th.md) · [فارسی](README.fa.md)
<!-- /langs -->

Applicazione web in rumeno, in un unico file HTML, che ti insegna a suonare 90 strumenti: lezioni progressive, strumento virtuale sullo schermo, giochi di allenamento e un piano di esercizio personalizzato (livello, minuti al giorno, obiettivo).

## Utilizzo
Apri `index.html` in un browser. Senza server, senza installazione, senza dipendenze. I progressi vengono salvati localmente nel browser (`localStorage`). Funziona al 100% offline: nessuna richiesta esterna, nessuna telemetria, i font sono quelli di sistema.

![CantaTot](screenshot-it.png)

## Senza tracciamento (kit FFF)
Il file include il kit «trade-free» FFF (`vendor/fff-kit-1.8.2.html`): clicca sulla riga «Versione» nel piè di pagina per aprire la finestra di trasparenza (richieste esterne: 0, permessi, dimensione, SHA-256). La policy CSP viene generata in fase di build con un hash per ogni script inline, e lo SHA-256 in `fff-info` può essere verificato rispetto al file.

## Struttura
- `index.html` – l'applicazione completa (generata).
- `src/` – i sorgenti: `css/app.css`, `js/core.js` (audio, routing, piano personalizzato) e un modulo per strumento in `js/instruments/`.
- `vendor/` – il kit FFF e il modello del service worker, inclusi in fase di build.
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – PWA (installabile, funziona offline dopo la prima visita; le icone si rigenerano con `node tools/make-icons.js`).
- `screenshot-it.png` – l'immagine di anteprima (Open Graph / Twitter), 1280×800.
- `build-single.py` – ricostruisce `index.html` da `src/`, aggiungendo il kit, la CSP, i metadati e l'hash: `python3 build-single.py`.
- `MODULE_API.md` – il contratto di un modulo strumento; `BRIEF_COMMON.md` – i requisiti dei contenuti.

## Limiti
Tutti i suoni sono sintetizzati (Web Audio), non registrazioni. Non c'è il microfono, quindi l'app non può valutare ciò che suoni. Alcuni contenuti sono semplificazioni didattiche, segnalate come tali nell'app. Non sostituisce un insegnante.

## Licenza
Apache License 2.0 – vedi il file [LICENSE](LICENSE).
