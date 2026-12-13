/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul Bouzouki (tetrachordo Do–Fa–La–Re = C4 F4 A4 D5, 4 coruri duble). */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const NS = 'http://www.w3.org/2000/svg';
  const K = (k) => 'bouzouki.' + k;

  /* ------------------------------------------------------------------ date */
  // Index 0..3 = corurile 1..4, de la cel mai grav (Do) la cel mai subțire (Re).
  const OPEN = [60, 65, 69, 74];
  const CN = ['Do', 'Fa', 'La', 'Re'];
  const CI = ['C4', 'F4', 'A4', 'D5'];
  const RO_FLAT = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const FLAT_CH = { Cm: 1, Fm: 1, Gm: 1, C7: 1 };
  const noteRo = (midi, flat) => (flat ? RO_FLAT : M.RO)[((midi % 12) + 12) % 12];

  // [simbol, nume, tip, taste pe corurile 1-4 (Do Fa La Re)]; formele sunt verificate pe acordaj (vezi „note”).
  const CHORDS = [
    ['C', 'Do', 'maj', [0, 2, 3, 2]], ['Cm', 'Do minor', 'min', [0, 2, 3, 1]], ['C7', 'Do7', '7', [0, 2, 1, 2]],
    ['F', 'Fa', 'maj', [0, 0, 0, 3]], ['Fm', 'Fa minor', 'min', [0, 3, 3, 3]],
    ['G', 'Sol', 'maj', [2, 2, 2, 0]], ['Gm', 'Sol minor', 'min', [2, 2, 1, 0]], ['G7', 'Sol7', '7', [2, 2, 2, 3]],
    ['D', 'Re', 'maj', [2, 1, 0, 0]], ['Dm', 'Re minor', 'min', [2, 0, 0, 0]], ['D7', 'Re7', '7', [0, 1, 0, 0]],
    ['A', 'La', 'maj', [4, 4, 4, 2]], ['Am', 'La minor', 'min', [0, 4, 0, 2]], ['A7', 'La7', '7', [1, 2, 0, 2]],
    ['E', 'Mi', 'maj', [4, 3, 2, 2]], ['Em', 'Mi minor', 'min', [4, 2, 2, 2]], ['E7', 'Mi7', '7', [4, 3, 2, 0]],
    ['Bm', 'Si minor', 'min', [2, 1, 2, 0]],
  ].map((c) => ({ sym: c[0], ro: c[1], type: c[2], f: c[3], label: c[0] }));
  const CH = {};
  CHORDS.forEach((c) => (CH[c.sym] = c));
  const full = (c) => c.ro + ' (' + c.label + ')';
  const chordNotes = (c) => c.f.map((f, i) => noteRo(OPEN[i] + f, FLAT_CH[c.sym])).join(' · ');
  // degete: tastele distincte, de la cea mai mică, primesc degetele 1, 2, 3, 4 (orientativ)
  function fingers(c) {
    const vals = [...new Set(c.f.filter((x) => x > 0))].sort((a, b) => a - b);
    return c.f.map((x) => (x > 0 ? vals.indexOf(x) + 1 : 0));
  }

  const SCALES = [
    { id: 'ion', name: 'Re major (aprox. Ionian)', iv: [0, 2, 4, 5, 7, 9, 11, 12], note: 'Sunet „major”, ca scara Do major mutată pe Re.' },
    { id: 'mix', name: 'Re Mixolydian', iv: [0, 2, 4, 5, 7, 9, 10, 12], note: 'Ca majorul, dar cu a șaptea coborâtă (Do natural în loc de Do♯).' },
    { id: 'dor', name: 'Re Dorian', iv: [0, 2, 3, 5, 7, 9, 10, 12], note: 'Minor cu a șasea mărită (Si natural).' },
    { id: 'aeo', name: 'Re Aeolian (minor natural)', iv: [0, 2, 3, 5, 7, 8, 10, 12], note: 'Minorul natural.' },
    { id: 'hij', name: 'Hijaz (Hitzaz) pe Re', iv: [0, 1, 4, 5, 7, 8, 10, 12], note: 'Re Mi♭ Fa♯ Sol La Si♭ Do Re: conține pasul mărit Mi♭–Fa♯ (3 semitonuri).' },
  ];

  /* ------------------------------------------------------------------ sunet */
  // Corurile 1–2 au o coardă în octavă superioară, deci sună dublat; corurile 3–4 sunt în unison.
  function pn(ci, fret, when, gain, dur) {
    const m = OPEN[ci] + fret, d = dur || 1.6, g = gain == null ? 0.4 : gain;
    A.pluck(M.freq(m), { when: when, dur: d, bright: 0.9, gain: g });
    if (ci < 2) A.pluck(M.freq(m + 12), { when: when, dur: d, bright: 0.8, gain: g * 0.7 });
    else A.pluck(M.freq(m) * 1.002, { when: when, dur: d, bright: 0.85, gain: g * 0.45 });
  }
  function pnMidi(midi, ci, when, gain, dur) { pn(ci, midi - OPEN[ci], when, gain, dur); }
  function strum(c, dir, when, gain, from) {
    const t = when || A.now(), g = gain == null ? 0.26 : gain;
    const order = dir === 'U' ? [3, 2, 1, 0] : [0, 1, 2, 3];
    order.forEach((ci, j) => { if (from == null || ci >= from) pn(ci, c.f[ci], t + j * 0.014, dir === 'U' ? g * 0.75 : g, 1.3); });
  }
  // tremolo: repetare rapidă a penei, 12–16 Hz; returnează durata
  function tremolo(ci, fret, when, dur, rate, gain) {
    const n = Math.max(2, Math.round(dur * rate)), g = gain == null ? 0.3 : gain;
    for (let i = 0; i < n; i++) pn(ci, fret, when + i / rate, g * (i % 2 ? 0.7 : 0.95) * (1 - 0.25 * (i / n)), 0.5);
    return dur;
  }
  let curMet = null;
  const click = (t, accent) => A.tone(accent ? 1568 : 1046, { when: t, dur: 0.03, type: 'square', gain: 0.1, release: 0.03 });

  /* ------------------------------------------------------------------ stil */
  if (!document.getElementById('bouzouki-style')) {
    document.head.append(h('style', { id: 'bouzouki-style', html: `
.bouzouki-cd { display: block; width: 96px; height: auto; flex: none; }
.bouzouki-cd.big { width: 150px; }
.bouzouki-cd .ln { stroke: currentColor; stroke-width: 1.4; opacity: .75; fill: none; }
.bouzouki-cd .nut { stroke: currentColor; stroke-width: 4; }
.bouzouki-cd .op { stroke: currentColor; stroke-width: 1.5; fill: none; }
.bouzouki-cd .d { fill: var(--ink); }
.bouzouki-cd .t { fill: var(--surface); font: 700 10px var(--font-body); text-anchor: middle; }
.bouzouki-cd .s { fill: currentColor; opacity: .7; font: 600 8.5px var(--font-body); text-anchor: middle; }
.stage .bouzouki-cd .d { fill: #e0a443; }
.stage .bouzouki-cd .t { fill: #14201e; }
.bouzouki-chord { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; }
.bouzouki-chord b { font-family: var(--font-display); font-size: 1.02rem; }
.bouzouki-chords { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; }
.bouzouki-chords .card { align-items: center; text-align: center; padding: 14px 10px; gap: 6px; }
.bouzouki-fb { display: grid; grid-template-columns: 52px repeat(13, minmax(50px, 1fr)); min-width: max-content; width: 100%; user-select: none; -webkit-user-select: none; }
.bouzouki-fb .lab { display: grid; place-items: center; font-weight: 700; font-size: .8rem; color: #9db0aa; text-align: center; line-height: 1.1; }
.bouzouki-fb button { position: relative; height: 46px; border: 0; border-right: 3px solid #b9b3a4; background: #3a2a1d; cursor: pointer; padding: 0; display: grid; place-items: center; touch-action: manipulation; }
.bouzouki-fb button.f0 { background: #1d2b28; border-right: 7px solid #efe7d2; }
.bouzouki-fb button::before, .bouzouki-fb button::after { content: ""; position: absolute; left: 0; right: 0; top: 50%; background: #e8e1cf; opacity: .85; }
.bouzouki-fb button::before { height: 3px; margin-top: -3px; }
.bouzouki-fb button::after { height: 3px; margin-top: 1px; }
.bouzouki-fb button.c1::before, .bouzouki-fb button.c1::after, .bouzouki-fb button.c0::before, .bouzouki-fb button.c0::after { background: #e0a443; }
.bouzouki-fb button span { position: relative; z-index: 1; min-width: 32px; height: 26px; padding: 0 4px; border-radius: 13px; display: grid; place-items: center; font: 700 .74rem var(--font-body); background: #14201e; color: #d9e2dd; border: 1px solid #55675f; }
.bouzouki-fb.hide button span { opacity: 0; }
.bouzouki-fb button.hl span, .bouzouki-fb button.hit span, .bouzouki-fb button.ch span { opacity: 1; background: #e0a443; color: #14201e; border-color: #e0a443; }
.bouzouki-fb button.root span { background: #fff3d6; }
.bouzouki-fb button.hit span { background: #fff3d6; }
.bouzouki-fb button.bad span { opacity: 1; background: #a0392c; color: #fff; border-color: #a0392c; }
.bouzouki-fb button:focus-visible { outline-offset: -3px; }
.bouzouki-fb .fn { height: 26px; display: grid; place-items: center; font-size: .78rem; color: #9db0aa; font-variant-numeric: tabular-nums; }
.bouzouki-fb .fn.mk { color: #e0a443; font-weight: 700; }
.bouzouki-parts { width: 100%; max-width: 760px; height: auto; display: block; }
.bouzouki-parts [data-p] { cursor: pointer; transition: opacity .15s; }
.bouzouki-parts.sel [data-p] { opacity: .35; }
.bouzouki-parts.sel [data-p].on { opacity: 1; filter: drop-shadow(0 0 5px #e0a443); }
.bouzouki-steps { display: grid; gap: 6px; max-width: 560px; }
.bouzouki-steps div { border: 1px solid var(--stage-line); background: #1d2b28; color: var(--stage-ink); border-radius: 8px; min-height: 66px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 6px 0 4px; font-weight: 700; }
.bouzouki-steps div small { color: #9db0aa; font-size: .72rem; font-weight: 600; }
.bouzouki-steps div.gs { border-color: #e0a443; }
.bouzouki-steps div.strong { background: #3a2e17; }
.bouzouki-steps div.on { background: #e0a443; border-color: #e0a443; color: #14201e; }
.bouzouki-steps div.on small { color: #14201e; }
.bouzouki-tab { display: flex; flex-wrap: wrap; row-gap: 16px; color: var(--ink); }
.bouzouki-tm { position: relative; flex: 1 1 150px; max-width: 250px; height: 86px; border-right: 2px solid var(--muted); }
.bouzouki-tm.labs { flex: 0 0 38px; }
.bouzouki-tm > i { position: absolute; left: 0; right: 0; height: 1px; background: var(--muted); opacity: .6; }
.bouzouki-tm > span { position: absolute; transform: translate(-50%, -50%); background: var(--surface); padding: 0 4px; border-radius: 6px; font: 700 .92rem var(--font-body); font-variant-numeric: tabular-nums; line-height: 1.2; }
.bouzouki-tm > span.on { background: var(--brass-soft); box-shadow: 0 0 0 2px var(--brass); }
.bouzouki-tm > em { position: absolute; left: 2px; transform: translateY(-50%); font: 700 .72rem var(--font-body); font-style: normal; color: var(--muted); background: var(--surface); padding-right: 3px; }
.bouzouki-sheet { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
.bouzouki-m { border: 1px solid var(--line); border-radius: 8px; padding: 6px 8px; min-height: 48px; background: var(--surface); font: 800 1rem var(--font-display); color: var(--brass); display: flex; gap: 8px; }
.bouzouki-m.on { background: var(--brass-soft); border-color: var(--brass); }
.bouzouki-big { font: 800 2.4rem/1 var(--font-display); }
.bouzouki-opt { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; max-width: 460px; }
.bouzouki-opt .btn { min-height: 48px; }
@media (max-width: 640px) {
  .bouzouki-sheet { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .bouzouki-chords { grid-template-columns: repeat(auto-fill, minmax(132px, 1fr)); }
  .bouzouki-tm { flex-basis: 140px; }
}
` }));
  }

  /* ------------------------------------------------------------------ unelte UI */
  function svg(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (parent) parent.append(e);
    return e;
  }
  function toggleBtn(label, on, fn) {
    const b = h('button.btn', { type: 'button', 'aria-pressed': String(!!on), onclick: () => { on = !on; b.setAttribute('aria-pressed', String(on)); fn(on); } }, label);
    return b;
  }
  function slider(label, unit, initial, min, max, fn) {
    const lab = h('span.num', initial + ' ' + unit);
    const r = h('input', { type: 'range', min: min, max: max, value: initial, 'aria-label': label, oninput: () => { lab.textContent = r.value + ' ' + unit; fn(+r.value); } });
    return h('label.row', { style: { gap: '8px' } }, h('span.small', label), r, lab);
  }
  function chordSelect(value, fn, list) {
    const sel = h('select.input', { 'aria-label': 'Acord', onchange: () => fn(sel.value) });
    (list || CHORDS).forEach((c) => sel.append(h('option', { value: c.sym, selected: c.sym === value }, full(c))));
    sel.value = value;
    return sel;
  }
  function flash(el, cls, ms) { el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms || 260); }

  /* Diagramă de acord. Corurile, de la stânga: 1-4 = Do Fa La Re. */
  function chordDiagram(c, big) {
    const s = svg('svg', { viewBox: '0 0 96 128', class: 'bouzouki-cd' + (big ? ' big' : ''), role: 'img', 'aria-label': 'Diagrama acordului ' + full(c) + ': taste ' + c.f.join(' ') + ' pe corurile Do, Fa, La, Re' });
    const x = (i) => 18 + i * 20, y0 = 24, fh = 20, nf = 4, fg = fingers(c);
    svg('line', { x1: x(0) - 1, x2: x(3) + 1, y1: y0, y2: y0, class: 'nut' }, s);
    for (let f = 1; f <= nf; f++) svg('line', { x1: x(0), x2: x(3), y1: y0 + f * fh, y2: y0 + f * fh, class: 'ln' }, s);
    for (let i = 0; i < 4; i++) svg('line', { x1: x(i), x2: x(i), y1: y0, y2: y0 + nf * fh, class: 'ln' }, s);
    const seen = {};
    c.f.forEach((f, i) => { if (f > 0) (seen[f] = seen[f] || []).push(i); });
    Object.keys(seen).forEach((f) => {
      const a = seen[f]; if (a.length < 3 && !(a.length === 2 && a[1] - a[0] === 1)) return;
      svg('rect', { x: x(a[0]) - 7.5, y: y0 + (f - 0.5) * fh - 7.5, width: x(a[a.length - 1]) - x(a[0]) + 15, height: 15, rx: 7.5, class: 'd' }, s);
    });
    c.f.forEach((f, i) => {
      if (f === 0) { svg('circle', { cx: x(i), cy: 12, r: 4.5, class: 'op' }, s); return; }
      const cy = y0 + (f - 0.5) * fh;
      svg('circle', { cx: x(i), cy: cy, r: 7.5, class: 'd' }, s);
      svg('text', { x: x(i), y: cy + 3.6, class: 't' }, s).textContent = fg[i];
    });
    CN.forEach((n, i) => { svg('text', { x: x(i), y: 120, class: 's' }, s).textContent = n; });
    return s;
  }
  const chordBlock = (c, big) => h('div.bouzouki-chord', chordDiagram(c, big), h('b', full(c)));

  /* Grif: 4 coruri × tastele 0–12. Rândul de sus = corul 4 (Re), jos = corul 1 (Do). */
  function fretboard(o) {
    o = o || {};
    const fb = h('div.bouzouki-fb' + (o.hide ? '.hide' : ''));
    const cells = [[], [], [], []];
    [3, 2, 1, 0].forEach((ci) => {
      fb.append(h('div.lab', 'Cor ' + (ci + 1), h('br'), CN[ci]));
      for (let f = 0; f <= 12; f++) {
        const b = h('button.c' + ci + (f === 0 ? '.f0' : ''), { type: 'button', 'aria-label': 'Corul ' + (ci + 1) + ' (' + CN[ci] + '), tasta ' + f + ': ' + M.ro(OPEN[ci] + f), onpointerdown: (e) => { e.preventDefault(); if (o.onpick) o.onpick(ci, f, b); } }, h('span', M.ro(OPEN[ci] + f)));
        b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (o.onpick) o.onpick(ci, f, b); } });
        cells[ci][f] = b; fb.append(b);
      }
    });
    fb.append(h('div'));
    for (let f = 0; f <= 12; f++) fb.append(h('div.fn' + ([3, 5, 7, 9, 12].includes(f) ? '.mk' : ''), String(f)));
    fb.cells = cells;
    fb.flash = (ci, f) => flash(cells[ci][f], 'hit', 380);
    fb.clear = () => cells.forEach((r) => r.forEach((b) => b.classList.remove('hl', 'ch', 'root', 'bad')));
    fb.setScale = (pcs, root) => { fb.clear(); cells.forEach((r, ci) => r.forEach((b, f) => { const pc = (OPEN[ci] + f) % 12; if (pcs.includes(pc)) { b.classList.add('hl'); if (pc === root) b.classList.add('root'); } })); };
    fb.setChord = (c) => { fb.clear(); c.f.forEach((f, ci) => cells[ci][f].classList.add('ch')); };
    fb.setHide = (v) => fb.classList.toggle('hide', v);
    return { fb: fb };
  }

  /* ------------------------------------------------------------------ piese: tabulatură + player */
  const courseOf = (m) => (m < 65 ? 0 : m < 69 ? 1 : m < 74 ? 2 : 3);
  function parseMel(str) {
    let pos = 0, idx = 0; const out = [];
    str.trim().split(/\s+/).forEach((tok) => {
      const m = /^([A-G][#b]?\d|-):([\d.]+)$/.exec(tok);
      if (!m) throw new Error('Melodie invalidă: ' + tok);
      const beats = +m[2];
      if (m[1] !== '-') { const midi = M.midi(m[1]), ci = courseOf(midi); out.push({ i: idx++, midi: midi, pos: pos, step: Math.round(pos * 2), beats: beats, ci: ci, fret: midi - OPEN[ci] }); }
      pos += beats;
    });
    return out;
  }
  function tabView(notes, measures) {
    const box = h('div.bouzouki-tab', { role: 'img', 'aria-label': 'Tabulatură pentru bouzouki: patru linii, sus corul 4 (Re), jos corul 1 (Do)' });
    const rowY = (ci) => 16 + (3 - ci) * 18;
    const lines = () => [3, 2, 1, 0].map((ci) => h('i', { style: { top: rowY(ci) + 'px' } }));
    const labs = h('div.bouzouki-tm.labs', lines());
    [3, 2, 1, 0].forEach((ci) => labs.append(h('em', { style: { top: rowY(ci) + 'px' } }, CN[ci])));
    box.append(labs);
    const cells = [], els = [];
    for (let m = 0; m < measures; m++) { const d = h('div.bouzouki-tm', lines()); cells[m] = d; box.append(d); }
    notes.forEach((n) => {
      const m = Math.floor(n.pos / 4); if (!cells[m]) return;
      const sp = h('span', { style: { top: rowY(n.ci) + 'px', left: 10 + ((n.pos - m * 4) / 4) * 88 + '%' }, title: M.ro(n.midi) }, String(n.fret));
      cells[m].append(sp); els[n.i] = sp;
    });
    box.mark = (i) => els.forEach((e, k) => e && e.classList.toggle('on', k === i));
    return box;
  }
  const SONGS = [
    {
      id: 'oda', title: 'Odă bucuriei', meta: 'Ludwig van Beethoven, 1824 (tema din Simfonia a 9-a) · domeniu public · în Do major', bpm: 92,
      note: 'Melodia stă pe corurile 1 și 2. Pe notele lungi poți încerca tremolo (buton). Acorduri simple: Do și Sol7.',
      measures: [['C'], ['G7'], ['C'], ['C', 'G7'], ['C'], ['G7'], ['C'], ['G7', 'C']],
      mel: 'E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 E4:1.5 D4:.5 D4:2 ' +
        'E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 D4:1.5 C4:.5 C4:2',
    },
    {
      id: 'hijaz', title: 'Motiv în Hijaz (original)', meta: 'Motiv ORIGINAL scris pentru acest curs, în dromosul Hijaz pe Re · nu este o melodie tradițională', bpm: 84,
      note: 'Auzi pasul mărit Mi♭–Fa♯ în prima măsură. Acompaniament simplificat cu un singur acord, Re major. Ultima notă (Re) e lungă: încearcă tremolo.',
      measures: [['D'], ['D'], ['D'], ['D']],
      mel: 'D4:1 Eb4:.5 F#4:.5 G4:1 A4:1 Bb4:1 A4:.5 G4:.5 F#4:1 Eb4:1 G4:1 F#4:.5 Eb4:.5 D4:1 C4:1 Eb4:1 D4:3',
    },
  ];
  SONGS.forEach((s) => { s.notes = parseMel(s.mel); });

  function songView(el, song) {
    const st = { chords: true, melody: true, click: false, trem: false };
    const total = song.measures.length * 8, mel = {}; song.notes.forEach((n) => (mel[n.step] = n));
    const cells = song.measures.map((m) => h('div.bouzouki-m', m.map((c) => h('span', CH[c].ro))));
    const sheet = h('div.bouzouki-sheet', cells), tab = tabView(song.notes, song.measures.length);
    let n = 0, vn = 0;
    const met = S.metronome({
      bpm: song.bpm, steps: 1e9, stepsPerBeat: 2, click: false,
      onSchedule(_, t) {
        const s = n++ - 8;
        if (s < 0) { if (s % 2 === 0) click(t, s === -8); return; }
        if (s >= total) return;
        const note = mel[s];
        if (note && st.melody) { if (st.trem && note.beats >= 2) tremolo(note.ci, note.fret, t, note.beats * 60 / met.bpm, 14, 0.3); else pnMidi(note.midi, note.ci, t, 0.5); }
        const m = song.measures[Math.floor(s / 8)], k = s % 8;
        if (st.click && k % 2 === 0) click(t, k === 0);
        if (st.chords && (k === 0 || k === 4)) strum(CH[m.length > 1 && k >= 4 ? m[1] : m[0]], 'D', t, 0.17);
      },
      onStep() {
        const s = vn++ - 8;
        if (s >= total + 4) { met.stop(); return; }
        const note = mel[s]; if (note) tab.mark(note.i);
        cells.forEach((c, i) => c.classList.toggle('on', s >= 0 && s < total && i === Math.floor(s / 8)));
      },
      onStop() { tab.mark(-1); cells.forEach((c) => c.classList.remove('on')); play.textContent = '▶ Redă'; },
    });
    const play = h('button.btn.primary', { type: 'button', onclick: () => { if (!met.running) { n = 0; vn = 0; if (curMet && curMet !== met) curMet.stop(); curMet = met; } play.textContent = met.toggle() ? '■ Oprește' : '▶ Redă'; } }, '▶ Redă');
    el.append(h('div.card',
      h('div', h('h3', song.title), h('p.muted.small', song.meta)),
      h('p.small', song.note),
      h('div.row', { style: { gap: '18px', alignItems: 'flex-start' } }, [...new Set([].concat(...song.measures))].map((c) => chordBlock(CH[c]))),
      h('div.row', play, toggleBtn('Acompaniament', true, (v) => (st.chords = v)), toggleBtn('Melodie', true, (v) => (st.melody = v)),
        toggleBtn('Tremolo pe notele lungi', false, (v) => (st.trem = v)), toggleBtn('Metronom', false, (v) => (st.click = v)),
        slider('Tempo', 'BPM', song.bpm, 50, 140, (v) => (met.bpm = v))),
      h('p.muted.small', 'Redarea începe cu o măsură de numărătoare (4 clicuri). Măsura curentă se luminează în partitura de acorduri.'),
      sheet, h('h4', 'Melodia în tabulatură'), h('p.muted.small', 'Cifrele sunt tastele; linia de sus este corul 4 (Re), cea de jos corul 1 (Do).'), tab));
  }

  /* ------------------------------------------------------------------ widgeturi */
  function playFretboard(el, o) {
    o = o || {};
    const st = { trem: false, rate: 14, names: true };
    const cur = { sym: o.chord || 'G' };
    const board = fretboard({ onpick(ci, f) {
      if (st.trem) tremolo(ci, f, A.now(), 1.3, st.rate, 0.3); else pn(ci, f, A.now(), 0.5);
      board.fb.flash(ci, f);
    } });
    const dir = (d) => { strum(CH[cur.sym], d); board.fb.setChord(CH[cur.sym]); };
    el.append(
      h('div.row', toggleBtn('Tremolo la atingere', false, (v) => (st.trem = v)), slider('Viteză tremolo', 'Hz', 14, 12, 16, (v) => (st.rate = v)),
        toggleBtn('Numele notelor', true, (v) => { st.names = v; board.fb.setHide(!v); })),
      h('div.stage', h('div.scroll-x', board.fb)),
      h('p.muted.small', 'Fiecare atingere sună ca un cor dublu: la corurile 1–2 se aude și octava, la 3–4 două corzi în unison. Tasta 0 = coarda liberă.'),
      h('div.row', chordSelect(cur.sym, (v) => { cur.sym = v; board.fb.setChord(CH[v]); }),
        h('button.btn.primary', { type: 'button', onclick: () => dir('D') }, 'Pană în jos ↓'), h('button.btn', { type: 'button', onclick: () => dir('U') }, 'Pană în sus ↑'),
        h('button.btn', { type: 'button', onclick: () => { const c = CH[cur.sym], t = A.now(); board.fb.setChord(c); [0, 1, 2, 3].forEach((i) => pn(i, c.f[i], t + i * 0.25, 0.45)); } }, 'Arpegiu'),
        h('button.btn', { type: 'button', onclick: () => { const c = CH[cur.sym], t = A.now(); board.fb.setChord(c); [1, 2, 3].forEach((i) => tremolo(i, c.f[i], t, 1.4, st.rate, 0.2)); } }, 'Tremolo pe acord')));
    board.fb.setChord(CH[cur.sym]);
  }

  /* player de ritm pe pași */
  function rhythmWidget(el, kind) {
    const zb = kind === 'zeibekiko';
    const R = zb
      ? { steps: 9, bpm: 112, min: 70, max: 170, unit: 'optimi/min', lab: ['1', '2', '3', '4', '5', '6', '7', '8', '9'], groups: [0, 2, 4, 6], chord: 'Dm', title: '9/8 grupat 2 + 2 + 2 + 3' }
      : { steps: 4, bpm: 96, min: 60, max: 150, unit: 'BPM', lab: ['1', '2', '3', '4'], groups: [0, 1, 2, 3], chord: 'Am', title: '4/4' };
    const st = { chord: R.chord, click: false, bpm: R.bpm };
    const grid = h('div.bouzouki-steps', { style: { gridTemplateColumns: 'repeat(' + R.steps + ', minmax(0, 1fr))' } });
    const cells = [];
    for (let i = 0; i < R.steps; i++) {
      const sub = zb ? (i === 0 ? 'dum' : R.groups.includes(i) ? 'tak' : '·') : (i === 0 ? 'dum' : i === 2 ? 'dum' : 'tak');
      const d = h('div' + (R.groups.includes(i) ? '.gs' : '') + (i === 0 ? '.strong' : ''), h('span', R.lab[i]), h('small', sub)); cells.push(d); grid.append(d);
    }
    const met = S.metronome({
      bpm: R.bpm, steps: R.steps, stepsPerBeat: 1, click: false,
      onSchedule(step, t) {
        const c = CH[st.chord];
        if (st.click && (zb ? R.groups.includes(step) : true)) click(t, step === 0);
        if (zb) {
          if (step === 0) { pn(0, c.f[0], t, 0.55, 1.6); strum(c, 'D', t, 0.22, 1); }
          else if (R.groups.includes(step)) strum(c, 'D', t, 0.12, 1);
        } else if (step === 0 || step === 2) pn(step === 0 ? 0 : 1, c.f[step === 0 ? 0 : 1], t, 0.55, 1.3);
        else strum(c, 'D', t, 0.2, 1);
      },
      onStep(step) { cells.forEach((d, i) => d.classList.toggle('on', i === step)); },
      onStop() { cells.forEach((d) => d.classList.remove('on')); btn.textContent = '▶ Redă ritmul'; },
    });
    const btn = h('button.btn.primary', { type: 'button', onclick: () => { if (!met.running) { if (curMet && curMet !== met) curMet.stop(); curMet = met; } btn.textContent = met.toggle() ? '■ Oprește' : '▶ Redă ritmul'; } }, '▶ Redă ritmul');
    el.append(h('div.card',
      h('div', h('h3', zb ? 'Zeibekiko' : 'Hasapiko'), h('p.muted.small', R.title + (zb ? ' · lent, apăsat' : ' · simplificat: bas – acord – bas – acord'))),
      h('div.stage', grid),
      h('div.row', btn, chordSelect(R.chord, (v) => (st.chord = v), CHORDS.filter((c) => c.type !== '7')), toggleBtn('Metronom', false, (v) => (st.click = v)),
        slider('Tempo', R.unit, R.bpm, R.min, R.max, (v) => (met.bpm = v))),
      h('p.muted.small', zb ? 'Chenarul auriu marchează începutul fiecărui grup (1, 3, 5, 7). „dum” = bas cu accent pe 1; „tak” = acord ușor la începutul grupelor. Aceasta este o versiune de școală, nu tiparul complet al unui bouzouki-ist.'
        : 'Basul cade pe 1 și 3 (corul 1, apoi corul 2), acordul pe 2 și 4. Variantă simplificată; ritmul se cântă adesea mai rapid, în 2/4.')));
  }

  /* ------------------------------------------------------------------ părțile instrumentului */
  const PARTS = {
    cap: ['Capul (căpăcelul)', 'Aici sunt cheile (cuiele) de acordaj: opt, câte două pentru fiecare cor. Se rotesc încet, ascultând nota.'],
    chei: ['Cheile de acordaj', 'Opt chei, câte două pe cor. Ridici nota strângând coarda și o cobori slăbind-o.'],
    sa: ['Șaua de sus', 'Piesa de la capătul griful pe care stau corzile libere; de aici începe tasta 0.'],
    gat: ['Gâtul (griful)', 'Gât lung și subțire, pe care ții mâna stângă. Pe el sunt tastele metalice, fixe.'],
    taste: ['Tastele', 'Barele metalice de pe gât. Apeși coarda între două taste și nota se ridică cu un semiton pe fiecare tastă.'],
    corzi: ['Corzile: 4 coruri duble', 'Opt corzi în patru coruri. În acordajul ales aici, Do–Fa–La–Re: la corurile 1 și 2 a doua coardă e în octavă, la 3 și 4 cele două corzi sunt în unison.'],
    cutia: ['Cutia de rezonanță', 'Caracteristică bouzouki-ului: spatele bombat (rotunjit), ca la lăuta clasică, care dă un sunet plin și metalic.'],
    rozeta: ['Rozeta (orificiul)', 'Deschiderea din fața cutiei: lasă sunetul să iasă.'],
    puntea: ['Puntea', 'Pe ea se sprijină corzile la capătul dinspre cutie; transmite vibrația către fața instrumentului.'],
  };
  function partsSvg(el) {
    const s = svg('svg', { viewBox: '0 0 700 210', class: 'bouzouki-parts', role: 'img', 'aria-label': 'Schema unui bouzouki, văzut din față' });
    const G = (p, extra) => svg('g', Object.assign({ 'data-p': p, tabindex: '0', role: 'button', 'aria-label': PARTS[p][0] }, extra || {}), s);
    const wood = '#8a5a34', dark = '#3a2a1d', brass = '#e0a443';
    const body = G('cutia');
    svg('path', { d: 'M 420 105 C 420 45, 495 12, 565 12 C 655 12, 692 65, 692 105 C 692 145, 655 198, 565 198 C 495 198, 420 165, 420 105 Z', fill: wood, stroke: dark, 'stroke-width': 3 }, body);
    const ro = G('rozeta'); svg('circle', { cx: 535, cy: 105, r: 24, fill: '#1a120b', stroke: brass, 'stroke-width': 3 }, ro);
    const neck = G('gat'); svg('rect', { x: 92, y: 88, width: 338, height: 34, fill: '#5b3d24', stroke: dark, 'stroke-width': 2 }, neck);
    const fr = G('taste');
    for (let n = 1; n <= 15; n++) { const x = 92 + 560 * (1 - Math.pow(2, -n / 12)); svg('line', { x1: x, x2: x, y1: 88, y2: 122, stroke: '#d8d2c2', 'stroke-width': 2 }, fr); }
    const hd = G('cap'); svg('path', { d: 'M 14 70 L 84 82 L 84 128 L 14 140 Z', fill: '#5b3d24', stroke: dark, 'stroke-width': 2 }, hd);
    const pg = G('chei');
    [0, 1, 2, 3].forEach((i) => { svg('circle', { cx: 26 + i * 15, cy: 62, r: 6, fill: brass, stroke: dark }, pg); svg('circle', { cx: 26 + i * 15, cy: 148, r: 6, fill: brass, stroke: dark }, pg); });
    const nut = G('sa'); svg('rect', { x: 86, y: 86, width: 7, height: 38, fill: '#efe7d2', stroke: dark }, nut);
    const br = G('puntea'); svg('rect', { x: 636, y: 84, width: 16, height: 42, rx: 3, fill: '#1a120b', stroke: brass }, br);
    const st = G('corzi');
    for (let i = 0; i < 8; i++) { const y = 92 + i * (30 / 7); svg('line', { x1: 90, x2: 644, y1: y, y2: y, stroke: i < 4 ? '#e0a443' : '#f1ead8', 'stroke-width': i < 4 ? 1.6 : 1.1 }, st); }
    svg('rect', { x: 90, y: 88, width: 556, height: 38, fill: 'transparent' }, st);
    return s;
  }
  function partsDemo(el) {
    const s = partsSvg(), out = h('div.card', h('h4', 'Atinge o piesă'), h('p.muted.small', 'Apasă pe schemă sau pe un buton ca să afli la ce folosește.'));
    const show = (p) => {
      s.classList.add('sel'); s.querySelectorAll('[data-p]').forEach((g) => g.classList.toggle('on', g.dataset.p === p));
      out.replaceChildren(h('h4', PARTS[p][0]), h('p', PARTS[p][1]));
      [...chips.children].forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.p === p)));
      if (p === 'corzi') { const t = A.now(); [0, 1, 2, 3].forEach((i) => pn(i, 0, t + i * 0.3, 0.45)); }
    };
    const chips = h('div.row', Object.keys(PARTS).map((p) => h('button.btn', { type: 'button', 'data-p': p, 'aria-pressed': 'false', onclick: () => show(p) }, PARTS[p][0].split(':')[0].split('(')[0].trim())));
    s.querySelectorAll('[data-p]').forEach((g) => { g.addEventListener('click', () => show(g.dataset.p)); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(g.dataset.p); } }); });
    el.append(h('div.stage', s), chips, out);
  }

  /* ------------------------------------------------------------------ demo-uri lecții */
  function demoPick(el) {
    const N = ['↓', '↑', '↓', '↑', '↓', '↑', '↓', '↑'];
    const cells = N.map((a, i) => h('div' + (i % 2 ? '' : '.strong'), h('span', a), h('small', i % 2 ? 'și' : String(i / 2 + 1))));
    const grid = h('div.bouzouki-steps', { style: { gridTemplateColumns: 'repeat(8, minmax(0, 1fr))' } }, cells);
    let ci = 2;
    const met = S.metronome({ bpm: 80, steps: 8, stepsPerBeat: 2, click: false,
      onSchedule(step, t) { if (step % 2 === 0) click(t, step === 0); pn(ci, 0, t, step % 2 ? 0.25 : 0.5, 0.9); },
      onStep(s) { cells.forEach((c, i) => c.classList.toggle('on', i === s)); },
      onStop() { cells.forEach((c) => c.classList.remove('on')); b.textContent = '▶ Pornește'; } });
    const b = h('button.btn.primary', { type: 'button', onclick: () => { b.textContent = met.toggle() ? '■ Oprește' : '▶ Pornește'; } }, '▶ Pornește');
    const sel = h('select.input', { 'aria-label': 'Corul exersat', onchange: () => (ci = +sel.value) }, CN.map((n, i) => h('option', { value: i, selected: i === 2 }, 'Corul ' + (i + 1) + ' (' + n + ')')));
    el.append(h('div.card', h('h4', 'Alternarea penei pe o coardă liberă'), h('p.muted.small', 'Săgeata în jos cade pe timp (accentuată), cea în sus pe „și” (mai ușoară). Mișcarea vine din încheietură, nu din umăr.'),
      h('div.stage', grid), h('div.row', b, sel, slider('Tempo', 'BPM', 80, 50, 140, (v) => (met.bpm = v)))));
  }
  function demoTuning(el) {
    const info = h('p.small', 'Apasă un cor ca să-l auzi (cele două corzi împreună).');
    const row = h('div.row', CN.map((n, i) => h('button.btn', { type: 'button', style: { minWidth: '88px', minHeight: '56px', flexDirection: 'column' }, onclick: () => { pn(i, 0, A.now(), 0.55, 2); info.textContent = 'Corul ' + (i + 1) + ': ' + n + ' (' + CI[i] + (i < 2 ? ') + octava superioară' : ') + coardă în unison') + '.'; } }, h('b', n), h('small.muted', CI[i]))));
    const rel = [[0, 5, 1, 'Corul 1, tasta 5 = Fa = corul 2 liber'], [1, 4, 2, 'Corul 2, tasta 4 = La = corul 3 liber'], [2, 5, 3, 'Corul 3, tasta 5 = Re = corul 4 liber']];
    el.append(h('div.card', h('h4', 'Corurile libere'), row, info),
      h('div.card', h('h4', 'Verifică acordajul „5 – 4 – 5”'), h('p.muted.small', 'Apasă un buton: auzi nota de pe tastă, apoi corul următor liber. Trebuie să sune identic.'),
        h('div.row', rel.map((r) => h('button.btn', { type: 'button', onclick: () => { const t = A.now(); pn(r[0], r[1], t, 0.5, 1.2); pn(r[2], 0, t + 1.1, 0.5, 1.2); } }, r[3])))));
  }
  function demoCourse1(el) {
    el.append(h('div.card', h('h4', 'Corul 1 (Do), tastele 0–12'), h('p.muted.small', 'Atinge o tastă și ascultă. Tasta 12 repetă Do-ul de la tasta 0, o octavă mai sus.')));
    const info = h('p', { style: { fontWeight: 700 } }, 'Atinge o tastă.');
    const fb = fretboard({ onpick(ci, f) { if (ci === 0) { pn(0, f, A.now(), 0.5); fb.fb.flash(0, f); info.textContent = 'Tasta ' + f + ' pe corul 1 = ' + M.ro(OPEN[0] + f) + ' (' + M.name(OPEN[0] + f) + ')'; } } });
    [1, 2, 3].forEach((ci) => fb.fb.cells[ci].forEach((b) => (b.style.opacity = '.35')));
    el.append(h('div.stage', h('div.scroll-x', fb.fb)), info);
    const seq = [[0, 'Do'], [2, 'Re'], [4, 'Mi'], [5, 'Fa'], [7, 'Sol'], [9, 'La'], [11, 'Si'], [12, 'Do']];
    el.append(h('div.row', h('button.btn.primary', { type: 'button', onclick: () => { const t = A.now(); seq.forEach((x, i) => pn(0, x[0], t + i * 0.5, 0.45, 1)); } }, 'Ascultă scara Do major (corul 1)')));
  }
  function demoTrem(el) {
    const st = { rate: 14, dur: 2, ci: 2, fret: 0 };
    const meter = h('div.bouzouki-big', '14 Hz');
    el.append(h('div.card', h('h4', 'Notă simplă sau tremolo'), h('p.muted.small', 'Tremolo = pana lovește aceeași coardă în sus și în jos, de 12–16 ori pe secundă. Ține nota „lipită”.'),
      h('div.row', meter, slider('Viteză', 'Hz', 14, 12, 16, (v) => { st.rate = v; meter.textContent = v + ' Hz'; }), slider('Durată', 's', 2, 1, 4, (v) => (st.dur = v))),
      h('div.row', h('button.btn', { type: 'button', onclick: () => pn(st.ci, st.fret, A.now(), 0.5, 1.6) }, 'Notă simplă (La)'),
        h('button.btn.primary', { type: 'button', onclick: () => tremolo(st.ci, st.fret, A.now(), st.dur, st.rate, 0.32) }, 'Tremolo (La)'),
        h('button.btn', { type: 'button', onclick: () => { const t = A.now(); pn(2, 0, t, 0.45, 1); pn(2, 0, t + 0.5, 0.45, 1); tremolo(3, 0, t + 1, 1.4, st.rate, 0.32); } }, 'Două note, apoi una cu tremolo'))));
  }
  function demoChords(el, syms) {
    const cur = { sym: syms[0] }, box = h('div.col', { style: { alignItems: 'center' } });
    const show = () => { box.replaceChildren(chordBlock(CH[cur.sym], true), h('p.muted.small', 'Note: ' + chordNotes(CH[cur.sym]))); };
    const row = h('div.row', syms.map((s) => h('button.btn', { type: 'button', 'aria-pressed': String(s === cur.sym), onclick: (e) => { cur.sym = s; [...row.querySelectorAll('button')].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); show(); strum(CH[s], 'D'); } }, full(CH[s]))));
    show();
    el.append(h('div.card', row, box, h('div.row', h('button.btn.primary', { type: 'button', onclick: () => strum(CH[cur.sym], 'D') }, 'Jos ↓'), h('button.btn', { type: 'button', onclick: () => strum(CH[cur.sym], 'U') }, 'Sus ↑'))));
  }
  function demoScale(el) {
    const cur = { s: SCALES[4] }, info = h('p.small', cur.s.note);
    const board = fretboard({ onpick(ci, f) { pn(ci, f, A.now(), 0.5); board.fb.flash(ci, f); } });
    const upd = () => { board.fb.setScale(cur.s.iv.map((i) => (62 + i) % 12), 2); info.textContent = cur.s.name + ' — ' + cur.s.note + ' Intervale (semitonuri): ' + cur.s.iv.slice(1).map((x, i) => x - cur.s.iv[i]).join(' – ') + '.'; };
    const row = h('div.row', SCALES.map((s) => h('button.btn', { type: 'button', 'aria-pressed': String(s === cur.s), onclick: (e) => { cur.s = s; [...row.querySelectorAll('button')].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); upd(); } }, s.name)));
    upd();
    el.append(h('div.card', row, info,
      h('div.row', h('button.btn.primary', { type: 'button', onclick: () => { const t = A.now(), iv = cur.s.iv; iv.forEach((x, i) => { const m = 62 + x, ci = courseOf(m); pnMidi(m, ci, t + i * 0.45, 0.45, 1); }); } }, 'Urcă scara'),
        h('button.btn', { type: 'button', onclick: () => { const t = A.now(), iv = cur.s.iv.slice().reverse(); iv.forEach((x, i) => { const m = 62 + x, ci = courseOf(m); pnMidi(m, ci, t + i * 0.45, 0.45, 1); }); } }, 'Coboară scara'))),
      h('div.stage', board.fb && h('div.scroll-x', board.fb)), h('p.muted.small', 'Pe grif sunt colorate toate pozițiile notelor scării; tonica Re este mai deschisă.'));
  }

  /* ------------------------------------------------------------------ lecții */
  const LESSONS = [
    {
      id: 'instrument', title: 'Bouzouki: instrumentul și părțile lui', level: 1, minutes: 6,
      html: '<p>Bouzouki-ul este o lăută cu gât lung și taste, cu cutia de rezonanță <b>bombată</b>. Se cântă cu o pană (plectru) și este asociat în special cu muzica populară greacă.</p><p>Varianta modernă are <b>opt corzi grupate în patru coruri duble</b> (tetrachordo). Există și bouzouki tradițional cu <b>trei coruri</b> (trihordo), acordat Re–La–Re. În acest curs folosim varianta cu patru coruri, în acordajul <b>Do–Fa–La–Re</b>, ca pe cele patru coarde subțiri ale chitarei (Re–Sol–Si–Mi), ca tipar de intervale. Dacă profesorul tău folosește alt acordaj, schimbă-l: diagramele de aici nu mai sunt valabile.</p><p>Numerotăm corurile de la cel mai grav (Do) la cel mai subțire (Re): <b>cor 1 = Do, cor 2 = Fa, cor 3 = La, cor 4 = Re</b>.</p>',
      demo: partsDemo,
    },
    {
      id: 'tinere', title: 'Ținerea instrumentului și pana', level: 1, minutes: 7,
      html: '<p>Stai pe scaun, cu cutia pe coapsa dreaptă și gâtul ușor ridicat; antebrațul drept se sprijină pe marginea cutiei. Mâna stângă ține gâtul fără să-l strângă, cu degetul mare în spatele lui.</p><p><b>Pana</b> se ține între degetul mare și arătător, cu vârful ieșind puțin. Încheietura este relaxată: mișcarea vine din ea. Lovești <b>în jos</b> pe timp și <b>în sus</b> pe „și”. Începe cu o singură coardă liberă, apoi lovește tot corul (ambele corzi) deodată.</p>',
      demo: demoPick,
    },
    {
      id: 'acordare', title: 'Acordarea: Do–Fa–La–Re', level: 1, minutes: 7,
      html: '<p>Acordajul ales: <b>Do (C4) – Fa (F4) – La (A4) – Re (D5)</b>. Intervalele dintre coruri: cvartă – terță – cvartă (la fel ca la cele patru coarde subțiri ale chitarei: Re–Sol–Si–Mi). La corurile 1 și 2 a doua coardă (subțire) este acordată în <b>octavă</b> mai sus; la 3 și 4 ambele corzi sunt în unison. Notele sunt scrise aici cu o octavă mai sus decât sună de obicei pe instrumentul real (Do3 Fa3 La3 Re4).</p><p>Aceasta este o simplificare practică: există variante (de exemplu trihordo Re–La–Re) și alți profesori preferă altă înălțime absolută. Important este să păstrezi intervalele.</p><p>Verificare: tasta 5 de pe un cor = coarda liberă a corului următor, cu o singură excepție: între corul 2 și 3 este tasta 4. De aceea spunem „5 – 4 – 5”.</p>',
      demo: demoTuning,
    },
    {
      id: 'note', title: 'Notele pe primul cor', level: 1, minutes: 8,
      html: '<p>Fiecare tastă ridică nota cu un semiton. Pe corul 1 (Do): tasta 0 = Do, 2 = Re, 4 = Mi, 5 = Fa, 7 = Sol, 9 = La, 11 = Si, 12 = Do. Notele cu diez/bemol sunt pe tastele dintre ele (1, 3, 6, 8, 10).</p><p>Joacă-te cu scara Do major pe un singur cor: atinge tastele pe rând și spune cu voce tare numele notelor.</p>',
      demo: demoCourse1,
    },
    {
      id: 'tremolo', title: 'Tremolo: semnul sunetului de bouzouki', level: 2, minutes: 8,
      html: '<p>Notele lungi pe bouzouki nu „țin” singure, deoarece corzile ciupite se sting. Soluția este <b>tremolo</b>: pana lovește aceeași coardă rapid, în sus și în jos, aproximativ <b>12–16 ori pe secundă</b>.</p><ul><li>Încheietura rămâne moale, mișcarea este mică.</li><li>Începe lent, ca două lovituri pe timp, apoi accelerează treptat.</li><li>Lovitura trebuie să fie uniformă: nu accentua nici în sus, nici în jos.</li></ul>',
      demo: demoTrem,
    },
    {
      id: 'acorduri', title: 'Acorduri de bază: Sol, Do, Re, La minor, Mi minor', level: 2, minutes: 10,
      html: '<p>Formele sunt calculate pe acordajul Do–Fa–La–Re. Diagrama arată corurile de la stânga la dreapta (1, 2, 3, 4), cu tastele apăsate; cerculețul gol înseamnă coardă liberă. Degetele sunt orientative: ele urmează ordinea tastelor.</p><p>Vei vedea că formele seamănă cu cele de chitară, dar numele acordurilor sunt altele (aici o formă 0 2 3 2 este acordul Do, nu Re).</p>',
      demo: (el) => demoChords(el, ['G', 'C', 'D', 'Am', 'Em']),
    },
    {
      id: 'zeibekiko', title: 'Ritmul zeibekiko (9)', level: 2, minutes: 8,
      html: '<p>Zeibekiko se numără în <b>9 bătăi</b>, scris adesea 9/4 sau 9/8, grupate <b>2 + 2 + 2 + 3</b>. Accentul principal („dum”) cade pe 1; la începutul fiecărei grupe (1, 3, 5, 7) se simte un apăsat mai mic.</p><p>Se cântă lent, greu, cu un puls legănat. Aici ai o versiune de bază, ca să înveți numărătoarea: numără „1-2, 3-4, 5-6, 7-8-9”.</p>',
      demo: (el) => rhythmWidget(el, 'zeibekiko'),
    },
    {
      id: 'hasapiko', title: 'Ritmul hasapiko (4/4)', level: 2, minutes: 6,
      html: '<p>Hasapiko este un ritm în 4 timpi, mai alert decât zeibekiko. Versiunea simplificată: <b>bas pe 1 și 3, acord pe 2 și 4</b>. Un ritm înrudit, hasaposerviko, este în general mai rapid și se notează adesea în 2/4 (uneori în 4/4). Detaliile stilistice le afli de la profesor.</p>',
      demo: (el) => rhythmWidget(el, 'hasapiko'),
    },
    {
      id: 'hijaz', title: 'Un dromos: Hijaz (Hitzaz)', level: 3, minutes: 10,
      html: '<p>În muzica grecească modurile se numesc <b>dromoi</b> (singular <i>dromos</i>). Unii au un echivalent apropiat în modurile occidentale: unul sună ca <b>majorul (Ionian)</b>, altul ca <b>Mixolydian</b>, <b>Dorian</b> sau <b>Aeolian</b> (minorul natural). Altele nu au echivalent occidental.</p><p><b>Hijaz</b> (Hitzaz) pe Re: <b>Re – Mi♭ – Fa♯ – Sol – La – Si♭ – Do – Re</b>. Caracteristic este saltul de 3 semitonuri (pas mărit) între Mi♭ și Fa♯. Tastele fixe împart octava în 12 semitonuri egale; în practica tradițională unii dromoi folosesc nuanțe mai fine, care nu se pot reda pe taste. Aici avem varianta simplificată, temperată.</p>',
      demo: demoScale,
    },
    {
      id: 'melodie', title: 'Prima melodie: Odă bucuriei', level: 2, minutes: 10,
      html: '<p>Melodia lui Beethoven se cântă pe corurile 1 și 2. Citește tabulatura (cifrele sunt tastele) și lasă tempoul încet. La notele lungi încearcă tremolo.</p>',
      demo: (el) => songView(el, SONGS[0]),
    },
  ];

  /* ------------------------------------------------------------------ taburi */
  function tabPlay(el) {
    el.append(h('div.card', h('h3', 'Bouzouki virtual'), h('p.muted.small', 'Acordaj Do–Fa–La–Re, 4 coruri duble. Există și bouzouki cu 3 coruri (Re–La–Re): aici folosim varianta cu 4 coruri.')));
    playFretboard(el, { chord: 'G' });
  }
  function tabChords(el) {
    const q = { f: 'all' };
    const grid = h('div.bouzouki-chords');
    const draw = () => {
      grid.replaceChildren();
      CHORDS.filter((c) => q.f === 'all' || c.type === q.f).forEach((c) => grid.append(h('div.card',
        chordDiagram(c), h('b', full(c)), h('span.muted.small', chordNotes(c)),
        h('div.row', { style: { justifyContent: 'center' } }, h('button.btn', { type: 'button', onclick: () => strum(c, 'D') }, '↓'), h('button.btn', { type: 'button', onclick: () => strum(c, 'U') }, '↑')))));
    };
    const bar = h('div.row', [['all', 'Toate'], ['maj', 'Majore'], ['min', 'Minore'], ['7', 'Septime']].map((p) => h('button.btn', { type: 'button', 'aria-pressed': String(p[0] === q.f), onclick: (e) => { q.f = p[0]; [...bar.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); draw(); } }, p[0] === 'all' ? p[1] + ' (' + CHORDS.length + ')' : p[1])));
    el.append(h('p.muted.small', 'Formele sunt calculate pe acordajul Do–Fa–La–Re (corurile 1–4, de la stânga la dreapta). Degetele sunt orientative; la formele cu aceeași tastă pe mai multe coruri poți pune un deget în barou.'), bar, grid);
    draw();
  }
  function tabRhythm(el) {
    el.append(h('p.muted.small', 'Ambele ritmuri rulează în buclă. Poți porni metronomul separat și alege acordul de acompaniament.'));
    rhythmWidget(el, 'zeibekiko'); rhythmWidget(el, 'hasapiko');
  }

  function tabTrain(el) {
    const modes = [['note', 'Note pe grif'], ['acord', 'Schimbări de acord'], ['ritm', 'Ce ritm aud?']];
    const box = h('div.col', { style: { gap: '16px' } });
    const bar = h('div.row', modes.map((m) => h('button.btn', { type: 'button', 'aria-pressed': 'false', 'data-m': m[0], onclick: () => go(m[0]) }, m[1])));
    function go(m) {
      [...bar.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
      if (box.cleanup) box.cleanup(); box.cleanup = null; box.replaceChildren();
      ({ note: gameNote, acord: gameChord, ritm: gameRhythm })[m](box);
    }
    el.append(bar, box); go('note');
  }

  function gameNote(el) {
    const st = { n: 0, ok: 0, range: 5, cur: null, done: false }, REC = K('rec.note');
    const info = h('h3', ''), res = h('p.muted.small', '');
    const board = fretboard({ hide: true, onpick(ci, f) { if (st.done) return; check(ci, f); } });
    const next = () => {
      if (st.n >= 10) { st.done = true; const best = Math.max(S.store.get(REC, 0), st.ok); S.store.set(REC, best); info.textContent = 'Rezultat: ' + st.ok + ' din 10'; res.textContent = 'Record: ' + best + ' din 10. Apasă „Joc nou”.'; return; }
      const ci = Math.floor(Math.random() * 4), f = Math.floor(Math.random() * (st.range + 1));
      st.cur = { ci: ci, pc: (OPEN[ci] + f) % 12 };
      board.fb.clear(); board.fb.setHide(true);
      info.textContent = (st.n + 1) + '/10 · Găsește nota ' + M.RO[st.cur.pc] + ' pe corul ' + (ci + 1) + ' (' + CN[ci] + ')';
    };
    const check = (ci, f) => {
      if (ci !== st.cur.ci) { res.textContent = 'Alege un loc pe corul ' + (st.cur.ci + 1) + '.'; return; }
      pn(ci, f, A.now(), 0.5);
      const ok = (OPEN[ci] + f) % 12 === st.cur.pc;
      board.fb.cells[ci][f].classList.add(ok ? 'hl' : 'bad');
      board.fb.cells[ci][f].classList.add('hit');
      st.n++; if (ok) st.ok++;
      res.textContent = ok ? 'Corect!' : 'Nu: ai apăsat ' + M.ro(OPEN[ci] + f) + '. Răspunsul era tasta ' + [...Array(13).keys()].find((x) => (OPEN[ci] + x) % 12 === st.cur.pc) + '.';
      res.className = ok ? 'good' : 'bad';
      setTimeout(() => { board.fb.cells[ci][f].classList.remove('hit'); next(); }, 900);
    };
    const reset = () => { st.n = 0; st.ok = 0; st.done = false; res.textContent = ''; res.className = 'muted small'; next(); };
    const rangeBar = h('div.row', h('span.small', 'Taste:'), [[5, '0–5'], [12, '0–12']].map((r) => h('button.btn', { type: 'button', 'aria-pressed': String(r[0] === st.range), onclick: (e) => { st.range = r[0]; [...rangeBar.querySelectorAll('button')].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); reset(); } }, r[1])), h('button.btn', { type: 'button', onclick: reset }, 'Joc nou'));
    el.append(h('div.card', info, h('p.muted.small', 'Recorduri salvate local. Record actual: ' + S.store.get(REC, 0) + ' din 10.'), rangeBar), h('div.stage', h('div.scroll-x', board.fb)), res);
    reset();
  }

  function gameChord(el) {
    const POOL = ['C', 'G', 'D', 'Am', 'Em', 'F', 'Dm', 'A7', 'G7'], REC = K('rec.acord');
    const st = { running: false, left: 60, n: 0, cur: 'C', timer: null };
    const info = h('p.muted.small', 'Apasă „Start”. Schimbă forma acordului cerut și apasă „Am schimbat” de fiecare dată când sună curat. Record salvat local: ' + S.store.get(REC, 0) + ' schimbări.');
    const slot = h('div.col', { style: { alignItems: 'center' } }), stat = h('p.num', { style: { fontWeight: 700 } }, '');
    const show = () => { slot.replaceChildren(chordBlock(CH[st.cur], true)); stat.textContent = st.running ? 'Timp: ' + st.left + ' s · Schimbări: ' + st.n : 'Gata de start'; };
    const end = () => { clearInterval(st.timer); st.running = false; go.disabled = false; got.disabled = true; const best = Math.max(S.store.get(REC, 0), st.n); S.store.set(REC, best); stat.textContent = 'Timp scurs. Schimbări curate: ' + st.n + ' · record: ' + best; info.textContent = 'Record: ' + best + ' schimbări în 60 s.'; };
    const go = h('button.btn.primary', { type: 'button', onclick: () => { st.running = true; st.left = 60; st.n = 0; go.disabled = true; got.disabled = false; st.timer = setInterval(() => { st.left--; if (st.left <= 0) end(); else show(); }, 1000); S.onLeave(() => clearInterval(st.timer)); show(); strum(CH[st.cur], 'D'); } }, 'Start (60 s)');
    const got = h('button.btn', { type: 'button', disabled: true, style: { minHeight: '56px', minWidth: '180px' }, onclick: () => { st.n++; let c; do { c = POOL[Math.floor(Math.random() * POOL.length)]; } while (c === st.cur); st.cur = c; show(); strum(CH[c], 'D', null, 0.2); } }, 'Am schimbat');
    el.cleanup = () => clearInterval(st.timer);
    el.append(h('div.card', info, slot, stat, h('div.row', go, got, h('button.btn', { type: 'button', onclick: () => strum(CH[st.cur], 'D') }, 'Ascult acordul'))));
    show();
  }

  function gameRhythm(el) {
    const REC = K('rec.ritm'), st = { n: 0, ok: 0, cur: null, locked: false };
    const info = h('h3', ''), res = h('p.muted.small', '');
    const met = { stop() {} };
    const playPat = (kind) => {
      const t0 = A.now() + 0.05, c = CH[kind === 'zb' ? 'Dm' : 'Am'], sp = kind === 'zb' ? 0.5 : 0.62;
      for (let m = 0; m < 2; m++) {
        if (kind === 'zb') { const b = t0 + m * 9 * sp; pn(0, c.f[0], b, 0.5, 1.6); strum(c, 'D', b, 0.2, 1); [2, 4, 6].forEach((s) => strum(c, 'D', b + s * sp, 0.12, 1)); }
        else { const b = t0 + m * 4 * sp * 1.2; [0, 1, 2, 3].forEach((s) => { if (s % 2 === 0) pn(s === 0 ? 0 : 1, c.f[s === 0 ? 0 : 1], b + s * sp * 1.2, 0.5, 1.2); else strum(c, 'D', b + s * sp * 1.2, 0.2, 1); }); }
      }
    };
    const ask = () => {
      if (st.n >= 8) { const best = Math.max(S.store.get(REC, 0), st.ok); S.store.set(REC, best); info.textContent = 'Rezultat: ' + st.ok + ' din 8 · record ' + best; res.textContent = 'Apasă „Joc nou”.'; st.locked = true; return; }
      st.cur = Math.random() < 0.5 ? 'zb' : 'ha'; st.locked = false; info.textContent = 'Runda ' + (st.n + 1) + '/8';
      playPat(st.cur);
    };
    const ans = (k) => {
      if (st.locked || !st.cur) return; st.locked = true;
      const ok = k === st.cur; st.n++; if (ok) st.ok++;
      res.textContent = ok ? 'Corect!' : 'Nu: era ' + (st.cur === 'zb' ? 'zeibekiko (9)' : 'hasapiko (4)') + '.'; res.className = ok ? 'good' : 'bad';
      setTimeout(ask, 1000);
    };
    const reset = () => { st.n = 0; st.ok = 0; res.textContent = ''; res.className = 'muted small'; ask(); };
    el.append(h('div.card', info, h('p.muted.small', 'Ascultă două măsuri și decide: zeibekiko (9 bătăi, 2+2+2+3, lent) sau hasapiko (4 bătăi, regulat). Record: ' + S.store.get(REC, 0) + ' din 8.'),
      h('div.bouzouki-opt', h('button.btn', { type: 'button', onclick: () => ans('zb') }, 'Zeibekiko (9)'), h('button.btn', { type: 'button', onclick: () => ans('ha') }, 'Hasapiko (4)')),
      h('div.row', h('button.btn', { type: 'button', onclick: () => st.cur && playPat(st.cur) }, 'Ascultă din nou'), h('button.btn', { type: 'button', onclick: reset }, 'Joc nou')), res));
    reset();
  }

  function tabSongs(el) {
    el.append(h('p.muted.small', 'Două piese: o melodie clasică din domeniul public și un motiv original în Hijaz.'));
    SONGS.forEach((s) => songView(el, s));
  }

  S.register({
    id: 'bouzouki', name: 'Bouzouki', family: 'Coarde',
    tagline: 'Lăută grecească cu 8 corzi, tremolo și dromoi.',
    intro: 'Bouzouki-ul grecesc, cu patru coruri duble în acordajul Do–Fa–La–Re (există și varianta cu trei coruri). Învață pana, tremoloul, acordurile, ritmurile zeibekiko și hasapiko și primul dromos.',
    lessons: LESSONS,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'acorduri', label: 'Acorduri', render: tabChords },
      { id: 'ritmuri', label: 'Ritmuri', render: tabRhythm },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'piese', label: 'Piese', render: tabSongs },
    ],
  });
})();
