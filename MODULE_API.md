# Contract pentru modulele de instrument

Fiecare instrument este UN fișier: `js/instruments/<id>.js`, un IIFE care apelează `School.register(...)`.
Nu modifica `index.html`, `css/app.css` sau `js/core.js`. Nu încărca biblioteci externe. Fără `alert/confirm/prompt`, fără microfon, fără fetch.
Tot textul vizibil este în limba română, cu diacritice. Note în notație românească (Do Re Mi Fa Sol La Si), cu litera internațională alături unde ajută (ex. „La (A)”).

```js
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  S.register({
    id: 'chitara',            // exact id-ul primit
    name: 'Chitară',
    family: 'Coarde',         // exact una din: 'Coarde' | 'Clape' | 'Percuție' | 'Suflători'
    tagline: 'o propoziție scurtă pentru cardul de pe prima pagină',
    intro: '1-2 propoziții sub titlu',
    lessons: [ { id: 'postura', title: '…', level: 1, minutes: 5, html: '<p>…</p>', demo(el) { /* widget interactiv opțional */ } } ],
    tabs: [ { id: 'instrument', label: 'Cântă', render(el) { … } }, … ]   // tabul „Lecții” e adăugat automat de core
  });
})();
```

## Ce oferă core (citește `js/core.js`, e scurt)
- `S.h('div.clasa1.clasa2', {onclick, style:{}, html, 'aria-label'}, ...copii)` – creează elemente.
- `S.music.midi('E2')`, `.freq('A4' | midi)`, `.name(midi)`, `.ro(midi|'C#4')` → „Do♯”.
- `S.audio.pluck(nota|Hz, {when, dur, gain, bright})` – coardă ciupită (Karplus-Strong). Returnează `{stop()}`.
- `S.audio.tone(nota|Hz, {type, partials, when, dur (null = ține până la stop), gain, attack, decay, sustain, release, cutoff, q, vibrato:{rate,depth,delay}, glideFrom, detune})` → `{stop(at), setFreq(hz, glide), setGain(g)}`.
- `S.audio.noise({when, dur, gain, filter, freq, q, attack})` – zgomot filtrat (tobe, suflu).
- `S.audio.ctx()`, `S.audio.out` (nodul la care conectezi grafuri proprii), `S.audio.now()`. Sunetul pornește doar din handler de click/pointer/tastă.
- `S.metronome({bpm, steps, stepsPerBeat, click, onSchedule(step, time), onStep(step), onStop})` → `{start, stop, toggle, running, bpm}`. Programează sunetele în `onSchedule` la `time`; actualizează vizualul în `onStep`.
- `S.ui.metronome({bpm, beats})` → element gata făcut. `S.ui.schedule([{t: bătăi, fn(time)}], bpm)`.
- `S.store.get(key, fallback)` / `.set(key, value)` – prefixează cheile cu id-ul instrumentului (`'chitara.xyz'`).
- `S.onLeave(fn)` – OBLIGATORIU pentru orice timer, requestAnimationFrame, listener pe `window`/`document` sau sunet ținut: core apelează fn la schimbarea tabului/lecției/paginii.

## Stil
Folosește clasele din `css/app.css`: `.stage` (panoul întunecat în care stă instrumentul cântabil – culori fixe, vezi mai jos), `.card`, `.grid`, `.row`, `.col`, `.btn`, `.btn.primary`, `.btn.on` / `aria-pressed`, `.chip`, `.field`, `.note`, `.muted`, `.small`, `.eyebrow`, `.num`, `.scroll-x`, `.prose`, `kbd`, `.good`, `.bad`.
CSS propriu: injectează O SINGURĂ dată un `<style>` din modul, cu toate selectoarele prefixate `.<id>-…` (ex. `.chitara-fret`). Culori numai prin variabilele `--paper --surface --ink --muted --line --brass --brass-soft --spruce --good --bad` (se schimbă automat light/dark). În interiorul `.stage` fundalul e mereu închis (`--stage`, text `--stage-ink`, linii `--stage-line`); acolo poți folosi culori fixe deschise (ex. `#e0a443` alamă, `#d9e2dd`).
Fără emoji ca decor. Fonturi: `var(--font-display)` pentru titluri, `var(--font-body)` restul.

## Cerințe de calitate
- Merge la 380px lățime (touch: pointer events, ținte ≥ 40px) și pe desktop (tastatură unde are sens). Elementele late (grif, claviatură) stau într-un `.scroll-x`; pagina nu derulează orizontal.
- Totul vizibil și util la încărcare: fără ecrane goale.
- Conținut muzical CORECT (acordaj, digitații, poziții, teorie). Verifică de două ori.
- Minimum: 8 lecții progresive reale (de la ținerea instrumentului până la o primă piesă din domeniul public / folclor), multe cu `demo` interactiv; un tab „Cântă” cu instrumentul virtual; un tab de exerciții/joc de antrenament (recunoaștere note, ritm etc.); un tab cu referințe (acorduri/digitații/game) specifice instrumentului.
- Fișierul trebuie să treacă `node --check` și să ruleze fără erori în consolă.

## Testare
`cd /home/user/scoala-muzica && python3 -m http.server <port-ul tău>` apoi Playwright (deja instalat: `require('playwright')`, `chromium.launch()`), deschide `http://localhost:<port>/#<id>`, dă click prin toate taburile și lecțiile, verifică erori de consolă (ignoră 404 pentru fișierele altor instrumente, scrise în paralel de alți agenți) și fă câte un screenshot la 1200px și la 390px pe care să-l privești. Oprește serverul la final (doar procesul tău).

## Plan personalizat (gestionat de core)
Core construiește sesiuni zilnice din `level` și `minutes` ale lecțiilor și alege un tab de exersat după eticheta lui (`label`). Dă etichete clare taburilor („Cântă”, „Antrenament”, „Piese”, „Acorduri” etc.) și valori realiste pentru `level`/`minutes`.
