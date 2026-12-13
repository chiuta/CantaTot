/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul Balalaică (balalaica prima, acordaj Mi-Mi-La = E4 E4 A4). */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const K = (k) => 'balalaika.' + k;

  /* ------------------------------------------------------------------ date */
  // Corzile (de la stânga la dreapta în diagrame / de sus în jos pe grif): 1 = Mi, 2 = Mi, 3 = La.
  const OPEN = [64, 64, 69];
  const STR_NAME = ['Mi (E4)', 'Mi (E4)', 'La (A4)'];
  const FRETS = 12;
  const ro = (m) => M.ro(m);

  // [simbol, nume, taste pe corzile 1-2-3, notă despre completitudine]
  // Toate formele sunt CALCULATE din acordaj și verificate prin script (note doar din acord).
  const CHORDS = [
    { sym: 'Em', ro: 'Mi minor', f: [0, 3, 2], pcs: [4, 7, 11], note: 'Completă: Mi Sol Si.' },
    { sym: 'E', ro: 'Mi major', f: [0, 4, 2], pcs: [4, 8, 11], note: 'Completă: Mi Sol♯ Si.' },
    { sym: 'Am', ro: 'La minor', f: [5, 0, 3], pcs: [9, 0, 4], note: 'Completă: La Mi Do (coarda 1 pe tasta 5, coarda 3 pe tasta 3).' },
    { sym: 'A', ro: 'La major', f: [0, 5, 4], pcs: [9, 1, 4], note: 'Completă: Mi La Do♯.' },
    { sym: 'Dm', ro: 'Re minor', f: [1, 5, 5], pcs: [2, 5, 9], note: 'Completă: Fa La Re.' },
    { sym: 'D', ro: 'Re major', f: [2, 5, 5], pcs: [2, 6, 9], note: 'Completă: Fa♯ La Re.' },
    { sym: 'C', ro: 'Do major', f: [0, 3, 3], pcs: [0, 4, 7], note: 'Completă: Mi Sol Do.' },
    { sym: 'E7', ro: 'Mi7', f: [0, 4, 5], pcs: [4, 8, 11, 2], note: 'Simplificată: Mi Sol♯ Re (fără cvinta Si).' },
    { sym: 'B7', ro: 'Si7', f: [2, 5, 2], pcs: [11, 3, 6, 9], note: 'Incompletă: Fa♯ La Si (lipsește terța Re♯; sună ca un Si7 „gol”).' },
  ];
  const CH = {};
  CHORDS.forEach((c) => (CH[c.sym] = c));
  const OPEN_CH = { sym: '·', ro: 'Corzi libere', f: [0, 0, 0], pcs: [4, 9], note: 'Mi Mi La: două note la distanță de cvartă. Nu e acord major sau minor (nu are terță).' };
  const chordMidis = (c) => c.f.map((f, i) => OPEN[i] + f);
  const chordNames = (c) => chordMidis(c).map(ro).join(' ');
  const fretStr = (c) => c.f.join('-');

  const PATTERNS = [
    { id: 'jos', name: 'Numai în jos', p: 'D-D-D-D-' },
    { id: 'josus', name: 'Jos-sus pe optimi', p: 'DUDUDUDU' },
    { id: 'ritm', name: 'Jos, jos-sus, jos, jos-sus', p: 'D-DUD-DU' },
  ];
  const COUNT = ['1', 'și', '2', 'și', '3', 'și', '4', 'și'];

  /* ------------------------------------------------------------------ sunet */
  const BAL = { dur: 0.9, bright: 0.95 };
  function pluckFret(si, fret, when, gain) {
    return A.pluck(M.freq(OPEN[si] + fret), { when: when, dur: BAL.dur, bright: BAL.bright, gain: gain == null ? 0.45 : gain });
  }
  function pluckMidi(m, when, gain) {
    return A.pluck(M.freq(m), { when: when, dur: BAL.dur, bright: BAL.bright, gain: gain == null ? 0.5 : gain });
  }
  // Rasgueado cu degetul arătător: în jos = corzile 1→3, în sus = 3→1 (mai încet)
  function strum(chord, dir, when, gain) {
    const t = when || A.now(), g = gain == null ? 0.34 : gain;
    const order = dir === 'U' ? [2, 1, 0] : [0, 1, 2];
    order.forEach((si, j) => pluckFret(si, chord.f[si], t + j * 0.012, dir === 'U' ? g * 0.75 : g));
  }
  const click = (t, accent) => A.tone(accent ? 1568 : 1046, { when: t, dur: 0.03, type: 'square', gain: 0.08, release: 0.03 });

  // Tremolo: atac rapid repetat al aceleiași note. Returnează {stop, setRate}
  function startTremolo(getMidi, rate, gain) {
    let r = rate, stopped = false, timer = null;
    const hit = () => { if (stopped) return; pluckMidi(getMidi(), A.now(), gain == null ? 0.3 : gain); };
    const loop = () => { hit(); timer = setTimeout(loop, 1000 / r); };
    loop();
    const ctl = { stop() { stopped = true; clearTimeout(timer); }, setRate(x) { r = x; } };
    S.onLeave(ctl.stop);
    return ctl;
  }

  /* ------------------------------------------------------------------ CSS */
  function injectCss() {
    if (document.getElementById('balalaika-css')) return;
    const st = document.createElement('style'); st.id = 'balalaika-css';
    st.textContent = `
.balalaika-neck { display: grid; gap: 0; min-width: 640px; }
.balalaika-nrow { display: grid; grid-template-columns: 56px repeat(${FRETS}, minmax(44px, 1fr)); align-items: stretch; }
.balalaika-nrow.head span { text-align: center; font-size: .75rem; color: #9db0aa; padding: 2px 0; }
.balalaika-slab { display: flex; align-items: center; font-size: .78rem; color: #9db0aa; padding-right: 6px; }
.balalaika-cell { position: relative; min-height: 44px; border: 0; border-left: 2px solid #5b6b66; background: transparent; color: #d9e2dd; cursor: pointer; font: inherit; font-size: .78rem; padding: 0; }
.balalaika-cell:first-of-type { border-left: 0; }
.balalaika-cell::before { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: 2px; background: #c9d3ce; opacity: .8; }
.balalaika-cell.nut { border-left: 5px solid #e0a443; }
.balalaika-cell:hover { background: rgba(224,164,67,.12); }
.balalaika-cell:focus-visible { outline: 2px solid #e0a443; outline-offset: -2px; }
.balalaika-cell .dot { position: relative; z-index: 1; display: inline-flex; align-items: center; justify-content: center; min-width: 28px; height: 28px; border-radius: 14px; font-weight: 700; }
.balalaika-cell.mark .dot { background: #e0a443; color: #14201e; }
.balalaika-cell.good .dot { background: #5fbf8a; color: #14201e; }
.balalaika-cell.bad .dot { background: #e0705f; color: #14201e; }
.balalaika-cell.ring .dot { box-shadow: 0 0 0 3px rgba(224,164,67,.55); }
.balalaika-cell.flash .dot { background: #e0a443; color: #14201e; }
.balalaika-dia { display: inline-grid; grid-template-columns: repeat(3, 34px); grid-auto-rows: 26px; gap: 0; position: relative; padding: 4px 6px; }
.balalaika-dia i { border-left: 2px solid var(--ink); border-bottom: 2px solid var(--line); position: relative; }
.balalaika-dia i:nth-child(3n) { }
.balalaika-dia i.o::after { content: ''; position: absolute; left: -7px; top: 5px; width: 10px; height: 10px; border: 2px solid var(--ink); border-radius: 50%; background: var(--paper); }
.balalaika-dia i.x::after { content: ''; position: absolute; left: -8px; top: 3px; width: 14px; height: 14px; border-radius: 50%; background: var(--spruce); }
.balalaika-dia i.top { border-bottom: 4px solid var(--ink); }
.balalaika-dia-wrap { display: inline-flex; flex-direction: column; align-items: center; gap: 4px; }
.balalaika-dia-wrap small { color: var(--muted); }
.balalaika-pat { display: flex; gap: 4px; flex-wrap: wrap; }
.balalaika-pat span { min-width: 34px; text-align: center; padding: 6px 4px; border-radius: 6px; border: 1px solid var(--line); background: var(--surface); font-weight: 700; }
.balalaika-pat span.on { background: var(--brass-soft); border-color: var(--brass); }
.balalaika-pat small { display: block; font-weight: 400; color: var(--muted); font-size: .7rem; }
.balalaika-big { font-family: var(--font-display); font-size: 2.2rem; line-height: 1.1; }
.balalaika-tab { display: flex; flex-wrap: wrap; gap: 6px; }
.balalaika-tab .n { min-width: 40px; padding: 6px 4px; text-align: center; border: 1px solid var(--line); border-radius: 6px; background: var(--surface); font-weight: 700; }
.balalaika-tab .n small { display: block; font-weight: 400; color: var(--muted); font-size: .68rem; }
.balalaika-tab .n.on { background: var(--brass-soft); border-color: var(--brass); }
.balalaika-bar { height: 14px; background: var(--line); border-radius: 7px; overflow: hidden; }
.balalaika-bar > div { height: 100%; background: var(--spruce); width: 0; }
.balalaika-pad { min-height: 96px; font-size: 1.1rem; }
.balalaika-opts { display: flex; flex-wrap: wrap; gap: 8px; }
`;
    document.head.append(st);
  }

  /* ------------------------------------------------------------------ widget: grif */
  // opts: {names, onPress(si, fret, midi)}; returnează element cu .mark(si,f,cls), .clear(), .setNames(bool)
  function makeNeck(opts) {
    opts = opts || {};
    let names = !!opts.names;
    const cells = [];
    const head = h('div.balalaika-nrow.head', h('span', ''));
    for (let f = 0; f < FRETS + 1; f++) { if (f === 0) head.append(h('span', 'liber')); else head.append(h('span', String(f))); }
    head.style.gridTemplateColumns = '56px repeat(' + (FRETS + 1) + ', minmax(44px, 1fr))';
    const neck = h('div.balalaika-neck', head);
    neck.style.minWidth = '700px';
    for (let si = 0; si < 3; si++) {
      const row = h('div.balalaika-nrow');
      row.style.gridTemplateColumns = '56px repeat(' + (FRETS + 1) + ', minmax(44px, 1fr))';
      row.append(h('div.balalaika-slab', 'Coarda ' + (si + 1)));
      cells[si] = [];
      for (let f = 0; f <= FRETS; f++) {
        const midi = OPEN[si] + f;
        const c = h('button.balalaika-cell' + (f === 0 ? '.nut' : ''), {
          type: 'button', 'aria-label': 'Coarda ' + (si + 1) + ', tasta ' + f + ', ' + ro(midi),
          onpointerdown: (e) => { e.preventDefault(); press(si, f); },
          onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(si, f); } },
        }, h('span.dot'));
        cells[si][f] = c; row.append(c);
      }
      neck.append(row);
    }
    function label(si, f) { const d = cells[si][f].firstChild; d.textContent = names ? ro(OPEN[si] + f) : (cells[si][f].classList.contains('mark') ? String(f) : ''); }
    function press(si, f) {
      const midi = OPEN[si] + f;
      pluckMidi(midi, A.now(), 0.5);
      const c = cells[si][f]; c.classList.add('flash'); setTimeout(() => c.classList.remove('flash'), 220);
      if (opts.onPress) opts.onPress(si, f, midi);
    }
    const api = {
      el: h('div.scroll-x', neck),
      cells, press,
      clear() { cells.forEach((r) => r.forEach((c, f) => { c.classList.remove('mark', 'good', 'bad', 'ring'); })); this.relabel(); },
      mark(si, f, cls) { cells[si][f].classList.add(cls || 'mark'); label(si, f); },
      relabel() { for (let si = 0; si < 3; si++) for (let f = 0; f <= FRETS; f++) label(si, f); },
      setNames(v) { names = !!v; this.relabel(); },
    };
    api.relabel();
    return api;
  }

  /* ------------------------------------------------------------------ widget: diagramă de acord */
  function diagram(c) {
    const maxF = Math.max(5, ...c.f);
    const d = h('div.balalaika-dia');
    for (let r = 0; r <= maxF; r++) {
      for (let si = 0; si < 3; si++) {
        const cell = h('i' + (r === 0 ? '.top' : ''));
        if (r === 0 && c.f[si] === 0) cell.classList.add('o');
        if (r > 0 && c.f[si] === r) cell.classList.add('x');
        d.append(cell);
      }
    }
    d.style.gridAutoRows = '26px';
    const rows = maxF + 1;
    d.style.gridTemplateRows = 'repeat(' + rows + ', 26px)';
    return h('div.balalaika-dia-wrap', d, h('small', 'coardele 1 · 2 · 3, tastele 1–' + maxF));
  }

  /* ------------------------------------------------------------------ widget: acord + strumming */
  function chordCard(c, onPlay) {
    const mid = chordMidis(c);
    return h('div.card', { style: { minWidth: '210px' } },
      h('div.row', { style: { justifyContent: 'space-between', alignItems: 'baseline' } }, h('b', c.ro), h('span.chip', c.sym)),
      diagram(c),
      h('p.small.muted', 'Tastele: ', h('b.num', fretStr(c)), ' · note: ', chordNames(c)),
      h('p.small', c.note),
      h('div.row',
        h('button.btn', { type: 'button', onclick: () => { strum(c, 'D'); onPlay && onPlay(); } }, 'Jos'),
        h('button.btn', { type: 'button', onclick: () => { strum(c, 'U'); onPlay && onPlay(); } }, 'Sus'),
        h('button.btn', { type: 'button', onclick: () => { const t = A.now(); mid.forEach((m, i) => pluckMidi(m, t + i * 0.28, 0.45)); } }, 'Pe rând')));
  }

  // Strumming cu metronom: acord + pattern
  function strumTrainer(root, opts) {
    opts = opts || {};
    const chord = { c: opts.chord || CH.Em };
    let pat = PATTERNS[0], cur = -1;
    const sel = h('select.input', { 'aria-label': 'Acord', onchange: () => { chord.c = sel.value === '·' ? OPEN_CH : CH[sel.value]; showDia(); } },
      [OPEN_CH].concat(CHORDS).map((c) => h('option', { value: c.sym, selected: c === chord.c }, c.sym === '·' ? 'Corzi libere' : c.ro + ' (' + c.sym + ')')));
    const patSel = h('select.input', { 'aria-label': 'Ritm', onchange: () => { pat = PATTERNS.find((p) => p.id === patSel.value); buildPat(); } },
      PATTERNS.map((p) => h('option', { value: p.id }, p.name)));
    const patEl = h('div.balalaika-pat'), diaBox = h('div');
    function buildPat() {
      patEl.replaceChildren(...[...pat.p].map((ch, i) => h('span', ch === '-' ? '·' : ch === 'D' ? '↓' : '↑', h('small', COUNT[i]))));
      cur = -1;
    }
    function showDia() { diaBox.replaceChildren(diagram(chord.c)); }
    const bpmLabel = h('span.num', '80 BPM');
    const m = S.metronome({
      bpm: 80, steps: 8, stepsPerBeat: 2,
      onSchedule(step, time) {
        const ch = pat.p[step % 8];
        if (step % 2 === 0) click(time, step === 0);
        if (ch === 'D' || ch === 'U') strum(chord.c, ch, time, 0.3);
      },
      onStep(step) { [...patEl.children].forEach((e, i) => e.classList.toggle('on', i === step)); },
      onStop() { [...patEl.children].forEach((e) => e.classList.remove('on')); btn.textContent = 'Pornește'; btn.setAttribute('aria-pressed', 'false'); },
    });
    const btn = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => { const on = m.toggle(); if (on) { btn.textContent = 'Oprește'; btn.setAttribute('aria-pressed', 'true'); } } }, 'Pornește');
    const range = h('input', { type: 'range', min: 50, max: 140, value: 80, 'aria-label': 'Tempo', oninput: () => { m.bpm = +range.value; bpmLabel.textContent = m.bpm + ' BPM'; } });
    S.onLeave(m.stop);
    buildPat(); showDia();
    root.append(h('div.card.col',
      h('div.row', h('label.field', 'Acord ', sel), h('label.field', 'Ritm ', patSel)),
      h('div.row', { style: { alignItems: 'center', gap: '16px' } }, diaBox, h('div.col', patEl, h('p.small.muted', 'Săgeata în jos = lovitura de jos în sus pe corzi (↓), în sus = înapoi (↑). Punctul = pauză.'))),
      h('div.row', btn, range, bpmLabel)));
  }

  /* ------------------------------------------------------------------ widget: tremolo */
  function tremoloWidget(root) {
    let ctl = null, down = false;
    const rateLbl = h('span.num', '10 lovituri/s');
    const range = h('input', { type: 'range', min: 4, max: 18, value: 10, 'aria-label': 'Viteza tremolo', oninput: () => { rateLbl.textContent = range.value + ' lovituri/s'; ctl && ctl.setRate(+range.value); } });
    const sel = h('select.input', { 'aria-label': 'Nota' }, [['Mi (E4)', 64], ['Sol♯ (G♯4)', 68], ['La (A4)', 69], ['Si (B4)', 71]].map((o, i) => h('option', { value: o[1], selected: i === 0 }, o[0])));
    const btn = h('button.btn.primary.balalaika-pad', { type: 'button', 'aria-pressed': 'false' }, 'Ține apăsat pentru tremolo');
    const stop = () => { if (ctl) { ctl.stop(); ctl = null; } down = false; btn.setAttribute('aria-pressed', 'false'); btn.textContent = 'Ține apăsat pentru tremolo'; };
    const go = () => { if (down) return; down = true; btn.setAttribute('aria-pressed', 'true'); btn.textContent = 'Tremolo…'; ctl = startTremolo(() => +sel.value, +range.value, 0.28); };
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); go(); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, stop));
    btn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); go(); } });
    btn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') stop(); });
    S.onLeave(stop);
    root.append(h('div.card.col', h('div.row', h('label.field', 'Nota ', sel), h('label.field', 'Viteza ', range), rateLbl), btn,
      h('p.small.muted', 'Tremolo = aceeași notă repetată foarte repede. Mâna dreaptă face mișcări mici, rapide, jos-sus, din încheietură.')));
  }

  /* ------------------------------------------------------------------ widget: schimbarea acordurilor */
  const PROGS = [
    { name: 'Mi – Mi minor (un singur deget se mută)', ch: ['E', 'Em'] },
    { name: 'Mi – La (tastele 0-4-2 → 0-5-4)', ch: ['E', 'A'] },
    { name: 'Mi minor – La minor – Re – Mi', ch: ['Em', 'Am', 'D', 'E'] },
  ];
  function changer(root) {
    let prog = PROGS[0], idx = 0, beat = 0, changes = 0;
    const sel = h('select.input', { 'aria-label': 'Progresie', onchange: () => { prog = PROGS[+sel.value]; idx = 0; show(); } }, PROGS.map((p, i) => h('option', { value: i }, p.name)));
    const nowBox = h('div'), nextEl = h('div.balalaika-big'), info = h('p.muted.small');
    function show() {
      const c = CH[prog.ch[idx % prog.ch.length]], n = CH[prog.ch[(idx + 1) % prog.ch.length]];
      nowBox.replaceChildren(diagram(c));
      nextEl.textContent = c.sym;
      info.textContent = 'Acum: ' + c.ro + ' (' + fretStr(c) + ') · următorul: ' + n.ro + ' (' + fretStr(n) + ') · schimbări: ' + changes;
    }
    const m = S.metronome({
      bpm: 60, steps: 4,
      onSchedule(step, time) { click(time, step === 0); strum(CH[prog.ch[idx % prog.ch.length]], step % 2 ? 'U' : 'D', time, 0.3); },
      onStep(step) { beat = step; if (step === 0 && started) { idx++; changes++; } started = true; show(); },
      onStop() { started = false; btn.textContent = 'Pornește'; btn.setAttribute('aria-pressed', 'false'); },
    });
    let started = false;
    const btn = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => { const on = m.toggle(); if (on) { btn.textContent = 'Oprește'; btn.setAttribute('aria-pressed', 'true'); } } }, 'Pornește');
    const bpm = h('span.num', '60 BPM');
    const range = h('input', { type: 'range', min: 40, max: 120, value: 60, 'aria-label': 'Tempo', oninput: () => { m.bpm = +range.value; bpm.textContent = m.bpm + ' BPM'; } });
    S.onLeave(m.stop);
    show();
    root.append(h('div.stage',
      h('div.row', h('label.field', 'Progresie ', sel)),
      h('div.row', { style: { alignItems: 'center', gap: '24px' } }, h('div', { style: { background: '#e8efe9', color: '#14201e', borderRadius: '10px', padding: '6px' } }, nowBox), nextEl),
      info, h('div.row', btn, range, bpm),
      h('p.small.muted', 'La fiecare 4 timpi acordul se schimbă. Pregătește degetele în timp ce lovești ultimul timp; încet și curat, apoi mai repede.')));
  }

  /* ------------------------------------------------------------------ piese */
  const T = 0.5; // un timp (tempo implicit 120 BPM) – scalat la redare
  // [coarda (0-based), tasta, durata în timpi]
  const ODA = [
    [0, 4, 1], [0, 4, 1], [0, 5, 1], [0, 7, 1], [0, 7, 1], [0, 5, 1], [0, 4, 1], [0, 2, 1],
    [0, 0, 1], [0, 0, 1], [0, 2, 1], [0, 4, 1], [0, 4, 1.5], [0, 2, 0.5], [0, 2, 2],
    [0, 4, 1], [0, 4, 1], [0, 5, 1], [0, 7, 1], [0, 7, 1], [0, 5, 1], [0, 4, 1], [0, 2, 1],
    [0, 0, 1], [0, 0, 1], [0, 2, 1], [0, 4, 1], [0, 2, 1.5], [0, 0, 0.5], [0, 0, 2],
  ];
  // Motiv ORIGINAL (compus pentru această școală), în Mi minor pe coarda 1: Mi Fa♯ Sol La Si
  const MOTIV = [
    [0, 0, 1], [0, 3, 1], [0, 5, 1], [0, 7, 1], [0, 5, 2], [0, 3, 1], [0, 2, 1], [0, 0, 2],
    [0, 3, 1], [0, 5, 1], [0, 7, 1], [0, 5, 1], [0, 3, 1], [0, 2, 1], [0, 0, 1], [0, 2, 1],
    [0, 3, 1], [0, 5, 1], [0, 7, 1], [0, 7, 1], [0, 5, 1], [0, 3, 1], [0, 2, 1], [0, 0, 1], [0, 0, 4],
  ];
  const PIECES = [
    {
      id: 'oda', title: 'Odă bucuriei (L. van Beethoven, domeniu public)', notes: ODA, bpm: 84,
      info: 'Tema din finalul Simfoniei a IX-a, transpusă în Mi major și cântată pe coarda 1: Sol♯ Sol♯ La Si Si La Sol♯ Fa♯ Mi Mi Fa♯ Sol♯ Sol♯. Fa♯ Fa♯. Folosește tastele 0, 2, 4, 5, 7.',
      chords: 'Cu acordurile Mi (E) și Si7 (B7) poți acompania: E pe majoritatea măsurilor, B7 înainte de final de frază (formele din tabul Acorduri).',
    },
    {
      id: 'motiv', title: 'Motiv original în Mi minor', notes: MOTIV, bpm: 90,
      info: 'Compus pentru această școală (nu e folclor). Mi minor pe coarda 1: Mi Sol La Si La Sol Fa♯ Mi. Încearcă-l apoi cu tremolo pe notele lungi.',
      chords: 'Acompaniament sugerat: Em (0-3-2) ține loc de fundal pe toată melodia.',
    },
  ];
  function pieceView(root, P) {
    let timers = [], playing = false, tempo = P.bpm;
    const tab = h('div.balalaika-tab');
    const items = P.notes.map((n) => {
      const el = h('div.n', String(n[1]), h('small', ro(OPEN[n[0]] + n[1]) + ' · ' + (n[2] === 0.5 ? '½' : n[2] === 1.5 ? '1½' : String(n[2]))));
      tab.append(el); return el;
    });
    const bpmLbl = h('span.num', tempo + ' BPM');
    const range = h('input', { type: 'range', min: 50, max: 140, value: tempo, 'aria-label': 'Tempo', oninput: () => { tempo = +range.value; bpmLbl.textContent = tempo + ' BPM'; } });
    const clr = () => { timers.forEach(clearTimeout); timers = []; items.forEach((e) => e.classList.remove('on')); playing = false; btn.textContent = 'Ascultă piesa'; };
    const btn = h('button.btn.primary', { type: 'button', onclick: () => {
      if (playing) { clr(); return; }
      playing = true; btn.textContent = 'Oprește';
      const spb = 60 / tempo, t0 = A.now() + 0.1; let t = 0;
      P.notes.forEach((n, i) => {
        pluckMidi(OPEN[n[0]] + n[1], t0 + t * spb, 0.5);
        timers.push(setTimeout(() => items.forEach((e, j) => e.classList.toggle('on', j === i)), 100 + t * spb * 1000));
        t += n[2];
      });
      timers.push(setTimeout(clr, 100 + t * spb * 1000 + 400));
    } }, 'Ascultă piesa');
    S.onLeave(clr);
    const done = S.store.get(K('piece.' + P.id), false);
    const mark = h('button.btn', { type: 'button', 'aria-pressed': done ? 'true' : 'false', onclick: () => { const v = mark.getAttribute('aria-pressed') !== 'true'; S.store.set(K('piece.' + P.id), v); mark.setAttribute('aria-pressed', v ? 'true' : 'false'); mark.textContent = v ? 'Știu piesa' : 'Marchează ca învățată'; } }, done ? 'Știu piesa' : 'Marchează ca învățată');
    root.append(h('div.card.col', h('h3', P.title), h('p', P.info), h('p.small', P.chords),
      h('p.small.muted', 'Tabulatură: numărul = tasta pe coarda 1 (0 = coardă liberă); dedesubt nota și durata în timpi.'),
      tab, h('div.row', btn, range, bpmLbl, mark)));
  }

  /* ------------------------------------------------------------------ tab: Cântă */
  function playTab(el) {
    injectCss();
    let namesOn = false, last = null;
    const info = h('p.muted', 'Atinge o tastă a grifului: auzi nota. Coardele 1 și 2 sunt la unison (Mi), coarda 3 e La.');
    const neck = makeNeck({ names: false, onPress(si, f, midi) {
      last = { si, f, midi };
      info.textContent = 'Coarda ' + (si + 1) + ', tasta ' + f + ' = ' + ro(midi) + ' (' + M.name(midi) + ')';
    } });
    const namesBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { namesOn = !namesOn; neck.setNames(namesOn); namesBtn.setAttribute('aria-pressed', namesOn); namesBtn.textContent = namesOn ? 'Ascunde numele notelor' : 'Arată numele notelor'; } }, 'Arată numele notelor');
    const trem = h('button.btn', { type: 'button', 'aria-pressed': 'false' }, 'Tremolo pe ultima notă (ține apăsat)');
    let ctl = null;
    const stopT = () => { if (ctl) { ctl.stop(); ctl = null; } trem.setAttribute('aria-pressed', 'false'); };
    trem.addEventListener('pointerdown', (e) => { e.preventDefault(); if (ctl) return; trem.setAttribute('aria-pressed', 'true'); ctl = startTremolo(() => (last ? last.midi : 64), 11, 0.28); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => trem.addEventListener(ev, stopT));
    S.onLeave(stopT);

    const openRow = h('div.row', STR_NAME.map((n, i) => h('button.btn', { type: 'button', onclick: () => pluckMidi(OPEN[i], A.now(), 0.5) }, 'Coarda ' + (i + 1) + ': ' + n)),
      h('button.btn', { type: 'button', onclick: () => { const t = A.now(); OPEN.forEach((m, i) => pluckMidi(m, t + i * 0.3, 0.5)); } }, 'Toate, pe rând'));

    const sel = h('select.input', { 'aria-label': 'Acord', onchange: () => { cur = sel.value === '·' ? OPEN_CH : CH[sel.value]; showCur(); } },
      [OPEN_CH].concat(CHORDS).map((c) => h('option', { value: c.sym }, c.sym === '·' ? 'Corzi libere' : c.ro + ' (' + c.sym + ')')));
    let cur = OPEN_CH; const curBox = h('div.small.muted');
    function showCur() { neck.clear(); cur.f.forEach((f, si) => neck.mark(si, f, 'mark')); if (namesOn) neck.relabel(); curBox.textContent = cur.sym === '·' ? cur.note : cur.ro + ': tastele ' + fretStr(cur) + ' (note: ' + chordNames(cur) + '). ' + cur.note; }
    const btnD = h('button.btn.primary', { type: 'button', onclick: () => strum(cur, 'D') }, 'Jos ↓');
    const btnU = h('button.btn', { type: 'button', onclick: () => strum(cur, 'U') }, 'Sus ↑');
    // Tastatură: Z X C = coarda 1, 2, 3 liber (opțional)
    const stage = h('div.stage',
      h('div.row', { style: { justifyContent: 'space-between' } }, h('b', 'Balalaică prima — grif cu 3 corzi, 12 taste'), namesBtn),
      neck.el, info,
      h('div.row', openRow));
    const strumCard = h('div.stage',
      h('b', 'Strumming cu degetul arătător'),
      h('div.row', h('label.field', 'Acord pe grif ', sel), btnD, btnU, trem), curBox);
    el.append(stage, strumCard);
    showCur();
    el.append(h('p.small.muted', 'Ținta de strumming și tremolo e un sunet scurt și luminos: lovitura cu unghia/degetul pe corzi, tremolo cu mișcări mici și egale.'));
    tremoloWidget(el);
  }

  /* ------------------------------------------------------------------ tab: Acorduri */
  function chordsTab(el) {
    injectCss();
    el.append(h('div.card.col',
      h('h3', 'Ce obții din acordajul Mi–Mi–La'),
      h('p', 'Corzile libere sunt Mi (E4), Mi (E4) și La (A4). Cele două Mi sunt la unison, iar La e cu o cvartă mai sus. Nu există terță, deci acordul nu este nici major, nici minor: e doar intervalul Mi–La (între corzi apare o cvartă; ca acord seamănă cu un „La5”, La+Mi, fără terță, cu Mi dublat). Corzile libere sunt un sunet gol, bun ca fond.'),
      h('p', 'Acordurile de mai jos sunt CALCULATE din acest acordaj: fiecare notă = nota coardei libere + numărul tastei în semitonuri. Ele sunt forme corecte de calcul, nu o școală oficială de digitație; un profesor poate prefera alte poziții.'),
      h('p.small.muted', 'Cifrele sunt tastele pe coardele 1-2-3 (0 = liber). Vezi și nota despre completitudine pe fiecare card.')));
    const g = h('div.grid', { style: { gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))' } });
    [OPEN_CH].concat(CHORDS).forEach((c) => g.append(chordCard(c)));
    el.append(g);
  }

  /* ------------------------------------------------------------------ tab: Antrenament */
  function trainTab(el) {
    injectCss();
    const box = h('div.col'); el.append(box);
    box.append(noteGame(), tremoloGame(), chordGame());
  }

  function noteGame() {
    const bestK = K('best.note');
    let target = null, score = 0, tries = 0, streak = 0, active = true;
    const sc = h('p.num'), q = h('div.balalaika-big'), msg = h('p');
    const best = () => S.store.get(bestK, 0);
    const neck = makeNeck({ onPress(si, f, midi) {
      if (!target) return;
      tries++;
      if (midi % 12 === target % 12) {
        score++; streak++;
        neck.mark(si, f, 'good'); msg.textContent = 'Corect: ' + ro(midi) + ' pe coarda ' + (si + 1) + ', tasta ' + f + '.'; msg.className = 'good';
        if (streak > best()) S.store.set(bestK, streak);
        setTimeout(next, 700);
      } else {
        streak = 0; neck.mark(si, f, 'bad'); msg.textContent = 'Aceea e ' + ro(midi) + '. Mai încearcă.'; msg.className = 'bad';
      }
      upd();
    } });
    const upd = () => (sc.textContent = 'Corecte: ' + score + ' din ' + tries + ' · serie: ' + streak + ' · cea mai bună serie: ' + best());
    function next() {
      neck.clear();
      const pool = [64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76].map((m) => m);
      let t; do { t = pool[Math.floor(Math.random() * pool.length)]; } while (t === target);
      target = t; q.textContent = ro(t); msg.textContent = 'Găsește această notă pe grif (orice coardă; poți apăsa și să asculți).'; msg.className = 'muted';
    }
    next(); upd();
    return h('div.card.col', h('h3', 'Găsește nota pe grif'), q, msg, neck.el, sc,
      h('div.row', h('button.btn', { type: 'button', onclick: () => pluckMidi(target, A.now(), 0.5) }, 'Ascult nota'), h('button.btn', { type: 'button', onclick: () => { streak = 0; next(); upd(); } }, 'Altă notă')));
  }

  function tremoloGame() {
    const bestK = K('best.tremolo');
    const targets = [6, 8, 10, 12];
    let target = 8, running = false, hits = 0, t0 = 0, timer = null;
    const res = h('p'), bar = h('div.balalaika-bar', h('div')), prog = bar.firstChild;
    const sel = h('select.input', { 'aria-label': 'Viteza țintă', onchange: () => { target = +sel.value; } }, targets.map((t) => h('option', { value: t, selected: t === target }, t + ' lovituri/s')));
    const pad = h('button.btn.primary.balalaika-pad', { type: 'button' }, 'Apasă repetat aici (sau tasta Spațiu)');
    const best = () => S.store.get(bestK, 0);
    const info = h('p.small.muted', 'Cel mai bun: ' + (best() ? best().toFixed(1) + ' lovituri/s' : '—'));
    function hit() {
      if (!running) { running = true; hits = 0; t0 = performance.now(); prog.style.width = '0'; res.textContent = 'Ține ritmul 4 secunde…'; res.className = ''; timer = setInterval(tick, 50); S.onLeave(stopTimer); }
      hits++; pluckMidi(64, A.now(), 0.22);
    }
    function stopTimer() { clearInterval(timer); timer = null; }
    function tick() {
      const el = (performance.now() - t0) / 1000;
      prog.style.width = Math.min(100, el / 4 * 100) + '%';
      if (el >= 4) {
        stopTimer(); running = false;
        const rate = hits / 4;
        const ok = rate >= target;
        res.textContent = 'Ai făcut ' + rate.toFixed(1) + ' lovituri/s (țintă ' + target + '): ' + (ok ? 'ținta atinsă.' : 'încă nu; relaxează încheietura și mai încearcă.');
        res.className = ok ? 'good' : 'bad';
        if (rate > best()) { S.store.set(bestK, rate); info.textContent = 'Cel mai bun: ' + rate.toFixed(1) + ' lovituri/s'; }
      }
    }
    pad.addEventListener('pointerdown', (e) => { e.preventDefault(); hit(); });
    pad.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); hit(); } });
    return h('div.card.col', h('h3', 'Viteza tremoloului'),
      h('p.small', 'Atinge butonul cât poți de regulat timp de 4 secunde, ca pe o coardă. Măsurăm câte lovituri pe secundă faci. Regularitatea contează mai mult decât viteza maximă.'),
      h('div.row', h('label.field', 'Țintă ', sel)), pad, bar, res, info);
  }

  function chordGame() {
    const bestK = K('best.chord');
    let target = null, score = 0, tries = 0;
    const q = h('div.balalaika-big'), msg = h('p.muted'), opts = h('div.balalaika-opts'), sc = h('p.num');
    const best = () => S.store.get(bestK, 0);
    const upd = () => (sc.textContent = 'Corecte: ' + score + ' din ' + tries + ' · record: ' + best());
    function next() {
      target = CHORDS[Math.floor(Math.random() * CHORDS.length)];
      const wrong = CHORDS.filter((c) => c !== target).sort(() => Math.random() - 0.5).slice(0, 3);
      const choices = wrong.concat([target]).sort(() => Math.random() - 0.5);
      q.textContent = target.ro + ' (' + target.sym + ')';
      msg.textContent = 'Care sunt tastele pe coardele 1-2-3?'; msg.className = 'muted';
      opts.replaceChildren(...choices.map((c) => h('button.btn', { type: 'button', onclick: (e) => answer(c, e.currentTarget) }, h('span.num', fretStr(c)))));
    }
    function answer(c, btn) {
      tries++;
      strum(c, 'D');
      if (c === target) { score++; if (score > best()) S.store.set(bestK, score); btn.classList.add('on'); msg.textContent = 'Corect. ' + target.note; msg.className = 'good'; upd(); setTimeout(next, 1100); }
      else { btn.disabled = true; msg.textContent = 'Nu, aceea sunt tastele pentru ' + c.ro + ' (' + c.sym + ').'; msg.className = 'bad'; upd(); }
    }
    next(); upd();
    return h('div.card.col', h('h3', 'Recunoaște acordul'), q, msg, opts, sc,
      h('p.small.muted', 'Acorduri din tabul „Acorduri”. Sună fiecare variantă când o alegi.'));
  }

  /* ------------------------------------------------------------------ tab: Piese */
  function piecesTab(el) {
    injectCss();
    PIECES.forEach((p) => pieceView(el, p));
    el.append(h('p.small.muted', 'Odă bucuriei este domeniu public. Motivul „în Mi minor” este compus special pentru această școală. Nu prezentăm aici piese de folclor, pentru că nu putem garanta variantele.'));
  }

  /* ------------------------------------------------------------------ lecții */
  const lessons = [
    {
      id: 'instrument', title: 'Balalaica: instrumentul și familia lui', level: 1, minutes: 6,
      html: '<p>Balalaica este o lăută cu <b>cutie triunghiulară</b>, <b>gât lung cu taste</b> și <b>trei corzi</b>. Este asociată cu muzica rusă și est-europeană.</p>' +
        '<p>Există o întreagă familie, în mărimi diferite: <b>prima</b> (cea mai mică și mai ascuțită, cea mai comună, cu care lucrăm aici), <b>secunda</b>, <b>alto</b> și <b>bas</b> (și mai mare, cu sunet mai grav). Cu cât instrumentul e mai mare, cu atât sunetul e mai jos. Detalii exacte de dimensiuni și acordaje pentru celelalte mărimi: cu profesorul.</p>' +
        '<p>Pe prima ai două corzi la unison în <b>Mi</b> și una în <b>La</b>. Sunetul e scurt, luminos, „țârâit”.</p>',
      demo(el) {
        injectCss();
        el.append(h('div.card.col', h('b', 'Cele trei corzi libere'), h('div.row', STR_NAME.map((n, i) => h('button.btn', { type: 'button', onclick: () => pluckMidi(OPEN[i], A.now(), 0.5) }, 'Coarda ' + (i + 1) + ' · ' + n)))));
      },
    },
    {
      id: 'tinere', title: 'Ținerea și degetul', level: 1, minutes: 5,
      html: '<p>Stai pe scaun, cu spatele drept. Cutia triunghiulară se sprijină pe coapsă sau pe piept, lângă corp, cu gâtul ușor în sus. Mâna stângă susține gâtul fără să-l strângă: <b>degetul mare</b> e în spatele gâtului, celelalte degete cad deasupra tastelor.</p>' +
        '<p>Mâna dreaptă lovește corzile cu <b>degetul arătător</b>, în dreptul cutiei (aproape de capătul griifului). Se poate cânta și cu pană, dar începem cu degetul.</p>' +
        '<p>Apasă corzile imediat înainte de tastă (nu pe tastă) și cu vârful degetului. Pauză dacă apare durere; unghiile stângii rămân scurte.</p>',
    },
    {
      id: 'acordare', title: 'Acordarea: Mi – Mi – La', level: 1, minutes: 8,
      html: '<p>Prima se acordă <b>E E A</b>: coardele 1 și 2 la <b>Mi (E4)</b> la unison, coarda 3 la <b>La (A4)</b>. Practic: acordezi coarda 2 până cântă identic cu coarda 1, apoi apeși coarda 1 la tasta 5 (nota La): trebuie să sune ca La liber de pe coarda 3.</p>' +
        '<p>Când două corzi sunt aproape la unison, auzi „bătăi” (un tremurat lent) care încetinesc pe măsură ce te apropii. Încearcă în demo: la 0 cenți sună curat.</p>',
      demo(el) {
        injectCss();
        let t1 = null, t2 = null;
        const lbl = h('span.num', 'Diferență: 8 cenți');
        const r = h('input', { type: 'range', min: 0, max: 30, value: 8, 'aria-label': 'Diferență în cenți', oninput: () => { lbl.textContent = 'Diferență: ' + r.value + ' cenți'; if (t2) t2.stop(); if (t1) { t2 = A.tone(M.freq(64), { type: 'triangle', dur: null, gain: 0.12, detune: +r.value }); } } });
        const stop = () => { if (t1) t1.stop(); if (t2) t2.stop(); t1 = t2 = null; b.textContent = 'Ascultă cele două corzi Mi'; b.setAttribute('aria-pressed', 'false'); };
        const b = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (t1) { stop(); return; } t1 = A.tone(M.freq(64), { type: 'triangle', dur: null, gain: 0.12 }); t2 = A.tone(M.freq(64), { type: 'triangle', dur: null, gain: 0.12, detune: +r.value }); b.textContent = 'Oprește'; b.setAttribute('aria-pressed', 'true'); } }, 'Ascultă cele două corzi Mi');
        S.onLeave(stop);
        el.append(h('div.card.col', b, h('label.field', 'Corzi dezacordate ', r), lbl,
          h('div.row', h('button.btn', { type: 'button', onclick: () => pluckMidi(64, A.now(), 0.5) }, 'Mi (E4)'), h('button.btn', { type: 'button', onclick: () => pluckMidi(69, A.now(), 0.5) }, 'La (A4)')),
          h('p.small.muted', 'Un acordor electronic (clip-on sau aplicație) te ajută; strânge cheițele încet.')));
      },
    },
    {
      id: 'note', title: 'Notele pe prima coardă', level: 1, minutes: 8,
      html: '<p>Pe coarda 1 (Mi) fiecare tastă urcă un semiton: Mi (liber), Fa (1), Fa♯ (2), Sol (3), Sol♯ (4), La (5), La♯ (6), Si (7), Do (8), Do♯ (9), Re (10), Re♯ (11), Mi (12, octava). Gama de Mi major folosește tastele 0, 2, 4, 5, 7, 9, 11, 12.</p>' +
        '<p>Atinge tastele: se arată numele notei pe grif.</p>',
      demo(el) {
        injectCss();
        const neck = makeNeck({ names: true });
        [0, 2, 4, 5, 7, 9, 11, 12].forEach((f) => neck.mark(0, f, 'mark'));
        el.append(h('div.stage', h('p.small.muted', 'Marcate: gama de Mi major pe coarda 1.'), neck.el,
          h('button.btn', { type: 'button', onclick: () => { const t = A.now(); [0, 2, 4, 5, 7, 9, 11, 12].forEach((f, i) => pluckMidi(64 + f, t + i * 0.3, 0.5)); } }, 'Ascultă gama')));
      },
    },
    {
      id: 'strum', title: 'Strumming cu un deget: jos și sus', level: 1, minutes: 8,
      html: '<p>Balalaica se cântă des cu un singur deget, <b>arătătorul</b>. <b>Jos</b> (↓): unghia sau vârful degetului trece peste toate cele 3 corzi, de la 1 la 3. <b>Sus</b> (↑): înapoi, de obicei mai încet, mai ușor, pe corzile 3→1.</p>' +
        '<p>În limbajul tradițional lovitura puternică se numește adesea „rasgueado”, iar alternanța „bubnenie” e o variantă ritmică cu degetul; numele și tehnicile exacte variază după școală. Lucrează cu un profesor pentru detalii.</p>' +
        '<p>Pornește metronomul. Începe cu „doar jos pe timpi”, apoi „jos-sus pe optimi”. Numără „1 și 2 și 3 și 4 și”.</p>',
      demo(el) { injectCss(); strumTrainer(el, { chord: OPEN_CH }); },
    },
    {
      id: 'tremolo', title: 'Tremolo', level: 2, minutes: 10,
      html: '<p>Tremolo este marca balalaicii: aceeași notă repetată foarte repede, cu mișcări mici ale degetului sau ale penei, jos-sus, din încheietură. Sunetul pare continuu, deși fiecare lovitură e separată.</p>' +
        '<p>Începe încet (6 lovituri pe secundă), cu egalitate, și crește treptat. Mișcarea e ușoară, mâna nu se încordează. Dacă simți tensiune în încheietură, fă pauză.</p>',
      demo(el) { injectCss(); tremoloWidget(el); },
    },
    {
      id: 'acorduri', title: 'Acorduri simple', level: 2, minutes: 10,
      html: '<p>Corzile libere Mi–Mi–La NU formează un acord major sau minor: sunt două note la distanță de cvartă, fără terță. Ca să obții un acord complet, apeși tastele în forme CALCULATE din acordaj. De exemplu <b>Mi minor</b> = tastele 0-3-2 (Mi Sol Si) și <b>Mi major</b> = 0-4-2 (Mi Sol♯ Si).</p>' +
        '<p>Alege un acord și lovește jos–sus: vezi diagrama și tastele. Mai multe în tabul „Acorduri”.</p>',
      demo(el) { injectCss(); strumTrainer(el, { chord: CH.Em }); },
    },
    {
      id: 'schimbare', title: 'Schimbarea acordurilor', level: 2, minutes: 10,
      html: '<p>Cheia schimbării curate: <b>mută degetele împreună</b>, în ritm, nu unul câte unul, și gândește-te la forma următoare înainte de ultimul timp.</p>' +
        '<p>Începe cu perechea cea mai ușoară (Mi major ↔ Mi minor: doar coarda 2 se mută de la tasta 4 la 3). Apoi Mi ↔ La. La final încearcă progresia Em–Am–D–E.</p>',
      demo(el) { injectCss(); changer(el); },
    },
    {
      id: 'melodie', title: 'Melodie pe o coardă', level: 2, minutes: 10,
      html: '<p>Cea mai simplă cale spre melodie: o singură coardă, o notă pe tastă. Pe coarda 1, tastele 0, 2, 4, 5, 7 sunt primele cinci note ale gamei Mi major: Mi Fa♯ Sol♯ La Si.</p>' +
        '<p>Cu ele cânți „Odă bucuriei”. Apasă tastele marcate în ordinea Sol♯ Sol♯ La Si.</p>',
      demo(el) {
        injectCss();
        const neck = makeNeck({ names: true });
        [0, 2, 4, 5, 7].forEach((f) => neck.mark(0, f, 'mark'));
        el.append(h('div.stage', neck.el, h('p.small.muted', 'Sol♯ (4) Sol♯ (4) La (5) Si (7) · Si (7) La (5) Sol♯ (4) Fa♯ (2)')));
      },
    },
    {
      id: 'piesa', title: 'O primă piesă: Odă bucuriei', level: 3, minutes: 12,
      html: '<p>Cântă tema din „Odă bucuriei” (Beethoven, domeniu public), în Mi major, pe coarda 1, tastele 0, 2, 4, 5, 7. Învață pe jumătăți de frază, cu tempo lent; apoi tremolo pe notele mai lungi.</p>',
      demo(el) { injectCss(); pieceView(el, PIECES[0]); },
    },
  ];

  S.register({
    id: 'balalaika', name: 'Balalaică', family: 'Coarde',
    tagline: 'Lăuta triunghiulară cu trei corzi și tremolo luminos.',
    intro: 'Balalaica prima are trei corzi acordate Mi–Mi–La. Începem cu grifa, strummingul cu degetul arătător și tremoloul.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: playTab },
      { id: 'acorduri', label: 'Acorduri', render: chordsTab },
      { id: 'antrenament', label: 'Antrenament', render: trainTab },
      { id: 'piese', label: 'Piese', render: piecesTab },
    ],
  });
})();
