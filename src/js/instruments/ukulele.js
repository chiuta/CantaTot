/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul Ukulele (sopran/concert, acordaj reentrant Sol-Do-Mi-La = G4 C4 E4 A4). */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const NS = 'http://www.w3.org/2000/svg';
  const K = (k) => 'ukulele.' + k;

  /* ------------------------------------------------------------------ date */
  // Index 0..3 = corzile 4, 3, 2, 1 (Sol, Do, Mi, La) – ordinea din diagrame, de la stânga la dreapta.
  const OPEN = [67, 60, 64, 69];
  const STR_RO = ['Sol', 'Do', 'Mi', 'La'];
  const STR_INT = ['G4', 'C4', 'E4', 'A4'];
  const RO_FLAT = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const FLAT_CHORDS = { Cm: 1, C7: 1, Fm: 1, F7: 1, Gm: 1, Bb: 1 };

  // [simbol, nume românesc, tip, taste pe corzile 4-3-2-1, degete (1 arătător … 4 degetul mic)]
  const CHORDS = [
    ['C', 'Do', 'maj', [0, 0, 0, 3], [0, 0, 0, 3]],
    ['Cm', 'Do minor', 'min', [0, 3, 3, 3], [0, 1, 1, 1]],
    ['C7', 'Do7', '7', [0, 0, 0, 1], [0, 0, 0, 1]],
    ['Cmaj7', 'Do maj7', '7', [0, 0, 0, 2], [0, 0, 0, 2]],
    ['D', 'Re', 'maj', [2, 2, 2, 0], [1, 2, 3, 0]],
    ['Dm', 'Re minor', 'min', [2, 2, 1, 0], [2, 3, 1, 0]],
    ['D7', 'Re7', '7', [2, 2, 2, 3], [1, 1, 1, 2]],
    ['Dm7', 'Re minor 7', '7', [2, 2, 1, 3], [2, 3, 1, 4]],
    ['E', 'Mi', 'maj', [4, 4, 4, 2], [2, 3, 4, 1]],
    ['Em', 'Mi minor', 'min', [0, 4, 3, 2], [0, 3, 2, 1]],
    ['E7', 'Mi7', '7', [1, 2, 0, 2], [1, 2, 0, 3]],
    ['Em7', 'Mi minor 7', '7', [0, 2, 0, 2], [0, 1, 0, 2]],
    ['F', 'Fa', 'maj', [2, 0, 1, 0], [2, 0, 1, 0]],
    ['Fm', 'Fa minor', 'min', [1, 0, 1, 3], [1, 0, 2, 4]],
    ['F7', 'Fa7', '7', [2, 3, 1, 0], [2, 3, 1, 0]],
    ['G', 'Sol', 'maj', [0, 2, 3, 2], [0, 1, 3, 2]],
    ['Gm', 'Sol minor', 'min', [0, 2, 3, 1], [0, 2, 3, 1]],
    ['G7', 'Sol7', '7', [0, 2, 1, 2], [0, 2, 1, 3]],
    ['A', 'La', 'maj', [2, 1, 0, 0], [2, 1, 0, 0]],
    ['Am', 'La minor', 'min', [2, 0, 0, 0], [2, 0, 0, 0]],
    ['A7', 'La7', '7', [0, 1, 0, 0], [0, 1, 0, 0]],
    ['Am7', 'La minor 7', '7', [0, 0, 0, 0], [0, 0, 0, 0]],
    ['Bb', 'Si♭', 'maj', [3, 2, 1, 1], [3, 2, 1, 1]],
    ['B', 'Si', 'maj', [4, 3, 2, 2], [3, 2, 1, 1]],
    ['Bm', 'Si minor', 'min', [4, 2, 2, 2], [3, 1, 1, 1]],
    ['B7', 'Si7', '7', [2, 3, 2, 2], [1, 2, 1, 1]],
  ].map((c) => ({ sym: c[0], ro: c[1], type: c[2], f: c[3], fing: c[4], label: c[0].replace('b', '♭') }));
  const CH = {};
  CHORDS.forEach((c) => (CH[c.sym] = c));
  const OPEN_CHORD = { sym: '', ro: 'Corzi libere', label: '—', type: '', f: [0, 0, 0, 0], fing: [0, 0, 0, 0] };
  const full = (c) => (c.sym ? c.ro + ' (' + c.label + ')' : c.ro);
  const noteRo = (midi, flat) => (flat ? RO_FLAT : M.RO)[((midi % 12) + 12) % 12];
  const chordNotes = (c) => c.f.map((f, i) => noteRo(OPEN[i] + f, FLAT_CHORDS[c.sym])).join(' · ');

  const PATTERNS = [
    { id: 'timpi', name: 'Numai în jos, pe timpi', p: 'D-D-D-D-' },
    { id: 'optimi', name: 'Jos-sus, optimi egale', p: 'DUDUDUDU' },
    { id: 'jjs', name: 'Jos, jos-sus', p: 'D-DUD-DU' },
    { id: 'island', name: 'Island strum: jos, jos-sus, sus-jos-sus', p: 'D-DU-UDU' },
    { id: 'folk', name: 'Jos, jos, jos-sus-jos-sus', p: 'D-D-DUDU' },
  ];
  const COUNT = ['1', 'și', '2', 'și', '3', 'și', '4', 'și'];

  /* ------------------------------------------------------------------ sunet */
  const UKE = { dur: 1.4, bright: 0.85 };
  function pluckString(si, fret, when, gain) {
    return A.pluck(M.freq(OPEN[si] + fret), { when: when, dur: UKE.dur, bright: UKE.bright, gain: gain == null ? 0.42 : gain });
  }
  function pluckMidi(midi, when, gain) {
    return A.pluck(M.freq(midi), { when: when, dur: UKE.dur, bright: 0.9, gain: gain == null ? 0.5 : gain });
  }
  // dir: 'D' (în jos: Sol → La) sau 'U' (în sus: La → Sol, mai ușor)
  function strum(chord, dir, when, gain) {
    const t = when || A.now(), g = gain == null ? 0.3 : gain;
    const order = dir === 'U' ? [3, 2, 1, 0] : [0, 1, 2, 3];
    order.forEach((si, j) => pluckString(si, chord.f[si], t + j * 0.016, dir === 'U' ? g * (j === 3 ? 0.35 : 0.8) : g));
  }
  function arpeggio(chord) {
    const t = A.now();
    [0, 1, 2, 3].forEach((si, j) => pluckString(si, chord.f[si], t + j * 0.32, 0.45));
  }
  const click = (t, accent) => A.tone(accent ? 1568 : 1046, { when: t, dur: 0.03, type: 'square', gain: 0.1, release: 0.03 });

  /* ------------------------------------------------------------------ stil */
  if (!document.getElementById('ukulele-style')) {
    document.head.append(h('style', { id: 'ukulele-style', html: `
.ukulele-cd { display: block; width: 96px; height: auto; flex: none; }
.ukulele-cd.big { width: 132px; }
.ukulele-cd .ln { stroke: currentColor; stroke-width: 1.4; opacity: .75; fill: none; }
.ukulele-cd .nut { stroke: currentColor; stroke-width: 4; }
.ukulele-cd .op { stroke: currentColor; stroke-width: 1.5; fill: none; }
.ukulele-cd .d { fill: var(--ink); }
.ukulele-cd .t { fill: var(--surface); font: 700 10px var(--font-body); text-anchor: middle; }
.ukulele-cd .s { fill: currentColor; opacity: .7; font: 600 8.5px var(--font-body); text-anchor: middle; }
.stage .ukulele-cd .d { fill: #e0a443; }
.stage .ukulele-cd .t { fill: #14201e; }
.ukulele-chord { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; }
.ukulele-chord b { font-family: var(--font-display); font-size: 1.05rem; }
.ukulele-chords { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; }
.ukulele-chords .card { align-items: center; text-align: center; padding: 14px 10px; gap: 6px; }
.ukulele-two { display: grid; grid-template-columns: minmax(0, 250px) minmax(0, 1fr); gap: 18px; align-items: start; }
.ukulele-fb { display: grid; grid-template-columns: 44px repeat(13, minmax(54px, 1fr)); min-width: max-content; width: 100%; user-select: none; -webkit-user-select: none; }
.ukulele-fb .lab { display: grid; place-items: center; font-weight: 700; font-size: .85rem; color: #9db0aa; }
.ukulele-fb button { position: relative; height: 46px; border: 0; border-right: 3px solid #b9b3a4; background: #3a2a1d; cursor: pointer; padding: 0; display: grid; place-items: center; touch-action: manipulation; }
.ukulele-fb button.f0 { background: #1d2b28; border-right: 7px solid #efe7d2; }
.ukulele-fb button::before { content: ""; position: absolute; left: 0; right: 0; top: 50%; height: 2px; margin-top: -1px; background: #e8e1cf; opacity: .85; }
.ukulele-fb button.s1::before { height: 3px; } .ukulele-fb button.s0::before { height: 2px; } .ukulele-fb button.s3::before { height: 1.5px; }
.ukulele-fb button span { position: relative; min-width: 30px; height: 26px; padding: 0 4px; border-radius: 13px; display: grid; place-items: center; font: 700 .74rem var(--font-body); background: #14201e; color: #d9e2dd; border: 1px solid #55675f; }
.ukulele-fb.hide button span { opacity: 0; }
.ukulele-fb button.hl span, .ukulele-fb button.hit span { opacity: 1; background: #e0a443; color: #14201e; border-color: #e0a443; }
.ukulele-fb button.hit span { background: #fff3d6; }
.ukulele-fb button:focus-visible { outline-offset: -3px; }
.ukulele-fb .fn { height: 26px; display: grid; place-items: center; font-size: .78rem; color: #9db0aa; font-variant-numeric: tabular-nums; }
.ukulele-fb .fn.mk { color: #e0a443; font-weight: 700; }
.ukulele-strum { position: relative; height: 210px; border-radius: 12px; background: radial-gradient(circle at 50% 50%, #0c1413 0 52px, #4a3421 53px 58px, #6b4a2c 59px); border: 1px solid #33443f; touch-action: none; cursor: ns-resize; user-select: none; -webkit-user-select: none; overflow: hidden; }
.ukulele-strum i { position: absolute; left: 0; right: 0; height: 2px; margin-top: -1px; background: #f1ead8; box-shadow: 0 1px 2px rgba(0,0,0,.5); }
.ukulele-strum i.vib { animation: ukulele-vib .28s linear; }
.ukulele-strum em { position: absolute; left: 10px; transform: translateY(-115%); font: 700 .74rem var(--font-body); font-style: normal; color: #f1ead8; text-shadow: 0 1px 2px #000; pointer-events: none; }
@keyframes ukulele-vib { 0%, 100% { transform: translateY(0); } 20% { transform: translateY(-3px); } 45% { transform: translateY(3px); } 70% { transform: translateY(-2px); } 85% { transform: translateY(1px); } }
.ukulele-arrowbtn { min-width: 64px; min-height: 52px; font-size: 1.5rem; line-height: 1; }
.ukulele-pat { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 6px; max-width: 520px; }
.ukulele-pat button { border: 1px solid var(--stage-line); background: #1d2b28; color: var(--stage-ink); border-radius: 8px; padding: 6px 0 4px; min-height: 74px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; cursor: pointer; }
.ukulele-pat button b { font-size: 1.6rem; line-height: 1.1; font-family: var(--font-body); }
.ukulele-pat button small { color: #9db0aa; font-size: .74rem; font-weight: 600; }
.ukulele-pat button.rest b { opacity: .25; }
.ukulele-pat button.beat { border-color: #55675f; }
.ukulele-pat button.on { background: #e0a443; border-color: #e0a443; color: #14201e; }
.ukulele-pat button.on small { color: #14201e; }
.ukulele-big { font: 800 2.2rem/1 var(--font-display); }
.ukulele-next { opacity: .6; }
.ukulele-tune { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; max-width: 520px; }
.ukulele-tune button { border: 1px solid var(--stage-line); background: #1d2b28; color: var(--stage-ink); border-radius: 10px; padding: 10px 4px; min-height: 92px; display: flex; flex-direction: column; align-items: center; gap: 2px; cursor: pointer; }
.ukulele-tune button b { font: 800 1.35rem var(--font-display); }
.ukulele-tune button small { color: #9db0aa; font-size: .74rem; }
.ukulele-tune button.on { border-color: #e0a443; background: #3a2e17; }
.ukulele-sheet { display: flex; flex-direction: column; gap: 8px; }
.ukulele-line { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
.ukulele-m { border: 1px solid var(--line); border-radius: 8px; padding: 6px 8px; min-height: 58px; display: flex; flex-direction: column; gap: 2px; background: var(--surface); }
.ukulele-m .c { display: flex; justify-content: space-between; gap: 4px; font: 800 1rem var(--font-display); color: var(--brass); }
.ukulele-m .c span { flex: 1; }
.ukulele-m .l { font-size: .86rem; line-height: 1.25; overflow-wrap: anywhere; }
.ukulele-m.on { background: var(--brass-soft); border-color: var(--brass); }
.ukulele-tab { display: flex; flex-wrap: wrap; row-gap: 16px; color: var(--ink); }
.ukulele-tm { position: relative; flex: 1 1 150px; max-width: 250px; height: 86px; border-right: 2px solid var(--muted); }
.ukulele-tm.pick { flex: 0 0 64px; }
.ukulele-tm.labs { flex: 0 0 34px; border-right: 2px solid var(--muted); }
.ukulele-tm > i { position: absolute; left: 0; right: 0; height: 1px; background: var(--muted); opacity: .6; }
.ukulele-tm > span { position: absolute; transform: translate(-50%, -50%); background: var(--surface); padding: 0 4px; border-radius: 6px; font: 700 .92rem var(--font-body); font-variant-numeric: tabular-nums; line-height: 1.2; }
.ukulele-tm > span.on { background: var(--brass-soft); box-shadow: 0 0 0 2px var(--brass); }
.ukulele-tm > em { position: absolute; left: 2px; transform: translateY(-50%); font: 700 .72rem var(--font-body); font-style: normal; color: var(--muted); background: var(--surface); padding-right: 3px; }
.ukulele-parts { width: 100%; max-width: 680px; height: auto; display: block; }
.ukulele-parts [data-p] { cursor: pointer; transition: opacity .15s; }
.ukulele-parts.sel [data-p] { opacity: .35; }
.ukulele-parts.sel [data-p].on { opacity: 1; filter: drop-shadow(0 0 5px #e0a443); }
.ukulele-fp { display: grid; grid-template-columns: 96px repeat(8, minmax(0, 1fr)); gap: 4px; max-width: 560px; align-items: center; }
.ukulele-fp .lab { font-size: .8rem; font-weight: 700; color: #9db0aa; }
.ukulele-fp i { height: 30px; border-radius: 6px; background: #1d2b28; border: 1px solid var(--stage-line); display: grid; place-items: center; font: 700 .8rem var(--font-body); font-style: normal; color: transparent; }
.ukulele-fp i.x { color: #9db0aa; border-color: #55675f; }
.ukulele-fp i.on { background: #e0a443; border-color: #e0a443; color: #14201e; }
.ukulele-quiz { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; max-width: 420px; }
@media (max-width: 640px) {
  .ukulele-two { grid-template-columns: minmax(0, 1fr); }
  .ukulele-line { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ukulele-chords { grid-template-columns: repeat(auto-fill, minmax(132px, 1fr)); }
  .ukulele-pat { gap: 3px; } .ukulele-pat button b { font-size: 1.3rem; }
  .ukulele-fp { grid-template-columns: 70px repeat(8, minmax(0, 1fr)); gap: 3px; }
  .ukulele-tm { flex-basis: 140px; }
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
  function tempo(initial, fn, min, max) {
    const lab = h('span.num', initial + ' BPM');
    const r = h('input', { type: 'range', min: min || 50, max: max || 160, value: initial, 'aria-label': 'Tempo', oninput: () => { lab.textContent = r.value + ' BPM'; fn(+r.value); } });
    return h('label.row', { style: { gap: '8px' } }, h('span.small', 'Tempo'), r, lab);
  }
  function chordSelect(value, fn, list) {
    const sel = h('select.input', { 'aria-label': 'Acord', onchange: () => fn(sel.value) });
    (list || CHORDS).forEach((c) => sel.append(h('option', { value: c.sym, selected: c.sym === value }, full(c))));
    sel.value = value;
    return sel;
  }
  function flash(el, cls, ms) { el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms || 220); }

  /* Diagramă de acord generată din date. Corzile, de la stânga: 4-3-2-1 = Sol Do Mi La. */
  function chordDiagram(c, big) {
    const s = svg('svg', { viewBox: '0 0 96 128', class: 'ukulele-cd' + (big ? ' big' : ''), role: 'img', 'aria-label': 'Diagrama acordului ' + full(c) + ': taste ' + c.f.join(' ') + ' pe corzile Sol, Do, Mi, La' });
    const x = (i) => 18 + i * 20, y0 = 24, fh = 20, nf = 4;
    svg('line', { x1: x(0) - 1, x2: x(3) + 1, y1: y0, y2: y0, class: 'nut' }, s);
    for (let f = 1; f <= nf; f++) svg('line', { x1: x(0), x2: x(3), y1: y0 + f * fh, y2: y0 + f * fh, class: 'ln' }, s);
    for (let i = 0; i < 4; i++) svg('line', { x1: x(i), x2: x(i), y1: y0, y2: y0 + nf * fh, class: 'ln' }, s);
    // barré: același deget pe aceeași tastă, pe mai multe corzi
    const seen = {};
    c.f.forEach((f, i) => { if (f > 0 && c.fing[i]) { const k = c.fing[i] + '@' + f; (seen[k] = seen[k] || []).push(i); } });
    Object.keys(seen).forEach((k) => {
      const a = seen[k]; if (a.length < 2) return;
      const f = +k.split('@')[1];
      svg('rect', { x: x(a[0]) - 7.5, y: y0 + (f - 0.5) * fh - 7.5, width: x(a[a.length - 1]) - x(a[0]) + 15, height: 15, rx: 7.5, class: 'd' }, s);
    });
    c.f.forEach((f, i) => {
      if (f === 0) { svg('circle', { cx: x(i), cy: 12, r: 4.5, class: 'op' }, s); return; }
      const cy = y0 + (f - 0.5) * fh;
      svg('circle', { cx: x(i), cy: cy, r: 7.5, class: 'd' }, s);
      if (c.fing[i]) svg('text', { x: x(i), y: cy + 3.6, class: 't' }, s).textContent = c.fing[i];
    });
    STR_RO.forEach((n, i) => { svg('text', { x: x(i), y: 120, class: 's' }, s).textContent = n; });
    return s;
  }
  function chordBlock(c, big) {
    return h('div.ukulele-chord', chordDiagram(c, big), h('b', full(c)));
  }

  /* Tabulatură: 4 linii, sus coarda 1 (La), jos coarda 4 (Sol). */
  // "E4:1 G4:1.5 -:1 G4:1@4"  →  notă:durată în bătăi, „-” = pauză, @4 = forțează coarda
  function parseMel(str, pickup) {
    let pos = -(pickup || 0), idx = 0;
    const out = [];
    str.trim().split(/\s+/).forEach((tok) => {
      const m = /^([A-G]#?\d|-):([\d.]+)(?:@(\d))?$/.exec(tok);
      if (!m) throw new Error('Melodie invalidă: ' + tok);
      const beats = +m[2];
      if (m[1] !== '-') {
        const midi = M.midi(m[1]);
        let si = m[3] ? 4 - +m[3] : midi >= 69 ? 3 : midi >= 64 ? 2 : 1;
        out.push({ i: idx++, midi: midi, pos: pos, step: Math.round(pos * 2), beats: beats, si: si, fret: midi - OPEN[si] });
      }
      pos += beats;
    });
    return out;
  }
  function tabView(notes, measures, pickup) {
    const box = h('div.ukulele-tab', { role: 'img', 'aria-label': 'Tabulatură pentru ukulele' });
    const rowY = (si) => 16 + (3 - si) * 18; // La sus
    const lines = () => [3, 2, 1, 0].map((si) => h('i', { style: { top: rowY(si) + 'px' } }));
    const labs = h('div.ukulele-tm.labs', lines());
    [3, 2, 1, 0].forEach((si) => labs.append(h('em', { style: { top: rowY(si) + 'px' } }, STR_RO[si])));
    box.append(labs);
    const els = [];
    const cells = {};
    for (let m = pickup ? -1 : 0; m < measures; m++) {
      const d = h('div.ukulele-tm' + (m < 0 ? '.pick' : ''), lines());
      cells[m] = d; box.append(d);
    }
    notes.forEach((n) => {
      const m = Math.floor(n.pos / 4);
      if (!cells[m]) return;
      const frac = m < 0 ? (n.pos + pickup) / pickup : (n.pos - m * 4) / 4;
      const sp = h('span', { style: { top: rowY(n.si) + 'px', left: (m < 0 ? 24 + frac * 60 : 10 + frac * 88) + '%' }, title: noteRo(n.midi) }, String(n.fret));
      cells[m].append(sp); els[n.i] = sp;
    });
    box.mark = (i) => els.forEach((e, k) => e && e.classList.toggle('on', k === i));
    return box;
  }

  /* Motor de redare pe optimi: acorduri pe măsuri + tipar de strumming + melodie opțională. */
  function makePlayer(o) {
    const N = o.measures.length, total = N * 8, lead = o.countIn ? 8 : 0;
    const mel = {};
    (o.melody || []).forEach((n) => (mel[n.step] = n));
    let n = 0, vn = 0;
    const parts = () => (o.parts ? o.parts() : { chords: true, melody: true, click: false });
    const met = S.metronome({
      bpm: o.bpm || 90, steps: 1e9, stepsPerBeat: 2, click: false,
      onSchedule(_, t) {
        let s = n++ - lead; const p = parts();
        if (s < 0) { if ((s + 8) % 2 === 0) click(t, s === -8); }
        const note = mel[o.loop && s >= 0 ? s % total : s];
        if (note && p.melody) pluckMidi(note.midi, t, 0.55);
        if (s < 0) return;
        if (o.loop) s %= total;
        if (s >= total) return;
        const m = o.measures[Math.floor(s / 8)], k = s % 8;
        if (p.click && k % 2 === 0) click(t, k === 0);
        if (!p.chords) return;
        const pat = (o.pattern ? o.pattern() : 'D-DUD-DU')[k];
        const sym = m.c.length > 1 && k >= 4 ? m.c[1] : m.c[0];
        if (pat !== '-' && CH[sym]) strum(CH[sym], pat, t, pat === 'U' ? 0.2 : 0.24);
      },
      onStep() {
        let s = vn++ - lead;
        if (!o.loop && s >= total + 5) { met.stop(); return; }
        const note = mel[o.loop && s >= 0 ? s % total : s];
        if (note && o.onNote) o.onNote(note.i);
        if (o.loop && s >= 0) s %= total;
        if (o.onMeasure) o.onMeasure(s < 0 ? -1 : s >= total ? -2 : Math.floor(s / 8), s < 0 ? s + 8 : s % 8);
      },
      onStop() { if (o.onMeasure) o.onMeasure(-2, 0); if (o.onNote) o.onNote(-1); if (o.onStop) o.onStop(); },
    });
    return {
      get running() { return met.running; },
      set bpm(v) { met.bpm = v; },
      stop() { met.stop(); },
      toggle() { if (!met.running) { n = 0; vn = 0; } return met.toggle(); },
    };
  }
  function playButton(player, labels) {
    const b = h('button.btn.primary', { type: 'button', onclick: () => { b.textContent = player().toggle() ? labels[1] : labels[0]; } }, labels[0]);
    b.reset = () => { b.textContent = labels[0]; };
    return b;
  }

  /* ------------------------------------------------------------------ cântece */
  const SUSANNA_MEL = 'C4:.5 D4:.5 ' +
    'E4:1 G4:1 G4:1.5 A4:.5 G4:1 E4:1 C4:1.5 D4:.5 E4:1 E4:1 D4:1 C4:1 D4:3 C4:.5 D4:.5 ' +
    'E4:1 G4:1 G4:1.5 A4:.5 G4:1 E4:1 C4:1.5 D4:.5 E4:1 E4:1 D4:1 D4:1 C4:3 -:1 ' +
    'F4:2 F4:2 A4:1 A4:2 A4:1 G4:1 G4:1 E4:1 C4:1 D4:3 C4:.5 D4:.5 ' +
    'E4:1 G4:1 G4:1.5 A4:.5 G4:1 E4:1 C4:1.5 D4:.5 E4:1 E4:1 D4:1 D4:1 C4:4';
  const SONGS = [
    {
      id: 'jacques', title: 'Frère Jacques', meta: 'Cântec tradițional francez (sec. XVIII) · un singur acord: Do', bpm: 104, pattern: 'D-DUD-DU',
      note: 'Tot cântecul merge pe acordul Do – ideal pentru primul tău acompaniament. Poate fi cântat și în canon: a doua voce pornește când prima ajunge la „Dormez-vous”. În melodie, „daing” este Sol-ul de pe coarda 4 liberă.',
      lines: [
        [['C', 'Frère Jacques,'], ['C', 'Frère Jacques,'], ['C', 'dormez-vous ?'], ['C', 'Dormez-vous ?']],
        [['C', 'Sonnez les matines !'], ['C', 'Sonnez les matines !'], ['C', 'Ding, daing, dong !'], ['C', 'Ding, daing, dong !']],
      ],
      mel: 'C4:1 D4:1 E4:1 C4:1 C4:1 D4:1 E4:1 C4:1 E4:1 F4:1 G4:2 E4:1 F4:1 G4:2 ' +
        'G4:.5 A4:.5 G4:.5 F4:.5 E4:1 C4:1 G4:.5 A4:.5 G4:.5 F4:.5 E4:1 C4:1 C4:1 G4:1@4 C4:2 C4:1 G4:1@4 C4:2',
    },
    {
      id: 'susanna', title: 'Oh! Susanna', meta: 'Stephen Foster, 1848 · acorduri: Do, Fa, Sol7', bpm: 112, pattern: 'D-DUD-DU', pickup: 1,
      note: 'Melodia începe cu două note înaintea primei măsuri (anacruză): „Oh, I”. Unde vezi două acorduri într-o măsură, fiecare ține două bătăi.',
      lines: [
        [['C', 'Oh, I come from Ala-'], ['C', 'bama with my'], ['C', 'banjo on my'], ['G7', 'knee, I’m go-']],
        [['C', 'ing to Loui-'], ['C', 'siana, my'], ['C G7', 'true love for to'], ['C', 'see.']],
        [['F', 'Oh! Su-'], ['F', 'sanna, oh'], ['C', 'don’t you cry for'], ['G7', 'me, for I']],
        [['C', 'come from Ala-'], ['C', 'bama with my'], ['C G7', 'banjo on my'], ['C', 'knee.']],
      ],
      mel: SUSANNA_MEL,
    },
    {
      id: 'aloha', title: 'Aloha ʻOe (refrenul)', meta: 'Regina Liliʻuokalani, 1878 · acorduri: Fa, Do, Sol7, Do7', bpm: 84, pattern: 'D-DUD-DU',
      note: 'Cel mai cunoscut cântec hawaiian. Refrenul începe pe acordul Fa; „A-lo-” se cântă înaintea primei măsuri, iar „-ha” cade pe timpul 1. Aici ai acompaniamentul: cântă tu melodia cu vocea, rar și legănat.',
      lines: [
        [['F', 'Aloha ʻoe,'], ['F', ''], ['C', 'aloha ʻoe,'], ['C', '']],
        [['G7', 'e ke onaona'], ['G7', 'noho i ka'], ['C', 'lipo.'], ['C7', '']],
        [['F', 'One fond embrace,'], ['F', ''], ['C', 'a hoʻi aʻe au,'], ['C', '']],
        [['G7', 'until we'], ['G7', 'meet a-'], ['C', 'gain.'], ['C', '']],
      ],
    },
    {
      id: 'oda', title: 'Odă bucuriei', meta: 'Ludwig van Beethoven, 1824 (tema din Simfonia a 9-a) · acorduri: Do, Sol7', bpm: 100, pattern: 'D-D-D-D-',
      note: 'Piesă instrumentală: sub acorduri sunt scrise notele melodiei. Încearcă pe rând melodia (din tabulatură) și acompaniamentul.',
      lines: [
        [['C', 'Mi Mi Fa Sol'], ['G7', 'Sol Fa Mi Re'], ['C', 'Do Do Re Mi'], ['C G7', 'Mi Re Re']],
        [['C', 'Mi Mi Fa Sol'], ['G7', 'Sol Fa Mi Re'], ['C', 'Do Do Re Mi'], ['G7 C', 'Re Do Do']],
      ],
      mel: 'E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 E4:1.5 D4:.5 D4:2 ' +
        'E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 D4:1.5 C4:.5 C4:2',
    },
  ];
  SONGS.forEach((s) => {
    s.measures = [];
    s.lines.forEach((ln) => ln.forEach((m) => s.measures.push({ c: m[0].split(' '), l: m[1] })));
    s.notes = s.mel ? parseMel(s.mel, s.pickup) : null;
    s.chords = [];
    s.measures.forEach((m) => m.c.forEach((c) => { if (!s.chords.includes(c)) s.chords.push(c); }));
  });
  const SONG = {};
  SONGS.forEach((s) => (SONG[s.id] = s));

  function songView(el, song, opts) {
    opts = opts || {};
    const st = { chords: true, melody: !!song.notes, click: false };
    const cells = [];
    const sheet = h('div.ukulele-sheet');
    let k = 0;
    song.lines.forEach((ln) => {
      const row = h('div.ukulele-line');
      ln.forEach(() => {
        const m = song.measures[k++];
        const cell = h('div.ukulele-m', h('div.c', m.c.map((c) => h('span', CH[c].ro.replace(' minor', ' m')))), h('div.l', m.l || ' '));
        cells.push(cell); row.append(cell);
      });
      sheet.append(row);
    });
    const tab = song.notes ? tabView(song.notes, song.measures.length, song.pickup) : null;
    const player = makePlayer({
      measures: song.measures, melody: song.notes, bpm: song.bpm, countIn: true,
      pattern: () => song.pattern, parts: () => st,
      onMeasure: (m) => cells.forEach((c, i) => c.classList.toggle('on', i === m)),
      onNote: (i) => tab && tab.mark(i),
      onStop: () => play.reset(),
    });
    const play = playButton(() => player, ['▶ Redă', '■ Oprește']);
    el.append(
      h('div.card',
        h('div', h('h3', song.title), h('p.muted.small', song.meta)),
        h('p.small', song.note),
        h('div.row', { style: { gap: '18px', alignItems: 'flex-start' } }, song.chords.map((c) => chordBlock(CH[c]))),
        h('div.row', play,
          toggleBtn('Acompaniament', true, (v) => (st.chords = v)),
          song.notes && toggleBtn('Melodie', true, (v) => (st.melody = v)),
          toggleBtn('Metronom', false, (v) => (st.click = v)),
          tempo(song.bpm, (v) => (player.bpm = v), 50, 150)),
        h('p.muted.small', 'Redarea începe cu o măsură de numărătoare (4 clicuri). Măsura curentă se luminează.'),
        sheet,
        tab && (opts.openTab
          ? h('div.col', h('h4', 'Melodia în tabulatură'), tab)
          : h('details', opts.openTab ? { open: true } : null, h('summary', { style: { cursor: 'pointer', fontWeight: 700, minHeight: '40px' } }, 'Melodia în tabulatură'), h('div', { style: { paddingTop: '10px' } }, tab)))
      )
    );
  }

  /* ------------------------------------------------------------------ widgeturi */
  function strumZone(getChord) {
    const zone = h('div.ukulele-strum', { role: 'img', 'aria-label': 'Zonă de strumming: trage cu degetul sau cu mouse-ul peste cele patru corzi' });
    const lines = [0, 1, 2, 3].map((si) => {
      const top = 20 + si * 20 + '%';
      zone.append(h('em', { style: { top: top } }, STR_RO[si]));
      const l = h('i', { style: { top: top, height: (si === 1 ? 3 : 2) + 'px' } });
      zone.append(l); return l;
    });
    const hit = (si, when) => {
      pluckString(si, getChord().f[si], when, 0.36);
      lines[si].classList.remove('vib'); void lines[si].offsetWidth; lines[si].classList.add('vib');
    };
    let lastY = null;
    const ys = () => { const r = zone.getBoundingClientRect(); return [0, 1, 2, 3].map((si) => r.top + r.height * (0.2 + si * 0.2)); };
    zone.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { zone.setPointerCapture(e.pointerId); } catch (err) {}
      lastY = e.clientY;
      const y = ys(); const near = y.findIndex((v) => Math.abs(v - e.clientY) < 9);
      if (near >= 0) hit(near);
    });
    zone.addEventListener('pointermove', (e) => {
      if (lastY == null) return;
      const y = ys(), a = lastY, b = e.clientY; let j = 0; const t = A.now();
      if (b > a) { for (let si = 0; si < 4; si++) if (a < y[si] && b >= y[si]) hit(si, t + j++ * 0.012); }
      else if (b < a) { for (let si = 3; si >= 0; si--) if (a > y[si] && b <= y[si]) hit(si, t + j++ * 0.012); }
      lastY = b;
    });
    const end = () => { lastY = null; };
    zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
    zone.vibAll = (dir) => { (dir === 'U' ? [3, 2, 1, 0] : [0, 1, 2, 3]).forEach((si) => { lines[si].classList.remove('vib'); void lines[si].offsetWidth; lines[si].classList.add('vib'); }); };
    return zone;
  }

  function fretboard(getChord) {
    const fb = h('div.ukulele-fb');
    const cells = [];
    for (let si = 0; si < 4; si++) {
      fb.append(h('div.lab', { title: 'Coarda ' + (4 - si) }, (4 - si) + ' ' + STR_RO[si]));
      cells[si] = [];
      for (let f = 0; f <= 12; f++) {
        const midi = OPEN[si] + f;
        const b = h('button.s' + si + (f === 0 ? '.f0' : ''), { type: 'button', 'aria-label': 'Coarda ' + STR_RO[si] + ', ' + (f === 0 ? 'liberă' : 'tasta ' + f) + ': ' + noteRo(midi) },
          h('span', noteRo(midi)));
        const play = () => { pluckString(si, f, undefined, 0.5); flash(b, 'hit'); };
        b.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; b._p = true; play(); try { b.releasePointerCapture(e.pointerId); } catch (err) {} });
        b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && e.buttons === 1) play(); });
        b.addEventListener('click', () => { if (b._p) { b._p = false; return; } play(); });
        cells[si][f] = b; fb.append(b);
      }
    }
    fb.append(h('div.fn'));
    for (let f = 0; f <= 12; f++) fb.append(h('div.fn' + ([5, 7, 10, 12].includes(f) ? '.mk' : ''), f === 0 ? 'liberă' : ([5, 7, 10, 12].includes(f) ? '● ' : '') + f));
    fb.refresh = (show) => {
      const c = getChord();
      cells.forEach((row, si) => row.forEach((b, f) => b.classList.toggle('hl', !!show && c.f[si] === f)));
    };
    return fb;
  }

  function chordDemo(el, syms, text) {
    const stage = h('div.stage');
    if (text) stage.append(h('p.muted.small', text));
    const row = h('div.row', { style: { gap: '22px', alignItems: 'flex-start' } });
    syms.forEach((s) => {
      const c = CH[s];
      row.append(h('div.ukulele-chord', chordDiagram(c, true), h('b', full(c)), h('span.muted.small', chordNotes(c)),
        h('div.row', { style: { justifyContent: 'center', gap: '6px' } },
          h('button.btn', { type: 'button', 'aria-label': 'Strumming în jos, ' + full(c), onclick: () => strum(c, 'D') }, '↓ Acord'),
          h('button.btn', { type: 'button', onclick: () => arpeggio(c) }, 'Pe rând'))));
    });
    stage.append(row, h('p.muted.small', 'Cifrele din buline sunt degetele mâinii stângi: 1 arătător, 2 mijlociu, 3 inelar, 4 degetul mic. Cerculețele de sus înseamnă coardă liberă.'));
    el.append(stage);
  }

  function strumTrainer(el, initial) {
    let pat = (PATTERNS.find((p) => p.id === (initial || S.store.get(K('pat'), 'island'))) || PATTERNS[3]).p.split('');
    let chord = CH[S.store.get(K('patChord'), 'C')] || CH.C;
    const grid = h('div.ukulele-pat');
    const btns = pat.map((_, i) => {
      const b = h('button' + (i % 2 === 0 ? '.beat' : ''), { type: 'button', onclick: () => { pat[i] = pat[i] === '-' ? (i % 2 ? 'U' : 'D') : '-'; draw(); sel.value = PATTERNS.findIndex((p) => p.p === pat.join('')); } }, h('b'), h('small', COUNT[i]));
      grid.append(b); return b;
    });
    const draw = () => btns.forEach((b, i) => {
      b.firstChild.textContent = pat[i] === '-' ? (i % 2 ? '↑' : '↓') : pat[i] === 'D' ? '↓' : '↑';
      b.classList.toggle('rest', pat[i] === '-');
      b.setAttribute('aria-label', COUNT[i] + ': ' + (pat[i] === '-' ? 'pauză (mâna trece fără să atingă corzile)' : pat[i] === 'D' ? 'jos' : 'sus'));
    });
    const sel = h('select.input', { 'aria-label': 'Tipar de strumming', onchange: () => { const p = PATTERNS[+sel.value]; if (p) { pat = p.p.split(''); S.store.set(K('pat'), p.id); draw(); } } },
      PATTERNS.map((p, i) => h('option', { value: i }, p.name)), h('option', { value: -1 }, 'Tiparul tău'));
    sel.value = PATTERNS.findIndex((p) => p.p === pat.join(''));
    const light = (s) => btns.forEach((b, i) => b.classList.toggle('on', i === s));
    const met = S.metronome({
      bpm: 80, steps: 8, stepsPerBeat: 2, click: true,
      onSchedule(step, t) { if (pat[step] !== '-') strum(chord, pat[step], t, pat[step] === 'U' ? 0.22 : 0.27); },
      onStep: light,
      onStop() { light(-1); play.textContent = '▶ Pornește'; },
    });
    const play = h('button.btn.primary', { type: 'button', onclick: () => { play.textContent = met.toggle() ? '■ Oprește' : '▶ Pornește'; } }, '▶ Pornește');
    draw();
    el.append(h('div.stage',
      h('div.row', h('label.field', 'Tipar', sel), h('label.field', 'Acord', chordSelect(chord.sym, (v) => { chord = CH[v]; S.store.set(K('patChord'), v); }))),
      grid,
      h('div.row', play, tempo(80, (v) => (met.bpm = v), 40, 140), toggleBtn('Clic de metronom', true, (v) => (met.click = v))),
      h('p.muted.small', 'Mâna dreaptă se mișcă tot timpul ca un pendul: jos pe 1, 2, 3, 4 și sus pe „și”. Săgețile șterse sunt mișcări „în aer”, fără să atingi corzile. Apasă pe o căsuță ca să o activezi sau să o scoți și să-ți construiești propriul tipar.')));
  }

  const CHANGE_SETS = [
    ['C', 'Am'], ['C', 'F'], ['F', 'G7'], ['C', 'G7'], ['Am', 'F'], ['F', 'G'], ['G', 'Em'], ['Dm', 'G7'],
    ['C', 'F', 'G7', 'C'], ['C', 'Am', 'F', 'G'], ['Am', 'Dm', 'G7', 'C'], ['C', 'Em', 'F', 'G7'],
  ];
  function changeTrainer(el, initial) {
    let seq = CHANGE_SETS[initial == null ? S.store.get(K('chg'), 0) : initial] || CHANGE_SETS[0];
    let per = 4, sound = true, n = 0, vn = 0, changes = 0;
    const now = h('div.ukulele-chord'), next = h('div.ukulele-chord.ukulele-next');
    const dots = h('div.metro-dots'), count = h('span.num', '0');
    const show = (i) => {
      const a = CH[seq[i % seq.length]], b = CH[seq[(i + 1) % seq.length]];
      now.replaceChildren(h('span.eyebrow', { style: { color: '#e0a443' } }, 'Acum'), chordDiagram(a, true), h('b.ukulele-big', a.ro.replace(' minor', ' m')));
      next.replaceChildren(h('span.eyebrow', { style: { color: '#9db0aa' } }, 'Urmează'), chordDiagram(b), h('b', full(b)));
    };
    const drawDots = () => { dots.replaceChildren(); for (let i = 0; i < per; i++) dots.append(h('i')); };
    const met = S.metronome({
      bpm: 60, steps: 4, click: true,
      onSchedule(_, t) { const k = n++; if (sound && k % per === 0) strum(CH[seq[(k / per) % seq.length]], 'D', t, 0.3); },
      onStep() {
        const k = vn++, beat = k % per;
        if (beat === 0) { show(k / per); if (k > 0) { changes++; count.textContent = changes; } }
        [...dots.children].forEach((d, i) => d.classList.toggle('on', i === beat));
      },
      onStop() { [...dots.children].forEach((d) => d.classList.remove('on')); play.textContent = '▶ Pornește'; S.store.set(K('changes'), S.store.get(K('changes'), 0) + changes); },
    });
    const play = h('button.btn.primary', { type: 'button', onclick: () => { if (!met.running) { n = 0; vn = 0; changes = 0; count.textContent = '0'; met.steps = per; show(0); } play.textContent = met.toggle() ? '■ Oprește' : '▶ Pornește'; } }, '▶ Pornește');
    const sel = h('select.input', { 'aria-label': 'Acorduri de exersat', onchange: () => { met.stop(); seq = CHANGE_SETS[+sel.value]; S.store.set(K('chg'), +sel.value); show(0); } },
      CHANGE_SETS.map((s, i) => h('option', { value: i }, s.map((c) => CH[c].ro).join(' → '))));
    sel.value = CHANGE_SETS.indexOf(seq);
    const perSel = h('select.input', { 'aria-label': 'Bătăi pe acord', onchange: () => { met.stop(); per = +perSel.value; drawDots(); } },
      h('option', { value: 4 }, '4 bătăi pe acord'), h('option', { value: 2 }, '2 bătăi pe acord'), h('option', { value: 8 }, '8 bătăi pe acord'));
    drawDots(); show(0);
    el.append(h('div.stage',
      h('div.row', h('label.field', 'Acorduri', sel), h('label.field', 'Durată', perSel)),
      h('div.row', { style: { gap: '28px', alignItems: 'flex-end' } }, now, next),
      h('div.row', dots, h('span.small.muted', 'Schimbări reușite în runda asta: '), count),
      h('div.row', play, tempo(60, (v) => (met.bpm = v), 40, 140), toggleBtn('Sunetul acordului', true, (v) => (sound = v))),
      h('p.muted.small', 'Lovește acordul pe timpul 1 (clicul ascuțit), împreună cu sunetul. În ultima bătaie, degetele pleacă deja spre acordul următor. Începe la 60 BPM și urcă doar când schimbarea iese curat.')));
  }

  function tuner(el) {
    let held = null, heldBtn = null;
    const stopHeld = () => { if (held) held.stop(); held = null; if (heldBtn) heldBtn.classList.remove('on'); heldBtn = null; };
    S.onLeave(stopHeld);
    let sustain = false;
    const grid = h('div.ukulele-tune');
    [0, 1, 2, 3].forEach((si) => {
      const b = h('button', { type: 'button', 'aria-label': 'Coarda ' + (4 - si) + ', ' + STR_RO[si] + ', ' + M.freq(OPEN[si]).toFixed(1) + ' hertzi', onclick: () => {
        const same = heldBtn === b; stopHeld();
        if (sustain) { if (same) return; held = A.tone(M.freq(OPEN[si]), { dur: null, partials: [1, 0.35, 0.12, 0.05], gain: 0.16, attack: 0.03, release: 0.2 }); heldBtn = b; b.classList.add('on'); }
        else { pluckString(si, 0, undefined, 0.6); flash(b, 'on', 500); }
      } }, h('small', 'coarda ' + (4 - si)), h('b', STR_RO[si]), h('small', STR_INT[si] + ' · ' + M.freq(OPEN[si]).toFixed(1) + ' Hz'));
      grid.append(b);
    });
    const dog = h('button.btn', { type: 'button', onclick: () => { stopHeld(); const t = A.now(); [0, 1, 2, 3].forEach((si, j) => { pluckString(si, 0, t + j * 0.55, 0.55); }); } }, '♪ „My dog has fleas”');
    el.append(h('div.stage',
      grid,
      h('div.row', dog, toggleBtn('Ton ținut', false, (v) => { sustain = v; stopHeld(); })),
      h('p.muted.small', 'Apasă pe o coardă, apoi ciupește aceeași coardă pe ukulele-le tău și întoarce cheia până când cele două sunete se contopesc, fără „bătăi” (un vuiet care pulsează). Cu „Ton ținut”, nota de referință sună continuu până apeși din nou.')));
  }

  function progression(el, syms, patId) {
    const measures = syms.map((s) => ({ c: [s] }));
    let pat = (PATTERNS.find((p) => p.id === patId) || PATTERNS[3]).p;
    const st = { chords: true, melody: false, click: true };
    const blocks = syms.map((s) => chordBlock(CH[s]));
    const player = makePlayer({
      measures: measures, bpm: 84, loop: true, countIn: true, pattern: () => pat, parts: () => st,
      onMeasure: (m) => blocks.forEach((b, i) => { b.style.opacity = m < 0 || i === m ? '1' : '.4'; }),
      onStop: () => play.reset(),
    });
    const play = playButton(() => player, ['▶ Cântă progresia în buclă', '■ Oprește']);
    const sel = h('select.input', { 'aria-label': 'Tipar de strumming', onchange: () => { pat = PATTERNS[+sel.value].p; } }, PATTERNS.map((p, i) => h('option', { value: i, selected: p.p === pat }, p.name)));
    sel.value = PATTERNS.findIndex((p) => p.p === pat);
    el.append(h('div.stage',
      h('div.row', { style: { gap: '20px', alignItems: 'flex-start' } }, blocks),
      h('div.row', play, tempo(84, (v) => (player.bpm = v), 50, 150), toggleBtn('Metronom', true, (v) => (st.click = v))),
      h('label.field', { style: { maxWidth: '340px' } }, 'Tipar', sel),
      h('p.muted.small', 'O măsură de numărătoare, apoi câte o măsură pe fiecare acord, la nesfârșit. Cântă odată cu redarea.')));
  }

  const FP = [
    { name: 'Urcare: corzile 4-3-2-1', p: [0, 1, 2, 3, 0, 1, 2, 3] },
    { name: 'Alternat: 4-2-3-1', p: [0, 2, 1, 3, 0, 2, 1, 3] },
    { name: 'Dus-întors: 4-3-2-1-2-3-2-1', p: [0, 1, 2, 3, 2, 1, 2, 3] },
  ];
  function fingerpick(el) {
    const FINGER = ['P', 'I', 'M', 'A'];
    const NAMES = ['P · deget mare', 'I · arătător', 'M · mijlociu', 'A · inelar'];
    let pi = 0;
    const seq = ['C', 'Am', 'F', 'G7'];
    const grid = h('div.ukulele-fp'), cellsBy = [];
    const chordLab = h('b.ukulele-big', 'Do');
    // rânduri: coarda 1 (La) sus, ca în tabulatură
    const build = () => {
      grid.replaceChildren(); cellsBy.length = 0;
      [3, 2, 1, 0].forEach((si) => {
        grid.append(h('div.lab', STR_RO[si] + ' — ' + FINGER[si]));
        for (let k = 0; k < 8; k++) { const c = h('i' + (FP[pi].p[k] === si ? '.x' : ''), FP[pi].p[k] === si ? FINGER[si] : ''); (cellsBy[k] = cellsBy[k] || {})[si] = c; grid.append(c); }
      });
    };
    let n = 0, vn = 0;
    const met = S.metronome({
      bpm: 70, steps: 8, stepsPerBeat: 2, click: false,
      onSchedule(step, t) { const k = n++; const c = CH[seq[Math.floor(k / 8) % 4]]; const si = FP[pi].p[step]; pluckString(si, c.f[si], t, 0.5); },
      onStep(step) {
        const k = vn++; chordLab.textContent = CH[seq[Math.floor(k / 8) % 4]].ro.replace(' minor', ' m');
        cellsBy.forEach((col, i) => Object.keys(col).forEach((si) => col[si].classList.toggle('on', i === step && FP[pi].p[step] === +si)));
      },
      onStop() { cellsBy.forEach((col) => Object.keys(col).forEach((si) => col[si].classList.remove('on'))); play.textContent = '▶ Pornește'; },
    });
    const play = h('button.btn.primary', { type: 'button', onclick: () => { if (!met.running) { n = 0; vn = 0; } play.textContent = met.toggle() ? '■ Oprește' : '▶ Pornește'; } }, '▶ Pornește');
    const sel = h('select.input', { 'aria-label': 'Tipar de fingerpicking', onchange: () => { met.stop(); pi = +sel.value; build(); } }, FP.map((p, i) => h('option', { value: i }, p.name)));
    build();
    el.append(h('div.stage',
      h('div.row', h('label.field', 'Tipar', sel), h('div.col', { style: { gap: '2px' } }, h('span.small.muted', 'Acord (Do → La m → Fa → Sol7)'), chordLab)),
      grid,
      h('div.row', play, tempo(70, (v) => (met.bpm = v), 40, 130)),
      h('p.muted.small', NAMES.join(' · ') + '. Fiecare deget are coarda lui și nu o părăsește. Mâna stângă ține acordul, câte o măsură pe fiecare.')));
  }

  function partsDemo(el) {
    const PARTS = [
      ['cap', 'Cap', 'Capătul gâtului; pe el stau cheile.'],
      ['chei', 'Chei', 'Patru mecanisme cu care întinzi sau slăbești corzile. Întinzi = sunet mai înalt.'],
      ['pragus', 'Prăguș', 'Bara albă de la capătul grifului: de aici începe partea care vibrează a corzii.'],
      ['grif', 'Grif cu taste', 'Suprafața pe care apeși corzile. Barele metalice (tastele) împart griful în semitonuri; apeși imediat în spatele tastei, nu pe ea.'],
      ['corzi', 'Corzi', 'Patru corzi din nailon sau fluorocarbon. Numărate de la podea în sus: 1 La, 2 Mi, 3 Do, 4 Sol.'],
      ['corp', 'Cutie de rezonanță', 'Corpul gol care amplifică sunetul. Fața (tabla) vibrează împreună cu corzile.'],
      ['rozeta', 'Rozetă', 'Gaura de rezonanță. Strumming-ul se face puțin mai spre gât, unde corzile sunt mai moi.'],
      ['calus', 'Căluș', 'Piesa lipită pe față în care sunt prinse corzile; transmite vibrația către cutie.'],
    ];
    const s = svg('svg', { viewBox: '0 0 560 190', class: 'ukulele-parts', role: 'img', 'aria-label': 'Desenul unui ukulele cu părțile lui' });
    const g = (p) => svg('g', { 'data-p': p }, s);
    const corp = g('corp');
    svg('path', { d: 'M168 95 C168 40 215 28 250 44 C268 52 282 52 300 40 C345 14 408 40 408 95 C408 150 345 176 300 150 C282 138 268 138 250 146 C215 162 168 150 168 95 Z', fill: '#b9803f', stroke: '#6b4521', 'stroke-width': 3 }, corp);
    const roz = g('rozeta');
    svg('circle', { cx: 262, cy: 95, r: 25, fill: '#14201e', stroke: '#e9d3a8', 'stroke-width': 3 }, roz);
    const grif = g('grif');
    svg('rect', { x: 62, y: 80, width: 180, height: 30, fill: '#3a2a1d', stroke: '#22170f', 'stroke-width': 1.5 }, grif);
    for (let i = 1; i <= 12; i++) { const x = 62 + 180 * (1 - Math.pow(2, -i / 12)) * 1.55; if (x < 240) svg('line', { x1: x, x2: x, y1: 80, y2: 110, stroke: '#c9c3b4', 'stroke-width': 1.6 }, grif); }
    const cap = g('cap');
    svg('path', { d: 'M60 78 L14 70 Q4 95 14 120 L60 112 Z', fill: '#8a5a2b', stroke: '#6b4521', 'stroke-width': 2 }, cap);
    const chei = g('chei');
    [[24, 66], [44, 69], [24, 124], [44, 121]].forEach((p) => { svg('ellipse', { cx: p[0], cy: p[1], rx: 7, ry: 5, fill: '#efe7d2', stroke: '#8d8672', 'stroke-width': 1.5 }, chei); });
    [[24, 82], [44, 86], [24, 108], [44, 104]].forEach((p) => { svg('circle', { cx: p[0], cy: p[1], r: 3, fill: '#d9d2bd' }, chei); });
    const pr = g('pragus');
    svg('rect', { x: 58, y: 79, width: 5, height: 32, fill: '#f6f1e3', stroke: '#8d8672' }, pr);
    const cal = g('calus');
    svg('rect', { x: 352, y: 74, width: 16, height: 42, rx: 3, fill: '#3a2a1d' }, cal);
    svg('rect', { x: 354, y: 78, width: 3, height: 34, fill: '#f6f1e3' }, cal);
    const corzi = g('corzi');
    [84, 91.3, 98.7, 106].forEach((y, i) => { const p = [[24, 82], [44, 86], [44, 104], [24, 108]][i]; svg('path', { d: 'M' + p[0] + ' ' + p[1] + ' L60 ' + y + ' L362 ' + y, fill: 'none', stroke: '#f6f1e3', 'stroke-width': i === 1 ? 1.8 : 1.3 }, corzi); });
    const info = h('p', { style: { minHeight: '3.2em' } }, 'Apasă pe o parte a instrumentului sau pe un nume din listă.');
    const chips = h('div.row');
    const pick = (id) => {
      const P = PARTS.find((p) => p[0] === id); if (!P) return;
      s.classList.add('sel');
      s.querySelectorAll('[data-p]').forEach((e) => e.classList.toggle('on', e.getAttribute('data-p') === id));
      [...chips.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.p === id)));
      info.replaceChildren(h('b', P[1] + '. '), P[2]);
      if (id === 'corzi') { const t = A.now(); [3, 2, 1, 0].forEach((si, j) => pluckString(si, 0, t + j * 0.25, 0.4)); }
    };
    PARTS.forEach((p) => chips.append(h('button.btn', { type: 'button', 'data-p': p[0], 'aria-pressed': 'false', onclick: () => pick(p[0]) }, p[1])));
    s.addEventListener('click', (e) => { const t = e.target.closest('[data-p]'); if (t) pick(t.getAttribute('data-p')); });
    el.append(h('div.stage', s, chips, info));
  }

  function openStringsDemo(el) {
    const cur = () => OPEN_CHORD;
    const zone = strumZone(cur);
    el.append(h('div.stage',
      h('p.muted.small', 'Corzile așa cum le vezi când te uiți în jos la instrument: Sol (coarda 4) e cea mai aproape de fața ta, La (coarda 1) cea mai aproape de podea. Trage peste ele de sus în jos, apoi de jos în sus.'),
      zone,
      h('div.row',
        h('button.btn.ukulele-arrowbtn', { type: 'button', 'aria-label': 'Strumming în jos', onclick: () => { strum(OPEN_CHORD, 'D'); zone.vibAll('D'); } }, '↓'),
        h('button.btn.ukulele-arrowbtn', { type: 'button', 'aria-label': 'Strumming în sus', onclick: () => { strum(OPEN_CHORD, 'U'); zone.vibAll('U'); } }, '↑'),
        h('span.muted.small', 'Ascultă: coarda Sol sună mai sus decât Do, deși e „deasupra”. Acesta e acordajul reentrant.'))));
  }

  function tabDemo(el, song, text) {
    const tab = tabView(song.notes, song.measures.length, song.pickup);
    const st = { chords: false, melody: true, click: true };
    const player = makePlayer({ measures: song.measures, melody: song.notes, bpm: 80, countIn: true, pattern: () => song.pattern, parts: () => st, onNote: (i) => tab.mark(i), onStop: () => play.reset() });
    const play = playButton(() => player, ['▶ Ascultă melodia', '■ Oprește']);
    el.append(h('div.card', h('h3', song.title + ' — tabulatură'), text && h('p.small.muted', text), tab,
      h('div.row', play, tempo(80, (v) => (player.bpm = v), 40, 140), toggleBtn('Metronom', true, (v) => (st.click = v)), toggleBtn('Cu acorduri', false, (v) => (st.chords = v)))));
  }

  /* ------------------------------------------------------------------ taburi */
  function renderPlay(el) {
    let chord = CH[S.store.get(K('chord'), 'C')] || CH.C;
    let showChord = true;
    const get = () => chord;
    const fb = fretboard(get), zone = strumZone(get);
    const diag = h('div');
    const QUICK = ['', 'C', 'Am', 'F', 'G', 'G7', 'Dm', 'Em', 'A7', 'D7'];
    const quick = h('div.row', { style: { gap: '6px' } });
    const sel = chordSelect(chord.sym || 'C', (v) => set(CH[v]));
    function set(c) {
      chord = c; S.store.set(K('chord'), c.sym);
      [...quick.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.c === c.sym)));
      if (c.sym) sel.value = c.sym;
      diag.replaceChildren(h('div.ukulele-chord', chordDiagram(c, true), h('b', full(c)), h('span.muted.small', chordNotes(c))));
      fb.refresh(showChord);
    }
    QUICK.forEach((s) => { const c = s ? CH[s] : OPEN_CHORD; quick.append(h('button.btn', { type: 'button', 'data-c': s, 'aria-pressed': 'false', title: full(c), onclick: () => { set(c); strum(c, 'D'); zone.vibAll('D'); } }, s ? c.ro.replace(' minor', ' m') : 'Libere')); });
    const doStrum = (d) => { strum(chord, d); zone.vibAll(d); };
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (k === 'j') doStrum('D'); else if (k === 'k') doStrum('U');
      else if (k >= '1' && k <= '4' && !e.repeat) { const si = 4 - +k; pluckString(si, chord.f[si], undefined, 0.5); }
    };
    document.addEventListener('keydown', onKey);
    S.onLeave(() => document.removeEventListener('keydown', onKey));

    el.append(
      h('div.stage',
        h('div.row', { style: { justifyContent: 'space-between' } },
          h('div', h('h3', 'Griful'), h('p.muted.small', 'Apasă pe orice poziție ca s-o auzi. Coarda 4 (Sol) e sus, ca atunci când te uiți în jos la instrumentul tău.')),
          h('div.row', toggleBtn('Nume de note', true, (v) => fb.classList.toggle('hide', !v)), toggleBtn('Arată acordul ales', true, (v) => { showChord = v; fb.refresh(v); }))),
        h('div.scroll-x', fb)),
      h('div.stage',
        h('div', h('h3', 'Strumming'), h('p.muted.small', 'Alege un acord, apoi trage cu degetul (sau cu mouse-ul apăsat) peste corzi, în jos și în sus. Mâna stângă „ține” acordul pentru tine.')),
        quick,
        h('div.ukulele-two',
          h('div.col', diag, h('label.field', 'Toate acordurile', sel)),
          h('div.col', zone,
            h('div.row',
              h('button.btn.ukulele-arrowbtn', { type: 'button', 'aria-label': 'Strumming în jos', onclick: () => doStrum('D') }, '↓'),
              h('button.btn.ukulele-arrowbtn', { type: 'button', 'aria-label': 'Strumming în sus', onclick: () => doStrum('U') }, '↑'),
              h('span.muted.small', { html: 'Tastatură: <kbd>J</kbd> jos, <kbd>K</kbd> sus, <kbd>1</kbd>–<kbd>4</kbd> ciupesc corzile 1–4.' }))))));
    set(chord);
  }

  function renderChords(el) {
    const FILTERS = [['', 'Toate'], ['maj', 'Majore'], ['min', 'Minore'], ['7', 'Cu septimă']];
    const grid = h('div.ukulele-chords'), bar = h('div.row');
    const draw = (f) => {
      [...bar.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === f)));
      grid.replaceChildren();
      CHORDS.filter((c) => !f || c.type === f).forEach((c) => grid.append(h('div.card',
        h('b', { style: { fontFamily: 'var(--font-display)', fontSize: '1.1rem' } }, c.ro), h('span.chip', c.label),
        chordDiagram(c),
        h('span.muted.small', chordNotes(c)),
        h('div.row', { style: { justifyContent: 'center', gap: '6px' } },
          h('button.btn', { type: 'button', 'aria-label': 'Ascultă acordul ' + full(c), onclick: () => strum(c, 'D') }, '↓ Ascultă'),
          h('button.btn', { type: 'button', 'aria-label': 'Ascultă pe rând notele acordului ' + full(c), onclick: () => arpeggio(c) }, 'Pe rând')))));
    };
    FILTERS.forEach((f) => bar.append(h('button.btn', { type: 'button', 'data-f': f[0], 'aria-pressed': 'false', onclick: () => draw(f[0]) }, f[1])));
    el.append(
      h('div.prose', h('p', { html: 'Cum citești o diagramă: liniile verticale sunt corzile, de la stânga la dreapta <b>4-3-2-1 = Sol, Do, Mi, La</b>; linia groasă de sus este prăgușul, iar liniile orizontale sunt tastele. Bulina arată unde apeși și cu ce deget (1 arătător, 2 mijlociu, 3 inelar, 4 degetul mic); cerculețul gol înseamnă coardă liberă. O bulină lungă este un barré: un singur deget culcat peste mai multe corzi.' })),
      bar, grid,
      h('p.muted.small', 'Sub fiecare diagramă sunt notele care sună pe corzile Sol · Do · Mi · La. Simbolurile internaționale: C = Do, D = Re, E = Mi, F = Fa, G = Sol, A = La, B = Si; „m” = minor.'));
    draw('');
  }

  function quiz(el) {
    let streak = 0, best = S.store.get(K('quizBest'), 0), answer = null;
    const diag = h('div'), opts = h('div.ukulele-quiz'), msg = h('p.small', ' '), score = h('span.num');
    const POOL = CHORDS.filter((c) => c.sym !== 'Am7');
    const sc = () => { score.textContent = 'Serie: ' + streak + ' · Record: ' + best; };
    const next = () => {
      answer = POOL[Math.floor(Math.random() * POOL.length)];
      const others = POOL.filter((c) => c !== answer).sort(() => Math.random() - 0.5).slice(0, 3);
      const all = others.concat(answer).sort(() => Math.random() - 0.5);
      diag.replaceChildren(chordDiagram(answer, true));
      opts.replaceChildren();
      all.forEach((c) => opts.append(h('button.btn', { type: 'button', onclick: (e) => {
        if (c === answer) { streak++; if (streak > best) { best = streak; S.store.set(K('quizBest'), best); } msg.className = 'small'; msg.style.color = '#7fd3a5'; msg.textContent = 'Corect: ' + full(answer) + ' = ' + chordNotes(answer); strum(answer, 'D'); sc(); next(); }
        else { streak = 0; msg.style.color = '#f19a8e'; msg.textContent = 'Nu, acela e alt acord. Mai încearcă.'; e.currentTarget.disabled = true; sc(); }
      } }, full(c))));
    };
    sc(); next();
    el.append(h('div.stage',
      h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Recunoaște acordul'), score),
      h('div.row', { style: { gap: '24px', alignItems: 'center' } }, diag, h('div.col', { style: { flex: '1 1 240px' } }, opts, msg)),
      h('div.row', h('button.btn', { type: 'button', onclick: () => strum(answer, 'D') }, '↓ Ascultă-l'), h('span.muted.small', 'Ce acord arată diagrama?'))));
  }

  function renderTrain(el) {
    el.append(h('div', h('h2', 'Schimbări de acord'), h('p.muted', 'Metronomul îți spune când să schimbi. Ține ritmul, chiar dacă acordul nu sună perfect.')));
    changeTrainer(el);
    el.append(h('div', h('h2', 'Tipare de strumming'), h('p.muted', 'Săgețile se aprind în ritm: ↓ în jos, ↑ în sus.')));
    strumTrainer(el);
    el.append(h('div', h('h2', 'Acordor'), h('p.muted', 'Tonuri de referință pentru acordajul standard Sol–Do–Mi–La.')));
    tuner(el);
    el.append(h('div', h('h2', 'Joc: ce acord e?'), h('p.muted', 'Învață diagramele pe de rost.')));
    quiz(el);
  }

  function renderSongs(el) {
    let cur = SONG[S.store.get(K('song'), 'jacques')] || SONGS[0];
    const bar = h('div.row'), box = h('div.col');
    let stopCur = null;
    const show = (s) => {
      // oprește redarea cântecului precedent
      if (stopCur) stopCur();
      cur = s; S.store.set(K('song'), s.id);
      [...bar.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === s.id)));
      box.replaceChildren();
      songView(box, s);
      const stopBtn = box.querySelector('.btn.primary');
      stopCur = () => { if (stopBtn && stopBtn.textContent.indexOf('Oprește') >= 0) stopBtn.click(); };
    };
    SONGS.forEach((s) => bar.append(h('button.btn', { type: 'button', 'data-s': s.id, 'aria-pressed': 'false', onclick: () => show(s) }, s.title)));
    el.append(h('p.muted', 'Patru piese din domeniul public. Acordurile sunt scrise deasupra versurilor, câte o căsuță pentru fiecare măsură de 4 bătăi.'), bar, box);
    show(cur);
  }

  /* ------------------------------------------------------------------ lecții */
  const lessons = [
    {
      id: 'cunoaste', title: 'Fă cunoștință cu ukulele-le', level: 1, minutes: 5,
      html: `<p>Ukulele-le este un instrument mic, cu patru corzi, apărut în Hawaii în anii 1880, după modelul unor chitare mici aduse de emigranți portughezi din Madeira. Are corzi moi din nailon, gâtul îngust și acorduri care se prind cu unul-două degete – de aceea este unul dintre cele mai prietenoase instrumente pentru început.</p>
<table><tr><th>Tip</th><th>Lungime totală</th><th>Acordaj</th><th>Caracter</th></tr>
<tr><td><b>Sopran</b></td><td>~53 cm</td><td>Sol-Do-Mi-La</td><td>cel clasic: sunet luminos, săltăreț</td></tr>
<tr><td><b>Concert</b></td><td>~58 cm</td><td>Sol-Do-Mi-La</td><td>puțin mai plin, taste mai late – comod pentru adulți</td></tr>
<tr><td><b>Tenor</b></td><td>~66 cm</td><td>Sol-Do-Mi-La</td><td>mai cald, preferat pentru solo</td></tr>
<tr><td><b>Bariton</b></td><td>~76 cm</td><td>Re-Sol-Si-Mi</td><td>ca primele patru corzi ale chitarei; alte digitații</td></tr></table>
<p>Cursul acesta este pentru <b>sopran și concert</b> (merge la fel și pe tenor). Tot ce înveți aici – acorduri, tabulaturi, ritmuri – este identic pe cele trei.</p>
<p class="note">Corzile se numără de la podea în sus: <b>1 = La</b> (cea mai de jos când ții instrumentul), <b>2 = Mi</b>, <b>3 = Do</b>, <b>4 = Sol</b> (cea mai aproape de fața ta).</p>`,
      demo: partsDemo,
    },
    {
      id: 'postura', title: 'Cum îl ții și cum scoți primul sunet', level: 1, minutes: 6,
      html: `<ul>
<li><b>Corpul instrumentului</b> stă lipit de piept, puțin sub coaste, strâns ușor cu antebrațul drept. Nu-l ține cu mâna stângă: ea trebuie să fie liberă să se miște pe grif.</li>
<li><b>Gâtul</b> urcă puțin, spre „ora 2”. Stând jos, poți sprijini corpul pe coapsa dreaptă. O curea ajută, dar nu e obligatorie.</li>
<li><b>Mâna stângă</b>: degetul mare stă în spatele gâtului, cam în dreptul arătătorului; degetele vin rotunjite, cu vârful pe coardă, chiar în spatele tastei. Palma nu atinge gâtul.</li>
<li><b>Mâna dreaptă</b>: lovește corzile nu deasupra rozetei, ci acolo unde gâtul se unește cu corpul – sunetul e mai dulce și corzile mai moi.</li>
<li><b>Umerii</b> jos, încheieturile drepte, fără încordare. Dacă te dor vârfurile degetelor după 10 minute, e normal: fă pauză și revino.</li></ul>
<p>Ukulele-le are <b>acordaj reentrant</b>: coarda 4 (Sol) nu este cea mai gravă, ci e acordată sus, între Mi și La. Cea mai gravă notă este Do de pe coarda 3. De aici vine sunetul lui compact și vesel.</p>`,
      demo: openStringsDemo,
    },
    {
      id: 'acordare', title: 'Acordarea: „My dog has fleas”', level: 1, minutes: 6,
      html: `<p>Un ukulele dezacordat sună fals oricât de bine ai pune degetele, iar corzile noi se lasă zilnic în prima săptămână. Acordează-l de fiecare dată când îl iei în mână.</p>
<table><tr><th>Coarda</th><th>Nota</th><th>Frecvență</th></tr>
<tr><td>4</td><td>Sol (G4)</td><td>392,0 Hz</td></tr><tr><td>3</td><td>Do (C4) – Do central</td><td>261,6 Hz</td></tr>
<tr><td>2</td><td>Mi (E4)</td><td>329,6 Hz</td></tr><tr><td>1</td><td>La (A4)</td><td>440,0 Hz</td></tr></table>
<p>Ciupite pe rând, de la coarda 4 la coarda 1, corzile libere cântă un mic motiv pe care ukuleliștii îl țin minte cu versul <b>„My dog has fleas”</b> (Sol–Do–Mi–La). Când motivul sună „ca în reclamă”, ești acordat.</p>
<ol><li>Pornește tonul de referință de mai jos și ciupește aceeași coardă.</li>
<li>Dacă sunetul tău e mai jos, întinde coarda; dacă e mai sus, slăbește-o.</li>
<li>Urcă întotdeauna <i>spre</i> notă: dacă ai depășit-o, coboară sub ea și urcă din nou. Așa ține acordajul mai bine.</li>
<li>Verificare fără aparat: coarda 3 apăsată pe tasta 4 = Mi (coarda 2 liberă); coarda 2 pe tasta 5 = La (coarda 1 liberă); coarda 2 pe tasta 3 = Sol (coarda 4 liberă).</li></ol>
<p class="note">Un acordor cu clemă (clip-on) costă puțin și e cel mai comod. Tonurile de aici te ajută să-ți formezi și urechea.</p>`,
      demo: tuner,
    },
    {
      id: 'do-lam', title: 'Primele acorduri: Do și La minor', level: 1, minutes: 8,
      html: `<p>Un <b>acord</b> înseamnă mai multe note cântate deodată. Pe ukulele ții o formă cu mâna stângă și treci cu dreapta peste toate cele patru corzi.</p>
<p><b>Do major (C)</b> – un singur deget: inelarul (degetul 3) pe coarda 1 (La), tasta 3. Celelalte trei corzi sună libere. Notele: Sol, Do, Mi, Do.</p>
<p><b>La minor (Am)</b> – tot un singur deget: mijlociul (degetul 2) pe coarda 4 (Sol), tasta 2. Notele: La, Do, Mi, La. Sună mai trist decât Do – asta e diferența dintre major și minor.</p>
<ul><li>Apasă cu vârful degetului, aproape de tastă, cât să sune curat – nu mai tare.</li>
<li>Ciupește corzile pe rând: dacă una sună înfundat, un deget o atinge din greșeală. Arcuiește-l mai mult.</li>
<li>De ce inelarul la Do? Pentru că arătătorul și mijlociul rămân libere pentru acordurile care urmează (Fa, Sol7).</li></ul>`,
      demo(el) { chordDemo(el, ['C', 'Am'], 'Apasă „↓ Acord” ca să auzi cum trebuie să sune, apoi „Pe rând” ca să compari coardă cu coardă cu instrumentul tău.'); },
    },
    {
      id: 'fa-sol7', title: 'Fa și Sol7: trei acorduri, zeci de cântece', level: 1, minutes: 8,
      html: `<p><b>Fa major (F)</b> – două degete: arătătorul (1) pe coarda 2 (Mi), tasta 1 și mijlociul (2) pe coarda 4 (Sol), tasta 2. Observă: e La minor plus arătătorul. Notele: La, Do, Fa, La.</p>
<p><b>Sol7 (G7)</b> – trei degete în triunghi: arătătorul (1) pe coarda 2, tasta 1; mijlociul (2) pe coarda 3, tasta 2; inelarul (3) pe coarda 1, tasta 2. Notele: Sol, Re, Fa, Si. Sol7 „cere” să fie urmat de Do – ascultă-le unul după altul.</p>
<p>Do, Fa și Sol7 sunt cele trei acorduri principale ale tonalității Do major (treptele I, IV și V7). Cu ele poți acompania o mulțime de cântece populare, colinde și cântece de copii.</p>
<p class="note">Truc: între Fa și Sol7 arătătorul rămâne pe loc (coarda 2, tasta 1). E „degetul-ancoră” – nu-l ridica.</p>`,
      demo(el) { chordDemo(el, ['F', 'G7', 'C']); },
    },
    {
      id: 'sol-rem-mim', title: 'Sol, Re minor și Mi minor', level: 1, minutes: 9,
      html: `<p><b>Sol major (G)</b> – arătătorul (1) pe coarda 3, tasta 2; mijlociul (2) pe coarda 1, tasta 2; inelarul (3) pe coarda 2, tasta 3. Notele: Sol, Re, Sol, Si. Forma seamănă cu Re major de la chitară. E primul acord mai incomod: pune degetele unul câte unul, apoi încearcă să le așezi deodată.</p>
<p><b>Re minor (Dm)</b> – pornești de la Fa și adaugi inelarul (3) pe coarda 3, tasta 2. Adică: mijlociul pe coarda 4 tasta 2, inelarul pe coarda 3 tasta 2, arătătorul pe coarda 2 tasta 1. Notele: La, Re, Fa, La.</p>
<p><b>Mi minor (Em)</b> – o scară pe trei corzi: arătătorul (1) pe coarda 1, tasta 2; mijlociul (2) pe coarda 2, tasta 3; inelarul (3) pe coarda 3, tasta 4. Coarda 4 rămâne liberă. Notele: Sol, Mi, Sol, Si.</p>
<p>Cu acestea ai cele șapte acorduri de bază ale începătorului: <b>Do, La minor, Fa, Sol, Sol7, Re minor, Mi minor</b>. Le găsești pe toate, alături de multe altele, în tabul „Acorduri”.</p>`,
      demo(el) { chordDemo(el, ['G', 'Dm', 'Em']); },
    },
    {
      id: 'strumming', title: 'Strumming cu arătătorul și „island strum”', level: 1, minutes: 10,
      html: `<p>Pe ukulele nu ai nevoie de pană. Ține mâna dreaptă relaxată, ca și cum ai scutura apa de pe degete, cu arătătorul puțin întins:</p>
<ul><li><b>În jos (↓)</b>: lovești corzile cu <b>unghia</b> arătătorului, de la Sol spre La.</li>
<li><b>În sus (↑)</b>: revii cu <b>pulpa</b> degetului, atingând mai ales corzile de jos.</li>
<li>Mișcarea vine din rotația încheieturii, nu din cot. Brațul ține instrumentul, mâna dansează.</li></ul>
<p>Numără cu voce tare <b>„1 și 2 și 3 și 4 și”</b>. Mâna coboară pe cifre și urcă pe „și” – mereu, ca un pendul. Tiparele diferite apar doar din faptul că unele mișcări ating corzile, iar altele trec prin aer.</p>
<p>Cel mai cunoscut tipar de ukulele este <b>island strum</b>: <b>jos, jos-sus, sus-jos-sus</b>.</p>
<table><tr><th>1</th><th>și</th><th>2</th><th>și</th><th>3</th><th>și</th><th>4</th><th>și</th></tr>
<tr><td>↓</td><td></td><td>↓</td><td>↑</td><td></td><td>↑</td><td>↓</td><td>↑</td></tr></table>
<p>Locul delicat este timpul 3: mâna coboară fără să atingă corzile. Exersează întâi „Numai în jos”, apoi „Jos, jos-sus”, și abia apoi island strum, rar, cu metronomul.</p>`,
      demo(el) { strumTrainer(el, 'island'); },
    },
    {
      id: 'schimbari', title: 'Schimbarea acordurilor fără pauză', level: 2, minutes: 10,
      html: `<p>Greul la început nu e acordul în sine, ci trecerea de la unul la altul <b>la timp</b>. Câteva reguli care scurtează mult drumul:</p>
<ul><li><b>Ritmul are prioritate.</b> Mâna dreaptă nu se oprește niciodată. Mai bine un acord incomplet la timp decât unul perfect cu întârziere.</li>
<li><b>Degete-ancoră.</b> Caută ce rămâne pe loc: La minor → Fa (mijlociul stă), Fa → Sol7 (arătătorul stă), Fa → Re minor (adaugi doar inelarul).</li>
<li><b>Pleacă mai devreme.</b> Pe ultimul „și” al măsurii, degetele se ridică deja; corzile libere care se aud o clipă nu deranjează pe nimeni.</li>
<li><b>Mută forma, nu degetele.</b> Privește acordul ca pe o singură formă pe care o așezi dintr-o mișcare.</li>
<li><b>Un minut pe pereche.</b> Alege două acorduri și numără câte schimbări curate faci într-un minut. Notează și încearcă să-ți bați recordul a doua zi.</li></ul>
<p>În exercițiul de mai jos, fiecare acord ține 4 bătăi. Lovește o singură dată pe timpul 1 și folosește restul măsurii ca să pregătești acordul următor. Când merge, treci la 2 bătăi pe acord.</p>`,
      demo(el) { changeTrainer(el, 0); },
    },
    {
      id: 'progresie', title: 'Do – La minor – Fa – Sol: progresia cu sute de cântece', level: 2, minutes: 10,
      html: `<p>Pune la rând patru acorduri pe care le știi deja: <b>Do – La minor – Fa – Sol</b>, câte o măsură fiecare, și repetă. Este progresia <b>I–vi–IV–V</b>, supranumită „progresia anilor ’50”: pe ea sunt construite „Stand by Me”, „Blue Moon”, „Earth Angel”, „Every Breath You Take” și sute de alte cântece.</p>
<p>De ce sună atât de firesc? Acordurile vecine au note comune: Do și La minor împart Do și Mi; La minor și Fa împart La și Do. Doar Sol aduce tensiune, iar aceasta se rezolvă când bucla se întoarce la Do.</p>
<ul><li>Începe cu o singură lovitură în jos pe fiecare timp.</li>
<li>Apoi treci la island strum: tiparul întreg o dată pe fiecare acord.</li>
<li>Poți înlocui Sol cu Sol7 – e mai ușor de prins venind din Fa și sună la fel de bine.</li>
<li>Rotește aceleași acorduri și obții <b>Do – Sol – La minor – Fa</b> (I–V–vi–IV), cealaltă progresie pe care stă jumătate din muzica pop.</li></ul>`,
      demo(el) { progression(el, ['C', 'Am', 'F', 'G'], 'island'); },
    },
    {
      id: 'tabulatura', title: 'Tabulatura pe 4 linii și prima melodie', level: 2, minutes: 10,
      html: `<p><b>Tabulatura</b> (tab) îți arată <i>unde</i> pui degetul, nu ce notă cânți. Are patru linii, câte una pentru fiecare coardă:</p>
<ul><li>Linia de <b>sus</b> este coarda 1 (La), cea de <b>jos</b> este coarda 4 (Sol). E „pe dos” față de cum ții instrumentul – ca și cum l-ai culca pe genunchi cu corzile în sus.</li>
<li><b>Cifra</b> este tasta: 0 = coardă liberă, 1 = prima tastă, 3 = a treia.</li>
<li>Se citește de la stânga la dreapta; barele verticale despart măsurile.</li>
<li>Cifre una sub alta = se cântă deodată (un acord).</li></ul>
<p>Melodia se cântă ciupind cu degetul mare (sau cu arătătorul) câte o singură coardă. Mâna stângă folosește regula „un deget pe tastă”: arătătorul pentru tasta 1, mijlociul pentru 2, inelarul pentru 3.</p>
<p>Prima ta melodie: tema <b>„Odă bucuriei”</b> de Beethoven. Are numai cinci note, toate pe corzile 3 și 2: Do (coarda 3 liberă), Re (coarda 3, tasta 2), Mi (coarda 2 liberă), Fa (coarda 2, tasta 1), Sol (coarda 2, tasta 3).</p>`,
      demo(el) { tabDemo(el, SONG.oda, 'Nota care se aude este încercuită. Cântă întâi fără redare, rar, apoi împreună cu ea.'); },
    },
    {
      id: 'fingerpicking', title: 'Fingerpicking simplu', level: 2, minutes: 9,
      html: `<p>În loc să lovești toate corzile deodată, le ciupești una câte una în timp ce mâna stângă ține acordul. Rezultă un acompaniament delicat, ca de harpă – potrivit pentru cântece lente.</p>
<p>Fiecare deget al mâinii drepte primește o coardă:</p>
<ul><li><b>P</b> – degetul mare (police) → coarda 4 (Sol)</li>
<li><b>I</b> – arătătorul (index) → coarda 3 (Do)</li>
<li><b>M</b> – mijlociul → coarda 2 (Mi)</li>
<li><b>A</b> – inelarul (anular) → coarda 1 (La)</li></ul>
<p>Degetul mare ciupește în jos, celelalte ciupesc în sus, spre palmă, din ultima falangă. Mâna stă nemișcată deasupra corzilor; se mișcă doar degetele.</p>
<p>Primul tipar: <b>P–I–M–A</b>, opt note egale pe măsură (de două ori). Datorită acordajului reentrant, „urcarea” 4-3-2-1 nu sună ca o scară, ci ca un mic motiv legănat – farmecul ukulele-lui.</p>`,
      demo: fingerpick,
    },
    {
      id: 'piesa', title: 'Prima piesă completă: „Oh! Susanna”', level: 2, minutes: 15,
      html: `<p>E timpul să pui totul laolaltă. <b>„Oh! Susanna”</b>, compus de Stephen Foster în 1848, este de mult în domeniul public și folosește exact acordurile învățate: <b>Do, Fa și Sol7</b>.</p>
<ol><li><b>Acompaniamentul.</b> Cântă acordurile cu tiparul „jos, jos-sus” (↓ ↓↑ ↓ ↓↑). Urmărește căsuțele: fiecare e o măsură de 4 bătăi. În măsurile cu două acorduri (Do Sol7), schimbi la jumătate, pe timpul 3.</li>
<li><b>Melodia.</b> Deschide tabulatura. Toate notele sunt pe primele trei taste: Do și Re pe coarda 3, Mi, Fa și Sol pe coarda 2, La pe coarda 1 liberă.</li>
<li><b>Împreună.</b> Oprește „Melodie” și cântă tu melodia peste acompaniament; apoi invers: oprește „Acompaniament” și ține tu acordurile în timp ce asculți melodia. La final, cântă și fredonează în același timp.</li></ol>
<p class="note">Începe la un tempo mic (70–80 BPM). Viteza vine singură; ritmul egal, nu.</p>`,
      demo(el) { songView(el, SONG.susanna, { openTab: true }); },
    },
  ];

  S.register({
    id: 'ukulele',
    name: 'Ukulele',
    family: 'Coarde',
    tagline: 'Patru corzi, acorduri cu un singur deget și island strum.',
    intro: 'Ukulele sopran și concert, acordaj Sol–Do–Mi–La. De la primul acord cu un singur deget până la cântece întregi cu acompaniament și melodie.',
    lessons: lessons,
    tabs: [
      { id: 'instrument', label: 'Cântă', render: renderPlay },
      { id: 'acorduri', label: 'Acorduri', render: renderChords },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'cantece', label: 'Cântece', render: renderSongs },
    ],
  });

  // expus doar pentru verificări automate
  S._ukulele = { CHORDS: CHORDS, SONGS: SONGS, OPEN: OPEN };
})();
